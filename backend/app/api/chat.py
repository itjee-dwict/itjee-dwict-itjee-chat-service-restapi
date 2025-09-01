#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
채팅 관련 API 엔드포인트 모듈 (최적화된 버전)

이 모듈은 AI 기반 채팅 서비스의 핵심 기능을 제공합니다.
최신 OpenAI API, 개선된 에러 처리, 비동기 최적화 등을 포함합니다.

주요 개선사항:
- 최신 OpenAI API 통합
- 통합된 에러 처리 및 응답 표준화
- 비동기 처리 최적화
- 보안 강화 (입력 검증, 권한 관리)
- WebSocket 연결 안정성 개선
- 파일 업로드 최적화
- 종합적인 로깅 및 모니터링
- API 응답 시간 개선

주요 기능:
    - 채팅 세션 CRUD 관리
    - 실시간 메시지 송수신
    - AI 자동 응답 (스트리밍 지원)
    - 파일 첨부 및 멀티미디어 처리
    - 대화 기록 관리 및 검색
    - WebSocket 실시간 통신
    - 사용량 추적 및 분석

작성자: IT 개발팀
최종수정일: 2025-08-28
버전: 2.0.0
"""

import asyncio
import json
import logging
import time
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import uuid4, UUID

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Body,
    Depends,
    File,
    HTTPException,
    Request,
    UploadFile,
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import text

# 프로젝트 내부 모듈
from app.core.config import settings
from app.core.database import get_db
from app.core.redis import get_redis
from app.models.conversation_participant import ConversationParticipant
from app.services.openai_service import OpenAIService, get_default_service
from app.services.chat_service import ChatSessionService
from app.api.files import upload_file
from app.api.websocket import manager
from app.utils.jwt_utils import get_user_id_from_jwt

# 로거 설정
logger = logging.getLogger(__name__)

# 라우터 및 보안 설정
router = APIRouter()

security = HTTPBearer()

# 상수 정의
MAX_MESSAGE_LENGTH = 4000
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
ALLOWED_MIME_TYPES = {
    "text/plain",
    "text/markdown",
    "text/csv",
    "application/json",
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
}


# 응답 모델 및 유틸리티 클래스
class APIResponse:
    """표준화된 API 응답 클래스"""

    @staticmethod
    def success(
        data: Any = None, message: str | None = None, meta: Dict | None = None
    ) -> Dict[str, Any]:
        """성공 응답 생성"""
        response = {
            "success": True,
            "timestamp": datetime.now().isoformat(),
        }

        if data is not None:
            response["data"] = data
        if message:
            response["message"] = message
        if meta:
            response["meta"] = meta

        return response

    @staticmethod
    def error(
        message: str,
        error_code: str | None = None,
        details: Any = None,
        status_code: int = 400,
    ) -> HTTPException:
        """에러 응답 생성"""
        error_response = {
            "success": False,
            "error": {
                "message": message,
                "code": error_code or "GENERAL_ERROR",
                "timestamp": datetime.now().isoformat(),
            },
        }

        if details:
            if isinstance(error_response.get("error"), dict):
                error_response["error"]["details"] = details

        return HTTPException(status_code=status_code, detail=error_response)


class InputValidator:
    """입력 검증 유틸리티 클래스"""

    @staticmethod
    def validate_pagination(page: int, limit: int) -> tuple[int, int]:
        """페이지네이션 파라미터 검증"""
        if page < 1:
            raise APIResponse.error(
                "페이지 번호는 1 이상이어야 합니다.", "INVALID_PAGE", status_code=422
            )

        if limit < 1 or limit > 100:
            raise APIResponse.error(
                "페이지당 항목 수는 1-100 사이여야 합니다.",
                "INVALID_LIMIT",
                status_code=422,
            )

        return page, limit

    @staticmethod
    def validate_message_content(content: str, files: List[UploadFile]) -> str:
        """메시지 내용 검증"""
        if not content and not files:
            raise APIResponse.error(
                "메시지 내용 또는 파일이 필요합니다.", "EMPTY_MESSAGE", status_code=422
            )

        if content and len(content) > MAX_MESSAGE_LENGTH:
            raise APIResponse.error(
                f"메시지 내용은 {MAX_MESSAGE_LENGTH}자 이하여야 합니다.",
                "MESSAGE_TOO_LONG",
                status_code=422,
            )

        return content.strip() if content else ""

    @staticmethod
    def validate_files(files: List[UploadFile]) -> List[UploadFile]:
        """파일 업로드 검증"""
        if not files:
            return []

        validated_files = []
        for file in files:
            # 파일 크기 검증
            if file.size and file.size > MAX_FILE_SIZE:
                raise APIResponse.error(
                    f"파일 크기는 {MAX_FILE_SIZE // (1024*1024)}MB 이하여야 합니다.",
                    "FILE_TOO_LARGE",
                    status_code=422,
                )

            # MIME 타입 검증
            if file.content_type not in ALLOWED_MIME_TYPES:
                raise APIResponse.error(
                    f"지원하지 않는 파일 형식입니다: {file.content_type}",
                    "UNSUPPORTED_FILE_TYPE",
                    status_code=422,
                )

            validated_files.append(file)

        return validated_files


# JWT 토큰 처리 함수들
# 기존 get_user_id_from_jwt 함수 정의는 jwt_utils 사용으로 대체하므로 삭제


# 의존성 주입 함수들
async def get_openai_service() -> OpenAIService:
    """OpenAI 서비스 의존성"""
    return get_default_service()


# 서비스 의존성 주입 함수 (Redis 여부에 따라 분기)
def get_chat_service_dep() -> ChatSessionService:
    """
    Redis 사용 여부에 따라 ChatSessionService 인스턴스를 반환합니다.
    """
    from app.core.config import settings
    from app.services.chat_service import get_chat_service

    return get_chat_service()


# API 엔드포인트들
@router.get("/sessions", summary="채팅 세션 목록 조회")
async def get_chat_sessions_endpoint(
    request: Request,
    page: int = 1,
    limit: int = 20,
    search: str | None = None,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    redis=Depends(get_redis) if settings.ENABLE_REDIS else None,
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
) -> Dict[str, Any]:
    """
    사용자가 참여한 채팅 세션 목록을 조회합니다.

    - **page**: 페이지 번호 (기본값: 1)
    - **limit**: 페이지당 항목 수 (기본값: 20, 최대: 100)
    - **search**: 검색어 (선택사항)
    """
    start_time = time.time()
    client_ip = request.client.host if request.client else "unknown"

    try:
        # 입력 검증
        page, limit = InputValidator.validate_pagination(page, limit)
        user_id = get_user_id_from_jwt(credentials)

        logger.info(
            "세션 목록 조회 요청 - 사용자: %s, 페이지: %s, IP: %s",
            user_id,
            page,
            client_ip,
        )

        # 서비스 레이어 호출
        result = await chat_service.get_chat_sessions(
            user_id, page, limit, search, db, redis
        )

        response_time = time.time() - start_time
        logger.info(
            "세션 목록 조회 완료 - 응답시간: %.3fs, 결과: %d개",
            response_time,
            len(result["sessions"]),
        )

        return APIResponse.success(
            data=result,
            meta={"response_time": response_time, "request_id": str(uuid4())},
        )

    except HTTPException:
        raise
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "세션 목록 조회 실패 - IP: %s, 시간: %.3fs, 오류: %s",
            client_ip,
            response_time,
            e,
        )
        raise APIResponse.error(
            "세션 목록을 불러오는 중 오류가 발생했습니다.",
            "SESSION_LIST_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.post("/sessions", summary="새 채팅 세션 생성")
async def create_chat_session_endpoint(
    request: Request,
    session_data: Dict[str, Any] = Body(default={}),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
) -> Dict[str, Any]:
    """
    새로운 채팅 세션을 생성합니다.

    Request Body:
    - **title**: 세션 제목 (선택사항)
    - **type**: 세션 유형 (기본값: "chat")
    - **ai_model**: AI 모델명 (기본값: "gpt-4o")
    - **settings**: 세션 설정 (선택사항)
    """
    start_time = time.time()
    client_ip = request.client.host if request.client else "unknown"

    try:
        user_id = get_user_id_from_jwt(credentials)

        # guest 사용자 처리
        if user_id == "unknown":
            user_id = f"guest_{uuid4()}"

        # 요청 데이터 파싱
        title = session_data.get("title")
        session_type = session_data.get("type", "chat")
        ai_model = session_data.get("ai_model", "gpt-4o")
        session_settings = session_data.get("settings", {})

        logger.info(
            "새 세션 생성 요청 - 사용자: %s, 타입: %s, IP: %s",
            user_id,
            session_type,
            client_ip,
        )

        # 서비스 레이어 호출
        result = await chat_service.create_chat_session(
            user_id=user_id,
            db=db,
            redis=redis,
            title=title,
            session_type=session_type,
            ai_model=ai_model,
            settings=session_settings,
        )

        response_time = time.time() - start_time
        logger.info(
            "새 세션 생성 완료 - 세션 ID: %s, 응답시간: %.3fs",
            result["id"],
            response_time,
        )

        return APIResponse.success(
            data=result,
            message="새 채팅 세션이 성공적으로 생성되었습니다.",
            meta={"response_time": response_time, "request_id": str(uuid4())},
        )

    except HTTPException:
        raise
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "세션 생성 실패 - IP: %s, 시간: %.3fs, 오류: %s",
            client_ip,
            response_time,
            e,
        )
        raise APIResponse.error(
            "채팅 세션 생성 중 오류가 발생했습니다.",
            "SESSION_CREATE_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.get("/sessions/{session_id}", summary="채팅 세션 상세 정보 조회")
async def get_chat_session_detail_endpoint(
    session_id: str,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
) -> Dict[str, Any]:
    """
    특정 채팅 세션의 상세 정보를 조회합니다.

    - **session_id**: 세션 ID
    """
    start_time = time.time()
    client_ip = request.client.host if request.client else "unknown"

    # session_id가 undefined/null/빈값/uuid아닌 경우 400 반환
    if (
        not session_id
        or session_id in ("undefined", "null", "", None)
        or not is_valid_uuid(session_id)
    ):
        logger.warning("잘못된 세션 ID 요청: %s, IP: %s", session_id, client_ip)
        raise APIResponse.error(
            f"잘못된 세션 ID입니다: {session_id}",
            "INVALID_SESSION_ID",
            status_code=400,
        )

    try:
        user_id = get_user_id_from_jwt(credentials)

        logger.info(
            "세션 상세 조회 요청 - 세션: %s, 사용자: %s, IP: %s",
            session_id,
            user_id,
            client_ip,
        )

        # 서비스 레이어 호출
        result = await chat_service.get_chat_session_detail(session_id, db, redis)

        if not result:
            raise APIResponse.error(
                f"세션을 찾을 수 없습니다: {session_id}",
                "SESSION_NOT_FOUND",
                status_code=404,
            )

        response_time = time.time() - start_time
        logger.info("세션 상세 조회 완료 - 응답시간: %.3fs", response_time)

        return APIResponse.success(
            data=result,
            meta={"response_time": response_time, "request_id": str(uuid4())},
        )

    except HTTPException:
        raise
    except ValueError as e:
        response_time = time.time() - start_time
        logger.warning(
            "세션 조회 실패 - 세션: %s, 시간: %.3fs, 오류: %s",
            session_id,
            response_time,
            e,
        )
        raise APIResponse.error(str(e), "SESSION_NOT_FOUND", status_code=404)
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "세션 상세 조회 실패 - 세션: %s, 시간: %.3fs, 오류: %s",
            session_id,
            response_time,
            e,
        )
        raise APIResponse.error(
            "세션 정보를 불러오는 중 오류가 발생했습니다.",
            "SESSION_DETAIL_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.delete("/sessions/{session_id}", summary="채팅 세션 삭제")
async def delete_chat_session_endpoint(
    session_id: str,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
) -> Dict[str, Any]:
    """
    특정 채팅 세션을 삭제합니다. (소유자만 가능)

    - **session_id**: 세션 ID
    """
    start_time = time.time()
    client_ip = request.client.host if request.client else "unknown"
    user_id = "unknown"

    try:
        user_id = get_user_id_from_jwt(credentials)

        logger.info(
            "세션 삭제 요청 - 세션: %s, 사용자: %s, IP: %s",
            session_id,
            user_id,
            client_ip,
        )

        # 서비스 레이어 호출 (권한 확인 포함)
        success = await chat_service.delete_chat_session(session_id, user_id, db, redis)

        if not success:
            raise APIResponse.error(
                "세션 삭제에 실패했습니다.", "SESSION_DELETE_FAILED", status_code=500
            )

        response_time = time.time() - start_time
        logger.info(
            "세션 삭제 완료 - 세션: %s, 응답시간: %.3fs", session_id, response_time
        )

        return APIResponse.success(
            message=f"채팅 세션 '{session_id}'이 성공적으로 삭제되었습니다.",
            meta={"response_time": response_time, "request_id": str(uuid4())},
        )

    except HTTPException:
        raise
    except PermissionError as exc:
        response_time = time.time() - start_time
        logger.warning(
            "세션 삭제 권한 없음 - 세션: %s, 사용자: %s, 시간: %.3fs, 내용: %s",
            session_id,
            user_id,
            response_time,
            exc,
        )
        raise APIResponse.error(
            "세션 삭제 권한이 없습니다.", "PERMISSION_DENIED", status_code=403
        )
    except ValueError as e:
        response_time = time.time() - start_time
        logger.warning(
            "세션 삭제 실패 - 세션: %s, 시간: %.3fs, 오류: %s",
            session_id,
            response_time,
            e,
        )
        raise APIResponse.error(str(e), "SESSION_NOT_FOUND", status_code=404)
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "세션 삭제 실패 - 세션: %s, 시간: %.3fs, 오류: %s",
            session_id,
            response_time,
            e,
        )
        raise APIResponse.error(
            "채팅 세션 삭제 중 오류가 발생했습니다.",
            "SESSION_DELETE_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.get("/sessions/{session_id}/messages", summary="채팅 세션 메시지 목록 조회")
async def get_chat_session_messages_endpoint(
    session_id: str,
    page: int = 1,
    limit: int = 50,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
) -> Dict[str, Any]:
    """
    특정 채팅 세션의 메시지 목록을 조회합니다.

    - **session_id**: 세션 ID
    - **page**: 페이지 번호 (기본값: 1)
    - **limit**: 페이지당 메시지 수 (기본값: 50, 최대: 100)
    """
    start_time = time.time()

    try:
        # 입력 검증
        page, limit = InputValidator.validate_pagination(page, limit)
        user_id = get_user_id_from_jwt(credentials)

        logger.info(
            "메시지 목록 조회 - 세션: %s, 페이지: %s, 사용자: %s",
            session_id,
            page,
            user_id,
        )

        # 서비스 레이어 호출 (읽음 처리 포함)
        result = chat_service.get_chat_session_messages(
            session_id, page, limit, db, user_id
        )

        response_time = time.time() - start_time
        logger.info(
            "메시지 목록 조회 완료 - 응답시간: %.3fs, 메시지 수: %d",
            response_time,
            len(result["messages"]),
        )

        return APIResponse.success(
            data=result,
            meta={"response_time": response_time, "request_id": str(uuid4())},
        )

    except HTTPException:
        raise
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "메시지 목록 조회 실패 - 세션: %s, 시간: %.3fs, 오류: %s",
            session_id,
            response_time,
            e,
        )
        raise APIResponse.error(
            "메시지 목록을 불러오는 중 오류가 발생했습니다.",
            "MESSAGE_LIST_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.post("/sessions/{session_id}/messages", summary="메시지 전송")
async def send_message_endpoint(
    session_id: str,
    request: Request,
    background_tasks: BackgroundTasks,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    files: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    chat_service: ChatSessionService = Depends(get_chat_service_dep),
    openai_service: OpenAIService = Depends(get_openai_service),
) -> Dict[str, Any]:
    """
    채팅 세션에 메시지를 전송합니다.

    Request Body:
    - **content**: 메시지 내용
    - **type**: 메시지 타입 (기본값: "text")
    - **reply_to**: 답글 대상 메시지 ID (선택사항)
    - **metadata**: 추가 메타데이터 (선택사항)
    - **files**: 첨부 파일 (선택사항)
    """
    start_time = time.time()
    user_id = get_user_id_from_jwt(credentials)
    client_ip = request.client.host if request.client else "unknown"
    request_id = str(uuid4())

    # session_id가 undefined/null/빈값/uuid아닌 경우 400 반환
    if (
        not session_id
        or session_id in ("undefined", "null", "", None)
        or not is_valid_uuid(session_id)
    ):
        logger.warning("잘못된 세션 ID 요청: %s, IP: %s", session_id, client_ip)
        raise APIResponse.error(
            f"잘못된 세션 ID입니다: {session_id}",
            "INVALID_SESSION_ID",
            status_code=400,
        )

    logger.info(
        "메시지 전송 요청 - 세션: %s, 사용자: %s, IP: %s, 요청ID: %s",
        session_id,
        user_id,
        client_ip,
        request_id,
    )

    try:
        # 요청 본문 파싱
        body: dict = await request.json()
        content: str = body.get("content", "")
        msg_type: str = body.get("type", "text")
        reply_to: str | None = body.get("reply_to")
        metadata: dict | None = body.get("metadata", {})
        enable_ai_response: bool = body.get("enable_ai_response", True)

        # 입력 검증
        content = InputValidator.validate_message_content(content, files)
        validated_files = InputValidator.validate_files(files or [])

        # 서비스 레이어 호출 전 session_id 재검증 (이중 방어)
        if not is_valid_uuid(session_id):
            logger.warning("DB 전달 전 잘못된 세션 ID: %s", session_id)
            raise APIResponse.error(
                f"잘못된 세션 ID입니다: {session_id}",
                "INVALID_SESSION_ID",
                status_code=400,
            )

        # 권한 체크: 세션 참여자 여부 확인
        participant_exists = (
            db.query(ConversationParticipant)
            .filter(
                ConversationParticipant.conversation_id == session_id,
                ConversationParticipant.user_id == user_id,
            )
            .first()
        )

        if not participant_exists:
            logger.warning(
                "메시지 전송 권한 없음 - 세션: %s, 사용자: %s", session_id, user_id
            )
            raise APIResponse.error(
                "세션 메시지 전송 권한이 없습니다.",
                "PERMISSION_DENIED",
                status_code=403,
            )

        # 첨부 파일 처리
        file_infos: List[Dict[str, Any]] = []
        if validated_files:
            try:
                upload_results = await upload_file(files=validated_files)
                for file_result in upload_results:
                    file_infos.append(
                        {
                            "file_id": file_result["file_id"],
                            "filename": file_result["filename"],
                            "content_type": file_result["content_type"],
                            "size": file_result["file_size"],
                            "url": file_result["download_url"],
                        }
                    )
                logger.info("파일 업로드 완료 - %d개 파일", len(file_infos))
            except Exception as e:
                logger.error("파일 업로드 실패: %s", e)
                raise APIResponse.error(
                    "파일 업로드 중 오류가 발생했습니다.",
                    "FILE_UPLOAD_ERROR",
                    details=str(e) if settings.DEBUG else None,
                    status_code=500,
                )

        # 메시지 DB 저장
        try:
            message_data = chat_service.send_message(
                session_id=session_id,
                user_id=user_id,
                content=content,
                db=db,
                content_type=msg_type,
                parent_message_id=reply_to,
                metadata={
                    **(metadata or {}),
                    "files": file_infos,
                    "client_ip": client_ip,
                    "request_id": request_id,
                },
            )

            logger.info("메시지 DB 저장 완료 - 메시지 ID: %s", message_data["id"])

        except Exception as e:
            logger.error("메시지 저장 실패: %s", e)
            raise APIResponse.error(
                "메시지 저장 중 오류가 발생했습니다.",
                "MESSAGE_SAVE_ERROR",
                details=str(e) if settings.DEBUG else None,
                status_code=500,
            )

        # WebSocket 브로드캐스트 (백그라운드 작업)
        async def broadcast_message():
            try:
                await manager.broadcast_to_session(
                    session_id,
                    {
                        "type": "message",
                        "message_id": message_data["id"],
                        "session_id": session_id,
                        "sender": {"id": user_id, "name": "사용자", "type": "user"},
                        "content": content,
                        "msg_type": msg_type,
                        "timestamp": message_data["created_at"],
                        "files": file_infos,
                        "reply_to": reply_to,
                        "metadata": metadata,
                        "request_id": request_id,
                    },
                )
                logger.info(
                    "WebSocket 브로드캐스트 완료 - 메시지: %s", message_data["id"]
                )
            except Exception as ws_e:
                logger.warning("WebSocket 브로드캐스트 실패: %s", ws_e)

        background_tasks.add_task(broadcast_message)

        # AI 자동 응답 생성 (설정된 경우)
        ai_response: Optional[Dict[str, Any]] = None
        if (
            settings.ENABLE_AI_FEATURES
            and enable_ai_response
            and msg_type == "text"
            and content.strip()
        ):

            async def generate_ai_response():
                try:
                    ai_start_time = time.time()
                    safe_metadata = metadata or {}
                    ai_result = await openai_service.chat_with_context(
                        session_id=session_id,
                        user_message=content,
                        system_message=safe_metadata.get("system_message"),
                        model=safe_metadata.get("ai_model", settings.DEFAULT_AI_MODEL),
                        temperature=safe_metadata.get(
                            "temperature", settings.AI_TEMPERATURE
                        ),
                        stream=False,
                    )
                    ai_response_time = time.time() - ai_start_time
                    if hasattr(ai_result, "__aiter__"):
                        ai_content = None
                        ai_model = None
                        ai_usage = None
                        ai_cost = None
                    else:
                        ai_content = getattr(ai_result, "content", None)
                        ai_model = getattr(ai_result, "model", None)
                        ai_usage = getattr(ai_result, "usage", None)
                        ai_cost = getattr(ai_result, "cost_estimate", None)
                    ai_message_data = chat_service.send_message(
                        session_id=session_id,
                        user_id="assistant",
                        content=ai_content or "",
                        db=db,
                        content_type="text",
                        parent_message_id=message_data["id"],
                        metadata={
                            "ai_model": ai_model,
                            "usage": ai_usage,
                            "cost_estimate": ai_cost,
                            "response_time": ai_response_time,
                            "request_id": request_id,
                        },
                    )
                    await manager.broadcast_to_session(
                        session_id,
                        {
                            "type": "ai_response",
                            "message_id": ai_message_data["id"],
                            "session_id": session_id,
                            "sender": {
                                "id": "assistant",
                                "name": "AI 어시스턴트",
                                "type": "assistant",
                            },
                            "content": ai_content,
                            "msg_type": "text",
                            "timestamp": ai_message_data["created_at"],
                            "reply_to": message_data["id"],
                            "metadata": {
                                "ai_model": ai_model,
                                "cost_estimate": ai_cost,
                                "response_time": ai_response_time,
                            },
                            "request_id": request_id,
                        },
                    )
                    logger.info(
                        "AI 자동 응답 생성 완료 - 세션: %s, 응답시간: %.3fs, 비용: $%.4f",
                        session_id,
                        ai_response_time,
                        ai_cost or 0.0,
                    )
                    return {
                        "message_id": ai_message_data["id"],
                        "content": ai_content,
                        "model": ai_model,
                        "usage": ai_usage,
                        "cost_estimate": ai_cost,
                        "response_time": ai_response_time,
                        "timestamp": ai_message_data["created_at"],
                    }
                except Exception as ai_e:
                    logger.error(
                        "AI 응답 생성 실패 - 세션: %s, 오류: %s",
                        session_id,
                        ai_e,
                    )
                    return None

            # AI 응답 생성을 백그라운드 작업으로 실행
            background_tasks.add_task(generate_ai_response)

        # 응답 데이터 구성
        response_data = {
            "message_id": message_data["id"],
            "session_id": session_id,
            "sender": {"id": user_id, "name": "사용자", "type": "user"},
            "content": content,
            "type": msg_type,
            "timestamp": message_data["created_at"],
            "files": file_infos,
            "reply_to": reply_to,
            "metadata": metadata,
            "ai_response_enabled": enable_ai_response and settings.ENABLE_AI_FEATURES,
        }

        response_time = time.time() - start_time
        logger.info(
            "메시지 전송 완료 - 메시지 ID: %s, 응답시간: %.3fs",
            message_data["id"],
            response_time,
        )

        return APIResponse.success(
            data=response_data,
            message="메시지가 성공적으로 전송되었습니다.",
            meta={
                "response_time": response_time,
                "request_id": request_id,
                "ai_processing": enable_ai_response and settings.ENABLE_AI_FEATURES,
            },
        )

    except HTTPException:
        raise
    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "메시지 전송 실패 - 세션: %s, 사용자: %s, 시간: %.3fs, 오류: %s",
            session_id,
            user_id,
            response_time,
            e,
        )
        raise APIResponse.error(
            "메시지 전송 중 오류가 발생했습니다.",
            "MESSAGE_SEND_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.post("/sessions/{session_id}/messages/stream", summary="스트리밍 메시지 전송")
async def send_streaming_message_endpoint(
    session_id: str,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    openai_service: OpenAIService = Depends(get_openai_service),
) -> StreamingResponse:
    """
    AI 응답을 실시간 스트리밍으로 받는 메시지 전송 엔드포인트

    Request Body:
    - **content**: 메시지 내용
    - **system_message**: 시스템 메시지 (선택사항)
    - **model**: AI 모델 (선택사항)
    - **temperature**: 창의성 파라미터 (선택사항)
    """
    user_id = get_user_id_from_jwt(credentials)
    request_id = str(uuid4())

    try:
        # 요청 본문 파싱
        body = await request.json()
        content = body.get("content", "").strip()
        system_message = body.get("system_message")
        model = body.get("model", settings.DEFAULT_AI_MODEL)
        temperature = body.get("temperature", settings.AI_TEMPERATURE)

        if not content:
            raise APIResponse.error(
                "메시지 내용이 필요합니다.", "EMPTY_MESSAGE", status_code=422
            )

        logger.info("스트리밍 메시지 요청 - 세션: %s, 사용자: %s", session_id, user_id)

        async def generate_streaming_response():
            """스트리밍 응답 생성기"""
            try:
                # SSE 헤더
                yield f"data: {json.dumps({'type': 'start', 'request_id': request_id})}\n\n"

                # AI 스트리밍 응답
                full_content = ""
                async for chunk in openai_service.chat_completion_stream_async(
                    messages=[
                        {
                            "role": "system",
                            "content": system_message
                            or "당신은 도움이 되는 AI 어시스턴트입니다.",
                        },
                        {"role": "user", "content": content},
                    ],
                    model=model,
                    temperature=temperature,
                ):
                    if not chunk.is_complete:
                        full_content += chunk.chunk
                        yield f"data: {json.dumps({'type': 'chunk', 'content': chunk.chunk})}\n\n"
                    else:
                        # 완료 정보
                        metadata = chunk.metadata
                        yield f"data: {json.dumps({
                            'type': 'complete',
                            'full_content': metadata.get('full_content', full_content),
                            'usage': metadata.get('usage'),
                            'cost_estimate': metadata.get('cost_estimate'),
                            'response_time': metadata.get('response_time'),
                            'model': model
                        })}\n\n"

                yield f"data: {json.dumps({'type': 'end'})}\n\n"

            except Exception as e:
                logger.error("스트리밍 응답 생성 실패: %s", e)
                yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

        return StreamingResponse(
            generate_streaming_response(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Request-ID": request_id,
            },
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            "스트리밍 메시지 처리 실패 - 세션: %s, 오류: %s",
            session_id,
            e,
        )
        raise APIResponse.error(
            "스트리밍 메시지 처리 중 오류가 발생했습니다.",
            "STREAMING_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


@router.post("/ask", summary="OpenAI 답변 프록시 (레거시)")
async def ask_openai_proxy_endpoint(
    messages: List[Dict[str, str]] = Body(
        ..., example=[{"role": "user", "content": "안녕하세요?"}]
    ),
    model: str = Body("gpt-4o"),
    temperature: float = Body(0.7),
    max_tokens: int = Body(2000),
    openai_service: OpenAIService = Depends(get_openai_service),
) -> Dict[str, Any]:
    """
    OpenAI Chat API 프록시 (하위 호환성을 위한 레거시 엔드포인트)

    **권장 사항**: 새로운 프로젝트에서는 `/sessions/{session_id}/messages` 엔드포인트 사용 권장
    """
    start_time = time.time()
    request_id = str(uuid4())

    try:
        logger.info(
            "레거시 OpenAI 프록시 호출 - 모델: %s, 요청ID: %s", model, request_id
        )

        # 새로운 OpenAI 서비스 사용
        response = await openai_service.chat_completion_async(
            messages=messages,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
        )

        response_time = time.time() - start_time
        logger.info(
            "레거시 OpenAI 프록시 완료 - 응답시간: %.3fs, 비용: $%.4f",
            response_time,
            response.cost_estimate,
        )

        return APIResponse.success(
            data={
                "answer": response.content,
                "model": response.model,
                "usage": response.usage,
                "cost_estimate": response.cost_estimate,
                "response_time": response.response_time,
            },
            meta={
                "request_id": request_id,
                "deprecated": True,
                "migration_note": "이 엔드포인트는 레거시입니다. 새로운 세션 기반 API 사용을 권장합니다.",
            },
        )

    except Exception as e:
        response_time = time.time() - start_time
        logger.error(
            "레거시 OpenAI 프록시 실패 - 시간: %.3fs, 오류: %s", response_time, e
        )
        raise APIResponse.error(
            f"OpenAI API 오류: {str(e)}",
            "OPENAI_API_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


# 추가 유틸리티 엔드포인트들
@router.get("/health", summary="채팅 서비스 상태 확인")
async def health_check(
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
    openai_service: OpenAIService = Depends(get_openai_service),
) -> Dict[str, Any]:
    """채팅 서비스의 전반적인 상태를 확인합니다."""
    # health_check 등에서 health_status를 명확히 dict로 선언 (타입 힌트 제거)
    health_status: dict = {"services": {}}

    # 데이터베이스 상태 확인
    try:
        db.execute(text("SELECT 1"))
        health_status["services"]["database"] = "healthy"
    except Exception as e:
        health_status["services"]["database"] = f"unhealthy: {str(e)}"
        health_status["status"] = "degraded"

    # Redis 상태 확인
    try:
        if redis:
            await redis.ping()
            health_status["services"]["redis"] = "healthy"
        else:
            health_status["services"]["redis"] = "not_configured"
    except Exception as e:
        health_status["services"]["redis"] = f"unhealthy: {str(e)}"
        health_status["status"] = "degraded"

    # OpenAI 서비스 상태 확인
    try:
        openai_stats = openai_service.get_usage_stats()
        health_status["services"]["openai"] = "healthy"
        health_status["openai_stats"] = openai_stats
    except Exception as e:
        health_status["services"]["openai"] = f"unhealthy: {str(e)}"
        health_status["status"] = "degraded"

    return health_status


@router.get("/stats", summary="채팅 서비스 통계")
async def get_chat_stats(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """사용자의 채팅 서비스 사용 통계를 조회합니다."""
    user_id = get_user_id_from_jwt(credentials)

    try:
        # 사용자 세션 수
        session_count_query = text(
            """
            SELECT COUNT(*) FROM conversations 
            WHERE user_id = :user_id AND is_archived = FALSE
        """
        )
        session_count = (
            db.execute(session_count_query, {"user_id": user_id}).scalar() or 0
        )

        # 총 메시지 수
        message_count_query = text(
            """
            SELECT COUNT(*) FROM messages m
            JOIN conversations c ON m.conversation_id = c.id
            WHERE m.user_id = :user_id
        """
        )
        message_count = (
            db.execute(message_count_query, {"user_id": user_id}).scalar() or 0
        )

        # 이번 달 메시지 수
        current_month_query = text(
            """
            SELECT COUNT(*) FROM messages m
            JOIN conversations c ON m.conversation_id = c.id
            WHERE m.user_id = :user_id 
            AND EXTRACT(MONTH FROM m.created_at) = EXTRACT(MONTH FROM CURRENT_DATE)
            AND EXTRACT(YEAR FROM m.created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
        """
        )
        current_month_messages = (
            db.execute(current_month_query, {"user_id": user_id}).scalar() or 0
        )

        stats = {
            "user_id": user_id,
            "total_sessions": session_count,
            "total_messages": message_count,
            "current_month_messages": current_month_messages,
            "average_messages_per_session": (
                round(message_count / session_count, 2) if session_count > 0 else 0
            ),
            "timestamp": datetime.now().isoformat(),
        }

        return APIResponse.success(data=stats)

    except (RuntimeError, ValueError, TypeError) as e:
        logger.error("통계 조회 실패 - 사용자: %s, 오류: %s", user_id, e)
        raise APIResponse.error(
            "통계 정보를 불러오는 중 오류가 발생했습니다.",
            "STATS_ERROR",
            details=str(e) if settings.DEBUG else None,
            status_code=500,
        )


# 라우터에 추가 모듈 포함 (필요시)
# router.include_router(agent_router, prefix="/agents")
# router.include_router(model_router, prefix="/models")


def is_valid_uuid(val: str) -> bool:
    """
    UUID 문자열이 올바른지 검증합니다.

    Args:
        val (str): 검사할 UUID 문자열.

    Returns:
        bool: 유효하면 True, 아니면 False.
    """
    try:
        UUID(str(val))
        return True
    except ValueError:
        return False


if __name__ == "__main__":
    print("채팅 API 모듈 로드 완료")
    print(f"최대 메시지 길이: {MAX_MESSAGE_LENGTH}")
    print(f"최대 파일 크기: {MAX_FILE_SIZE // (1024*1024)}MB")
    print(f"지원 파일 형식: {len(ALLOWED_MIME_TYPES)}개")
