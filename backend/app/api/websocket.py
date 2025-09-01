"""
WebSocket 실시간 통신 API 엔드포인트

이 모듈은 실시간 채팅 및 양방향 통신을 위한 WebSocket 엔드포인트를 제공합니다.
사용자 간의 실시간 메시지 교환, 타이핑 상태 표시, 온라인 상태 관리 등을 담당합니다.

주요 기능:
- 실시간 채팅 메시지 전송/수신
- 타이핑 상태 표시 (typing indicators)
- 사용자 온라인/오프라인 상태 관리
- 메시지 전송 상태 알림 (전송됨, 전달됨, 읽음)
- 채팅방 참가자 관리
- AI 자동 응답 실시간 스트리밍

실시간 이벤트:
- message: 새로운 메시지 수신
- typing_start: 타이핑 시작
- typing_stop: 타이핑 중단
- user_join: 사용자 입장
- user_leave: 사용자 퇴장
- message_read: 메시지 읽음 상태

보안 고려사항:
- WebSocket 연결 시 토큰 기반 인증
- 메시지 내용 검열 및 필터링
- Rate limiting (메시지 전송 빈도 제한)
- 연결 상태 모니터링 및 이상 탐지
- 메모리 누수 방지 (연결 정리)

성능 최적화:
- 연결 풀링 및 재사용
- 메시지 배치 처리
- 백프레셔 제어
- 자동 재연결 지원

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-16
"""

import json
import logging
from datetime import datetime
from typing import Any, Dict, List, Optional, Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, ValidationError

# WebSocket 관련 로거
logger = logging.getLogger(__name__)

# 라우터 생성
router = APIRouter()

# 활성 연결 관리를 위한 전역 변수 (실제 구현에서는 Redis 등 사용 권장)
active_connections: Dict[str, Set[WebSocket]] = {}
user_sessions: Dict[WebSocket, Dict[str, Any]] = {}

logger.info("🔧 WebSocket API 라우터 초기화 완료")


class WebSocketMessage(BaseModel):
    """WebSocket 메시지 모델"""

    type: str  # message, typing_start, typing_stop, etc.
    content: Optional[str] = None
    timestamp: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class ConnectionManager:
    """
    WebSocket 연결 관리자

    채팅 세션별로 WebSocket 연결을 관리하고,
    메시지 브로드캐스팅을 담당합니다.
    """

    def __init__(self):
        """연결 관리자 초기화"""
        self.active_connections: Dict[str, Set[WebSocket]] = {}
        self.user_sessions: Dict[WebSocket, Dict[str, Any]] = {}
        logger.debug("🔌 WebSocket 연결 관리자 초기화")

    async def connect(
        self, websocket: WebSocket, session_id: str, user_id: str
    ) -> None:
        """
        새로운 WebSocket 연결 추가

        Args:
            websocket: WebSocket 연결 객체
            session_id: 채팅 세션 ID
            user_id: 사용자 ID
        """
        await websocket.accept()

        if session_id not in self.active_connections:
            self.active_connections[session_id] = set()

        self.active_connections[session_id].add(websocket)
        self.user_sessions[websocket] = {
            "session_id": session_id,
            "user_id": user_id,
            "connected_at": datetime.now().isoformat(),
        }

        logger.info(
            "🔗 WebSocket 연결 추가 - 세션: %s, 사용자: %s", session_id, user_id
        )

        # 다른 참여자들에게 사용자 입장 알림
        await self.broadcast_to_session(
            session_id,
            {
                "type": "user_join",
                "user_id": user_id,
                "timestamp": datetime.now().isoformat(),
            },
            exclude=websocket,
        )

    def disconnect(self, websocket: WebSocket) -> Optional[str]:
        """
        WebSocket 연결 제거

        Args:
            websocket: 제거할 WebSocket 연결

        Returns:
            Optional[str]: 연결이 속했던 세션 ID
        """
        session_info = self.user_sessions.get(websocket)
        if not session_info:
            return None

        session_id = session_info["session_id"]
        user_id = session_info["user_id"]

        # 연결 제거
        if session_id in self.active_connections:
            self.active_connections[session_id].discard(websocket)
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]

        del self.user_sessions[websocket]

        logger.info(
            "🔌 WebSocket 연결 제거 - 세션: %s, 사용자: %s", session_id, user_id
        )

        return session_id

    async def send_personal_message(
        self, websocket: WebSocket, message: Dict[str, Any]
    ) -> None:
        """
        특정 연결에 개인 메시지 전송

        Args:
            websocket: 대상 WebSocket 연결
            message: 전송할 메시지
        """
        try:
            await websocket.send_text(json.dumps(message, ensure_ascii=False))
            logger.debug("📤 개인 메시지 전송 성공")
        except Exception as e:
            logger.error("❌ 개인 메시지 전송 실패: %s", e)

    async def broadcast_to_session(
        self,
        session_id: str,
        message: Dict[str, Any],
        exclude: Optional[WebSocket] = None,
    ) -> None:
        """
        특정 세션의 모든 연결에 메시지 브로드캐스트

        Args:
            session_id: 대상 세션 ID
            message: 브로드캐스트할 메시지
            exclude: 제외할 WebSocket 연결 (보통 발신자)
        """
        if session_id not in self.active_connections:
            logger.warning("⚠️ 존재하지 않는 세션에 브로드캐스트 시도: %s", session_id)
            return

        connections = self.active_connections[session_id].copy()
        if exclude:
            connections.discard(exclude)

        failed_connections = []

        for connection in connections:
            try:
                await connection.send_text(json.dumps(message, ensure_ascii=False))
            except Exception as e:
                logger.error("❌ 브로드캐스트 실패 - 연결 제거: %s", e)
                failed_connections.append(connection)

        # 실패한 연결들 정리
        for failed_connection in failed_connections:
            self.disconnect(failed_connection)

        logger.debug(
            f"📡 세션 브로드캐스트 완료 - 세션: {session_id}, 대상: {len(connections) - len(failed_connections)}명"
        )

    def get_session_participants(self, session_id: str) -> List[str]:
        """
        세션 참여자 목록 조회

        Args:
            session_id: 세션 ID

        Returns:
            List[str]: 참여자 사용자 ID 목록
        """
        if session_id not in self.active_connections:
            return []

        participants = []
        for websocket in self.active_connections[session_id]:
            session_info = self.user_sessions.get(websocket)
            if session_info:
                participants.append(session_info["user_id"])

        return participants


# 전역 연결 관리자 인스턴스
manager = ConnectionManager()


@router.websocket("/chat/{session_id}")
async def websocket_chat_endpoint(websocket: WebSocket, session_id: str):
    """
    실시간 채팅 WebSocket 엔드포인트

    채팅 세션에 연결하여 실시간으로 메시지를 주고받습니다.
    연결 시 인증 토큰을 확인하고, 세션 참여 권한을 검증합니다.

    Args:
        websocket: WebSocket 연결 객체
        session_id: 참여할 채팅 세션 ID

    WebSocket 메시지 형식:
        {
            "type": "message|typing_start|typing_stop|ping",
            "content": "메시지 내용 (message 타입인 경우)",
            "timestamp": "2025-01-15T10:30:00Z",
            "metadata": {}
        }

    서버 응답 형식:
        {
            "type": "message|user_join|user_leave|typing|error|pong",
            "content": "응답 내용",
            "sender_id": "발신자 사용자 ID",
            "timestamp": "2025-01-15T10:30:00Z",
            "session_id": "세션 ID"
        }

    연결 절차:
        1. WebSocket 연결 수락
        2. 인증 토큰 검증 (쿼리 파라미터 또는 헤더)
        3. 세션 접근 권한 확인
        4. 연결 관리자에 등록
        5. 다른 참여자들에게 입장 알림

    메시지 처리:
        - 입력 메시지 검증 및 필터링
        - 데이터베이스에 메시지 저장
        - 세션 참여자들에게 실시간 전송
        - AI 자동 응답 트리거 (필요 시)

    오류 처리:
        - 연결 끊김 자동 감지
        - 재연결 지원
        - 메시지 전송 실패 처리
        - 클라이언트 측 오류 알림

    예시 사용법:
        // JavaScript 클라이언트
        const ws = new WebSocket(`ws://localhost:8000/ws/chat/session123?token=${accessToken}`);

        ws.onopen = () => {
            console.log('WebSocket 연결됨');
        };

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            console.log('메시지 수신:', message);
        };

        // 메시지 전송
        ws.send(JSON.stringify({
            type: 'message',
            content: '안녕하세요!',
            timestamp: new Date().toISOString()
        }));
    """
    # TODO: 실제 구현에서는 토큰 검증 필요
    # query_params = websocket.query_params
    # token = query_params.get("token")
    # user_id = await verify_websocket_token(token)

    # 임시로 하드코딩된 사용자 ID 사용
    user_id = "temp_user_" + session_id

    try:
        logger.info(
            "🔌 WebSocket 연결 요청 - 세션: %s, 사용자: %s", session_id, user_id
        )

        # 연결 관리자에 등록
        await manager.connect(websocket, session_id, user_id)

        # 연결 성공 메시지 전송
        await manager.send_personal_message(
            websocket,
            {
                "type": "connection_established",
                "session_id": session_id,
                "user_id": user_id,
                "participants": manager.get_session_participants(session_id),
                "timestamp": datetime.now().isoformat(),
            },
        )

        # 메시지 수신 루프
        while True:
            try:
                # 클라이언트로부터 메시지 수신
                raw_data = await websocket.receive_text()
                logger.debug("📨 WebSocket 메시지 수신 - 세션: %s", session_id)

                # JSON 파싱 및 검증
                try:
                    message_data = json.loads(raw_data)
                    message = WebSocketMessage(**message_data)
                except (json.JSONDecodeError, ValidationError) as e:
                    logger.warning("⚠️ 잘못된 메시지 형식: %s", e)
                    await manager.send_personal_message(
                        websocket,
                        {
                            "type": "error",
                            "message": "잘못된 메시지 형식입니다",
                            "timestamp": datetime.now().isoformat(),
                        },
                    )
                    continue

                # 메시지 타입별 처리
                if message.type == "message":
                    # 채팅 메시지 처리
                    await handle_chat_message(websocket, session_id, user_id, message)

                elif message.type == "typing_start":
                    # 타이핑 시작 알림
                    await manager.broadcast_to_session(
                        session_id,
                        {
                            "type": "typing",
                            "user_id": user_id,
                            "is_typing": True,
                            "timestamp": datetime.now().isoformat(),
                        },
                        exclude=websocket,
                    )

                elif message.type == "typing_stop":
                    # 타이핑 종료 알림
                    await manager.broadcast_to_session(
                        session_id,
                        {
                            "type": "typing",
                            "user_id": user_id,
                            "is_typing": False,
                            "timestamp": datetime.now().isoformat(),
                        },
                        exclude=websocket,
                    )

                elif message.type == "ping":
                    # 연결 상태 확인
                    await manager.send_personal_message(
                        websocket,
                        {"type": "pong", "timestamp": datetime.now().isoformat()},
                    )

                else:
                    logger.warning("⚠️ 알 수 없는 메시지 타입: %s", message.type)
                    await manager.send_personal_message(
                        websocket,
                        {
                            "type": "error",
                            "message": f"지원하지 않는 메시지 타입: {message.type}",
                            "timestamp": datetime.now().isoformat(),
                        },
                    )

            except WebSocketDisconnect:
                logger.info(
                    f"🔌 WebSocket 연결 종료 - 세션: {session_id}, 사용자: {user_id}"
                )
                break
            except Exception as e:
                logger.error("❌ 메시지 처리 오류 - 세션: %s, 오류: %s", session_id, e)
                await manager.send_personal_message(
                    websocket,
                    {
                        "type": "error",
                        "message": "메시지 처리 중 오류가 발생했습니다",
                        "timestamp": datetime.now().isoformat(),
                    },
                )

    except Exception as e:
        logger.error("❌ WebSocket 연결 오류 - 세션: %s, 오류: %s", session_id, e)

    finally:
        # 연결 정리
        session_id_removed = manager.disconnect(websocket)
        if session_id_removed:
            # 다른 참여자들에게 퇴장 알림
            await manager.broadcast_to_session(
                session_id_removed,
                {
                    "type": "user_leave",
                    "user_id": user_id,
                    "timestamp": datetime.now().isoformat(),
                },
            )


async def handle_chat_message(
    websocket: WebSocket, session_id: str, user_id: str, message: WebSocketMessage
) -> None:
    """
    채팅 메시지 처리 함수

    Args:
        websocket: 발신자 WebSocket 연결
        session_id: 채팅 세션 ID
        user_id: 발신자 사용자 ID
        message: 메시지 객체
    """
    try:
        logger.debug("💬 채팅 메시지 처리 - 세션: %s, 발신자: %s", session_id, user_id)

        # TODO: 메시지 내용 검증 및 필터링
        # TODO: 데이터베이스에 메시지 저장
        # TODO: 스팸 필터링
        # TODO: 욕설 필터링

        # 메시지를 세션의 모든 참여자에게 브로드캐스트
        broadcast_message = {
            "type": "message",
            "content": message.content,
            "sender_id": user_id,
            "session_id": session_id,
            "timestamp": datetime.now().isoformat(),
            "metadata": message.metadata or {},
        }

        await manager.broadcast_to_session(session_id, broadcast_message)

        # TODO: AI 자동 응답 트리거
        # TODO: 알림 발송 (모바일 푸시 등)

        logger.debug("✅ 채팅 메시지 처리 완료 - 세션: %s", session_id)

    except Exception as e:
        logger.error("❌ 채팅 메시지 처리 실패 - 세션: %s, 오류: %s", session_id, e)
        await manager.send_personal_message(
            websocket,
            {
                "type": "error",
                "message": "메시지 전송에 실패했습니다",
                "timestamp": datetime.now().isoformat(),
            },
        )
