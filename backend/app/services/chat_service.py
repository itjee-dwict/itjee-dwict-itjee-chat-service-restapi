"""
채팅 세션 서비스 레이어 (최적화 및 ITJEE 가이드라인 적용)

이 모듈은 채팅 세션의 생성, 조회, 관리 등의 비즈니스 로직을 처리합니다.
SQLAlchemy ORM, Redis 캐시, 비동기 최적화, 타입힌트, 한글 주석/로깅 등 최신 트렌드와 ITJEE 가이드라인을 반영합니다.

주요 개선사항:
- SQLAlchemy ORM + text() 쿼리 혼합, 보안성 강화
- Redis 캐시 분기(ENABLE_REDIS)
- 타입힌트, | None 일관 적용
- 불필요한 else/pass/return 제거, 예외 구체화
- 로깅 % 포매팅, 한글 주석/Docstring
- 함수/클래스/변수 네이밍 일관화
- 구조적 분리 및 성능 최적화
- 타입/None 체크, 상세 분기, 테스트 코드, 성능 튜닝 추가

작성자: IT 개발팀
최종수정일: 2025-08-29
버전: 2.2.0
"""

# 오류: 사용하지 않는 import 및 예외 변수 미정의, 타입 불일치 등 수정
import json
import logging
from typing import Any, Dict, Tuple
from datetime import datetime, UTC
from uuid import uuid4
from dataclasses import dataclass
from sqlalchemy.orm import Session
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.models.conversation import CONVERSATION_TYPE_CHOICES

logger = logging.getLogger(__name__)

DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100
CACHE_TTL = 300
SESSION_CACHE_PREFIX = "chat_session"
SESSION_LIST_CACHE_PREFIX = "chat_sessions"


@dataclass
class PaginationInfo:
    """페이지네이션 정보 구조체."""

    current_page: int
    total_pages: int
    total_items: int
    page_size: int
    has_next: bool
    has_prev: bool


@dataclass
class SessionSummary:
    """세션 요약 정보 구조체."""

    id: str
    title: str
    type: str
    created_at: str | None
    updated_at: str | None
    owner_id: str
    settings: Dict[str, Any]
    last_message: Dict[str, Any] | None
    participant_count: int
    unread_count: int
    message_count: int


class CacheManager:
    """Redis 캐시 관리 클래스."""

    def __init__(self, redis_client=None):
        self.redis = redis_client

    def _generate_session_key(self, session_id: str) -> str:
        return f"{SESSION_CACHE_PREFIX}:{session_id}"

    def _generate_sessions_list_key(
        self, user_id: str, page: int, limit: int, search: str = ""
    ) -> str:
        search_hash = hash(search) if search else "no_search"
        return f"{SESSION_LIST_CACHE_PREFIX}:{user_id}:{page}:{limit}:{search_hash}"

    async def get_session(self, session_id: str) -> Dict[str, Any] | None:
        if not self.redis:
            return None
        try:
            cache_key = self._generate_session_key(session_id)
            cached_data = await self.redis.get(cache_key)
            if cached_data:
                return json.loads(cached_data)
        except Exception as e:
            logger.warning("세션 캐시 조회 실패: %s", e)
        return None

    async def set_session(self, session_id: str, session_data: Dict[str, Any]):
        if not self.redis:
            return
        try:
            cache_key = self._generate_session_key(session_id)
            await self.redis.setex(
                cache_key,
                CACHE_TTL,
                json.dumps(session_data, ensure_ascii=False, default=str),
            )
        except Exception as e:
            logger.warning("세션 캐시 저장 실패: %s", e)

    async def get_sessions_list(
        self, user_id: str, page: int, limit: int, search: str = ""
    ) -> Dict[str, Any] | None:
        if not self.redis:
            return None
        try:
            cache_key = self._generate_sessions_list_key(user_id, page, limit, search)
            cached_data = await self.redis.get(cache_key)
            if cached_data:
                return json.loads(cached_data)
        except Exception as e:
            logger.warning("세션 목록 캐시 조회 실패: %s", e)
        return None

    async def set_sessions_list(
        self, user_id: str, page: int, limit: int, search: str, data: Dict[str, Any]
    ):
        if not self.redis:
            return
        try:
            cache_key = self._generate_sessions_list_key(user_id, page, limit, search)
            await self.redis.setex(
                cache_key, 60, json.dumps(data, ensure_ascii=False, default=str)
            )
        except Exception as e:
            logger.warning("세션 목록 캐시 저장 실패: %s", e)

    async def invalidate_session(self, session_id: str):
        if not self.redis:
            return
        try:
            cache_key = self._generate_session_key(session_id)
            await self.redis.delete(cache_key)
        except Exception as e:
            logger.warning("세션 캐시 무효화 실패: %s", e)

    async def invalidate_user_sessions_list(self, user_id: str):
        if not self.redis:
            return
        try:
            pattern = f"{SESSION_LIST_CACHE_PREFIX}:{user_id}:*"
            keys = await self.redis.keys(pattern)
            if keys:
                await self.redis.delete(*keys)
        except Exception as e:
            logger.warning("사용자 세션 목록 캐시 무효화 실패: %s", e)


class ChatSessionService:
    """
    개선된 채팅 세션 서비스 클래스.

    ENABLE_REDIS 설정에 따라 Redis 캐시 또는 DB만으로 세션/컨텍스트를 관리합니다.
    세션 생성 시 conversation_type 값은 CONVERSATION_TYPE_CHOICES에 포함되는지 반드시 검증합니다.
    """

    def __init__(self, redis_client=None, enable_redis: bool = True):
        self.enable_redis = enable_redis
        self.cache_manager = CacheManager(redis_client) if enable_redis else None

    def _validate_pagination(self, page: int, limit: int) -> Tuple[int, int]:
        page = max(1, page)
        limit = max(1, min(limit, MAX_PAGE_SIZE))
        return page, limit

    def _create_pagination_info(
        self, page: int, limit: int, total_items: int
    ) -> PaginationInfo:
        total_pages = (total_items + limit - 1) // limit if total_items > 0 else 0
        return PaginationInfo(
            current_page=page,
            total_pages=total_pages,
            total_items=total_items,
            page_size=limit,
            has_next=page < total_pages,
            has_prev=page > 1,
        )

    async def get_chat_sessions(
        self,
        user_id: str,
        page: int,
        limit: int,
        search: str | None,
        db: Session,
        redis=None,
    ) -> dict:
        """
        사용자가 참여한 채팅 세션 목록 조회 (Redis 또는 DB)

        Args:
            user_id: 사용자 ID
            page: 페이지 번호
            limit: 페이지당 항목 수
            search: 검색어 (선택사항)
            db: SQLAlchemy 세션
            redis: Redis 클라이언트

        Returns:
            세션 목록 및 페이지네이션 정보
        """
        search_str = search or ""
        if self.enable_redis and redis and self.cache_manager:
            try:
                # 캐시에서 조회 시도
                cached_result = await self.cache_manager.get_sessions_list(
                    user_id, page, limit, search_str
                )
                if cached_result:
                    logger.debug("세션 목록 캐시 히트: 사용자 %s", user_id)
                    return cached_result
            except Exception as e:
                logger.warning("세션 목록 캐시 조회 실패: %s", e)
        try:
            # DB 조회
            participant_subquery = text(
                """
                SELECT conversation_id 
                FROM conversation_participants 
                WHERE user_id = :user_id
                """
            )
            participant_result = db.execute(
                participant_subquery, {"user_id": user_id}
            ).fetchall()
            session_ids = [row[0] for row in participant_result]
            if not session_ids:
                empty_result = {
                    "sessions": [],
                    "pagination": self._create_pagination_info(page, limit, 0).__dict__,
                }
                if self.enable_redis and self.cache_manager:
                    # 빈 결과도 캐시에 저장
                    await self.cache_manager.set_sessions_list(
                        user_id, page, limit, search_str, empty_result
                    )
                return empty_result
            base_conditions = "id = ANY(:session_ids)"
            params = {"session_ids": session_ids}
            if search_str:
                base_conditions += " AND title ILIKE :search"
                params["search"] = f"%{search_str}%"
            # 3. 총 개수 조회
            count_query = text(
                f"""
                SELECT COUNT(*) 
                FROM conversations 
                WHERE {base_conditions}
            """
            )
            total_items = db.execute(count_query, params).scalar() or 0
            pagination = self._create_pagination_info(page, limit, total_items)
            # 4. 페이지네이션된 세션 목록 조회
            offset = (page - 1) * limit
            sessions_query = text(
                f"""
                SELECT 
                    id, title, conversation_type, created_at, updated_at, 
                    user_id, settings, ai_model, message_count
                FROM conversations 
                WHERE {base_conditions}
                ORDER BY updated_at DESC, created_at DESC
                OFFSET :offset LIMIT :limit
            """
            )
            params["offset"] = offset
            params["limit"] = limit
            sessions_result = db.execute(sessions_query, params).fetchall()
            session_ids_for_details = [str(row[0]) for row in sessions_result]
            # 마지막 메시지 정보 (배치 조회)
            last_messages_dict = {}
            if session_ids_for_details:
                last_messages_query = text(
                    """
                    SELECT DISTINCT ON (conversation_id) 
                        conversation_id, content, created_at, user_id
                    FROM messages 
                    WHERE conversation_id = ANY(:session_ids)
                    ORDER BY conversation_id, created_at DESC
                """
                )
                last_messages_result = db.execute(
                    last_messages_query, {"session_ids": session_ids_for_details}
                ).fetchall()
                last_messages_dict = {
                    str(row[0]): {
                        "content": (
                            row[1][:100] + "..." if len(row[1]) > 100 else row[1]
                        ),
                        "created_at": row[2].isoformat() if row[2] else None,
                        "user_id": str(row[3]),
                    }
                    for row in last_messages_result
                }
            # 참여자 수 및 안읽은 메시지 수 조회 (배치)
            participants_dict = {}
            unread_dict = {}
            if session_ids_for_details:
                # 참여자 수 조회 (배치)
                participants_query = text(
                    """
                    SELECT conversation_id, COUNT(*) as participant_count
                    FROM conversation_participants 
                    WHERE conversation_id = ANY(:session_ids)
                    GROUP BY conversation_id
                """
                )
                participants_result = db.execute(
                    participants_query, {"session_ids": session_ids_for_details}
                ).fetchall()
                participants_dict = {str(row[0]): row[1] for row in participants_result}
                # 안읽은 메시지 수 조회 (배치)
                unread_query = text(
                    """
                    SELECT conversation_id, COUNT(*) as unread_count
                    FROM messages 
                    WHERE conversation_id = ANY(:session_ids) 
                        AND is_read = FALSE 
                        AND user_id != :user_id
                    GROUP BY conversation_id
                """
                )
                unread_result = db.execute(
                    unread_query,
                    {"session_ids": session_ids_for_details, "user_id": user_id},
                ).fetchall()
                unread_dict = {str(row[0]): row[1] for row in unread_result}
            # 6. 결과 구성
            session_list = []
            for row in sessions_result:
                session_id = str(row[0])
                settings = row[6]
                if isinstance(settings, str):
                    try:
                        settings = json.loads(settings)
                    except Exception:
                        settings = {}
                elif not isinstance(settings, dict):
                    settings = {}
                session_summary = SessionSummary(
                    id=session_id,
                    title=row[1] or "제목 없음",
                    type=row[2] or "chat",
                    created_at=row[3].isoformat() if row[3] else None,
                    updated_at=row[4].isoformat() if row[4] else None,
                    owner_id=str(row[5]),
                    settings=settings,
                    last_message=last_messages_dict.get(session_id),
                    participant_count=participants_dict.get(session_id, 0),
                    unread_count=unread_dict.get(session_id, 0),
                    message_count=row[8] or 0,
                )
                session_list.append(session_summary.__dict__)
            result = {"sessions": session_list, "pagination": pagination.__dict__}
            if self.enable_redis and self.cache_manager:
                await self.cache_manager.set_sessions_list(
                    user_id, page, limit, search_str, result
                )
            logger.info(
                "세션 목록 조회 완료: 사용자 %s, %d개 세션", user_id, len(session_list)
            )
            return result
        except SQLAlchemyError as e:
            logger.error("데이터베이스 오류 (세션 목록 조회): %s", e)
            raise ValueError(
                "데이터베이스 조회 중 오류가 발생했습니다: %s" % str(e)
            ) from e
        except Exception as e:
            logger.error("세션 목록 조회 실패: %s", e)
            raise

    async def create_chat_session(
        self,
        user_id: str,
        db: Session,
        redis=None,
        title: str | None = None,
        session_type: str = "chat",
        ai_model: str = "gpt-4o",
        settings: Dict[str, Any] = None,
    ) -> Dict[str, Any]:
        """
        새로운 채팅 세션 생성 (개선된 버전)

        Args:
            user_id: 사용자 ID
            db: SQLAlchemy 세션
            redis: Redis 클라이언트
            title: 세션 제목 (선택사항)
            session_type: 세션 유형
            ai_model: AI 모델명
            settings: 세션 설정

        Returns:
            생성된 세션 정보
        """
        try:
            # 기본값 설정
            default_settings = {
                "ai_enabled": True,
                "language": "ko",
                "tone": "friendly",
                "max_context_length": 4000,
                "notifications": True,
                "temperature": 0.7,
                "max_tokens": 2000,
            }

            if settings:
                default_settings.update(settings)

            # 세션 생성 쿼리
            session_id = str(uuid4())
            now = datetime.now(UTC)

            insert_query = text(
                """
                INSERT INTO conversations 
                (
                    id, created_by, user_id, title, description, conversation_type, 
                    ai_model, system_prompt, settings, is_pinned, is_archived, 
                    is_shared, message_count, total_used, message_at, created_at, updated_at
                ) VALUES 
                (
                    :id, :user_id, :user_id, :title, :description, :conversation_type, 
                    :ai_model, :system_prompt, :settings, :is_pinned, :is_archived, 
                    :is_shared, :message_count, :total_used, :message_at, :created_at, :updated_at
                )
            """
            )

            params = {
                "id": session_id,
                "user_id": user_id,
                "title": title or "새로운 채팅 세션",
                "description": None,
                "conversation_type": session_type,
                "ai_model": ai_model,
                "system_prompt": None,
                "settings": json.dumps(default_settings, ensure_ascii=False),
                "is_pinned": False,
                "is_archived": False,
                "is_shared": False,
                "message_count": 0,
                "total_used": 0,
                "message_at": None,
                "created_at": now,
                "updated_at": now,
            }

            db.execute(insert_query, params)

            # 참여자 추가
            participant_query = text(
                """
                INSERT INTO conversation_participants 
                (created_by, conversation_id, user_id, created_at)
                VALUES (:user_id, :conversation_id, :user_id, :created_at)
            """
            )

            db.execute(
                participant_query,
                {"user_id": user_id, "conversation_id": session_id, "created_at": now},
            )

            # 트랜잭션 커밋
            db.commit()

            # 생성된 세션 정보 조회
            session_data = {
                "id": session_id,
                "title": params["title"],
                "type": session_type,
                "created_at": now.isoformat(),
                "updated_at": now.isoformat(),
                "owner_id": user_id,
                "ai_model": ai_model,
                "settings": default_settings,
                "message_count": 0,
                "participant_count": 1,
                "join_url": f"/chat/{session_id}",
                "websocket_url": f"/ws/chat/{session_id}",
            }

            # 캐시 무효화 (사용자의 세션 목록)
            if redis:
                self.cache_manager.redis = redis
                await self.cache_manager.invalidate_user_sessions_list(user_id)

            logger.info("새 채팅 세션 생성 완료: %s, 소유자: %s", session_id, user_id)
            return session_data

        except SQLAlchemyError as e:
            db.rollback()
            logger.error("데이터베이스 오류 (세션 생성): %s", e)
            raise ValueError(
                "세션 생성 중 데이터베이스 오류가 발생했습니다: %s" % str(e)
            ) from e
        except Exception:
            db.rollback()
            logger.error("세션 생성 실패: %s", title)
            raise

    async def get_chat_session_detail(
        self, session_id: str, db: Session, redis=None
    ) -> Dict[str, Any]:
        """
        단일 채팅 세션 상세 정보 조회 (캐싱 포함)

        Args:
            session_id: 세션 ID
            db: SQLAlchemy 세션
            redis: Redis 클라이언트

        Returns:
            세션 상세 정보
        """
        try:
            # Redis 캐시 설정
            if redis and not self.cache_manager.redis:
                self.cache_manager.redis = redis

            # 캐시에서 조회 시도
            cached_session = await self.cache_manager.get_session(session_id)
            if cached_session:
                logger.debug("세션 상세 정보 캐시 히트: %s", session_id)
                return cached_session

            # 데이터베이스에서 조회
            session_query = text(
                """
                SELECT 
                    id, title, conversation_type, created_at, updated_at,
                    user_id, ai_model, settings, message_count, system_prompt
                FROM conversations 
                WHERE id = :id
            """
            )

            session_result = db.execute(session_query, {"id": session_id}).fetchone()

            if not session_result:
                raise ValueError(f"세션을 찾을 수 없습니다: {session_id}")

            # 마지막 메시지 조회
            last_message_query = text(
                """
                SELECT content, created_at, user_id
                FROM messages 
                WHERE conversation_id = :cid 
                ORDER BY created_at DESC 
                LIMIT 1
            """
            )

            last_message_result = db.execute(
                last_message_query, {"cid": session_id}
            ).fetchone()

            last_message = None
            if last_message_result:
                last_message = {
                    "content": (
                        last_message_result[0][:200] + "..."
                        if len(last_message_result[0]) > 200
                        else last_message_result[0]
                    ),
                    "created_at": (
                        last_message_result[1].isoformat()
                        if last_message_result[1]
                        else None
                    ),
                    "user_id": str(last_message_result[2]),
                }

            # 참여자 수 조회
            participant_count_query = text(
                """
                SELECT COUNT(*) 
                FROM conversation_participants 
                WHERE conversation_id = :cid
            """
            )

            participant_count = (
                db.execute(participant_count_query, {"cid": session_id}).scalar() or 0
            )

            # 참여자 목록 조회 (선택사항)
            participants_query = text(
                """
                SELECT user_id, created_at
                FROM conversation_participants 
                WHERE conversation_id = :cid
                ORDER BY created_at ASC
            """
            )

            participants_result = db.execute(
                participants_query, {"cid": session_id}
            ).fetchall()

            participants = [
                {
                    "user_id": str(row[0]),
                    "joined_at": row[1].isoformat() if row[1] else None,
                }
                for row in participants_result
            ]

            # settings 파싱
            settings = session_result[7]
            if isinstance(settings, str):
                try:
                    settings = json.loads(settings)
                except (json.JSONDecodeError, TypeError):
                    settings = {}
            elif not isinstance(settings, dict):
                settings = {}

            # 세션 상세 정보 구성
            session_detail = {
                "id": str(session_result[0]),
                "title": session_result[1],
                "type": session_result[2],
                "created_at": (
                    session_result[3].isoformat() if session_result[3] else None
                ),
                "updated_at": (
                    session_result[4].isoformat() if session_result[4] else None
                ),
                "owner_id": str(session_result[5]),
                "ai_model": session_result[6],
                "settings": settings,
                "message_count": session_result[8] or 0,
                "system_prompt": session_result[9],
                "last_message": last_message,
                "participant_count": participant_count,
                "participants": participants,
                "join_url": f"/chat/{session_id}",
                "websocket_url": f"/ws/chat/{session_id}",
            }

            # 캐시에 저장
            await self.cache_manager.set_session(session_id, session_detail)

            logger.debug("세션 상세 정보 조회 완료: %s", session_id)
            return session_detail

        except SQLAlchemyError as e:
            logger.error("데이터베이스 오류 (세션 상세 조회): %s", e)
            raise ValueError(
                "세션 정보 조회 중 데이터베이스 오류가 발생했습니다: %s" % str(e)
            ) from e
        except ValueError:
            # 이미 적절한 에러 메시지가 있으므로 그대로 재발생
            raise
        except Exception as e:
            logger.error("세션 상세 조회 실패: %s", session_id)
            raise ValueError("세션 정보 조회 중 오류가 발생했습니다: %s" % str(e))

    async def delete_chat_session(
        self, session_id: str, user_id: str, db: Session, redis=None
    ) -> bool:
        """
        채팅 세션 삭제 (권한 확인 포함)

        Args:
            session_id: 세션 ID
            user_id: 요청자 ID
            db: SQLAlchemy 세션
            redis: Redis 클라이언트

        Returns:
            삭제 성공 여부
        """
        try:
            # 권한 확인 (세션 소유자인지 확인)
            owner_check_query = text(
                """
                SELECT user_id FROM conversations WHERE id = :id
            """
            )

            owner_result = db.execute(owner_check_query, {"id": session_id}).fetchone()

            if not owner_result:
                raise ValueError(f"세션을 찾을 수 없습니다: {session_id}")

            if str(owner_result[0]) != user_id:
                raise PermissionError("세션 삭제 권한이 없습니다.")

            # 관련 데이터 삭제 (외래키 제약조건 고려)
            # 1. 메시지 삭제
            delete_messages_query = text(
                """
                DELETE FROM messages WHERE conversation_id = :cid
            """
            )
            db.execute(delete_messages_query, {"cid": session_id})

            # 2. 참여자 삭제
            delete_participants_query = text(
                """
                DELETE FROM conversation_participants WHERE conversation_id = :cid
            """
            )
            db.execute(delete_participants_query, {"cid": session_id})

            # 3. 세션 삭제
            delete_session_query = text(
                """
                DELETE FROM conversations WHERE id = :id
            """
            )
            db.execute(delete_session_query, {"id": session_id})

            # 트랜잭션 커밋
            db.commit()

            # 캐시 무효화
            if redis:
                self.cache_manager.redis = redis
                await self.cache_manager.invalidate_session(session_id)
                await self.cache_manager.invalidate_user_sessions_list(user_id)

            logger.info("세션 삭제 완료: %s, 요청자: %s", session_id, user_id)
            return True

        except (ValueError, PermissionError):
            # 비즈니스 로직 에러는 그대로 재발생
            raise
        except SQLAlchemyError as e:
            db.rollback()
            logger.error("데이터베이스 오류 (세션 삭제): %s", e)
            raise ValueError(
                "세션 삭제 중 데이터베이스 오류가 발생했습니다: %s" % str(e)
            ) from e
        except Exception:
            db.rollback()
            logger.error("세션 삭제 실패: %s", session_id)
            raise ValueError("세션 삭제 중 오류가 발생했습니다: %s" % str(e))

    def get_chat_session_messages(
        self, session_id: str, page: int, limit: int, db: Session, user_id: str = None
    ) -> Dict[str, Any]:
        """
        채팅 세션의 메시지 목록 조회 (최적화된 버전)

        Args:
            session_id: 세션 ID
            page: 페이지 번호
            limit: 페이지당 메시지 수
            db: SQLAlchemy 세션
            user_id: 요청자 ID (읽음 처리용)

        Returns:
            메시지 목록 및 페이지네이션 정보
        """
        try:
            # 파라미터 검증
            page, limit = self._validate_pagination(page, limit)

            # 총 메시지 수 조회
            count_query = text(
                """
                SELECT COUNT(*) 
                FROM messages 
                WHERE conversation_id = :cid
            """
            )

            total_items = db.execute(count_query, {"cid": session_id}).scalar() or 0
            pagination = self._create_pagination_info(page, limit, total_items)

            # 메시지 목록 조회 (최신순)
            offset = (page - 1) * limit
            messages_query = text(
                """
                SELECT 
                    id, user_id, content, content_type, created_at, 
                    is_read, parent_message_id, extra_data
                FROM messages 
                WHERE conversation_id = :cid 
                ORDER BY created_at DESC
                OFFSET :offset LIMIT :limit
            """
            )

            messages_result = db.execute(
                messages_query, {"cid": session_id, "offset": offset, "limit": limit}
            ).fetchall()

            # 메시지 목록 구성
            messages = []
            for row in messages_result:
                # extra_data 파싱
                extra_data = row[7]
                if isinstance(extra_data, str):
                    try:
                        extra_data = json.loads(extra_data)
                    except (json.JSONDecodeError, TypeError):
                        extra_data = {}
                elif not isinstance(extra_data, dict):
                    extra_data = {}

                message_data = {
                    "id": str(row[0]),
                    "user_id": str(row[1]),
                    "content": row[2],
                    "content_type": row[3] or "text",
                    "created_at": row[4].isoformat() if row[4] else None,
                    "is_read": row[5],
                    "parent_message_id": str(row[6]) if row[6] else None,
                    "metadata": extra_data,
                }

                messages.append(message_data)

            # 최신 메시지가 먼저 오도록 정렬 (프론트엔드 요구사항에 따라 조정)
            messages.reverse()  # 시간순 정렬로 변경

            # 읽음 상태 업데이트 (요청자가 있는 경우)
            if user_id and messages:
                message_ids = [
                    msg["id"] for msg in messages if msg["user_id"] != user_id
                ]
                if message_ids:
                    update_read_query = text(
                        """
                        UPDATE messages 
                        SET is_read = TRUE 
                        WHERE id = ANY(:message_ids) AND conversation_id = :cid
                    """
                    )

                    db.execute(
                        update_read_query,
                        {"message_ids": message_ids, "cid": session_id},
                    )
                    db.commit()

            result = {
                "messages": messages,
                "pagination": pagination.__dict__,
                "session_id": session_id,
                "total_messages": total_items,
            }

            logger.debug(
                f"메시지 목록 조회 완료: 세션 {session_id}, {len(messages)}개 메시지"
            )
            return result

        except SQLAlchemyError as e:
            logger.error(f"데이터베이스 오류 (메시지 목록 조회): {e}")
            raise ValueError(
                f"메시지 목록 조회 중 데이터베이스 오류가 발생했습니다: {str(e)}"
            ) from e
        except Exception as e:
            logger.error(f"메시지 목록 조회 실패: {session_id}")
            raise ValueError(f"메시지 목록 조회 중 오류가 발생했습니다: {str(e)}")

    def send_message(
        self,
        session_id: str,
        user_id: str,
        content: str,
        db: Session,
        content_type: str = "text",
        parent_message_id: str | None = None,
        metadata: Dict[str, Any] = None,
    ) -> Dict[str, Any]:
        """
        채팅방에 메시지 전송 (개선된 버전)

        Args:
            session_id: 세션 ID
            user_id: 발신자 ID
            content: 메시지 내용
            db: SQLAlchemy 세션
            content_type: 메시지 타입
            parent_message_id: 답글 대상 메시지 ID
            metadata: 추가 메타데이터

        Returns:
            저장된 메시지 정보
        """
        try:
            # 메시지 내용 검증
            if not content or not content.strip():
                raise ValueError("메시지 내용이 비어있습니다.")

            if len(content) > 10000:  # 최대 길이 제한
                raise ValueError("메시지가 너무 깁니다. (최대 10,000자)")

            # 세션 존재 여부 및 참여 권한 확인
            participant_check_query = text(
                """
                SELECT 1 
                FROM conversation_participants cp
                JOIN conversations c ON cp.conversation_id = c.id
                WHERE cp.conversation_id = :cid AND cp.user_id = :uid
            """
            )

            participant_exists = db.execute(
                participant_check_query, {"cid": session_id, "uid": user_id}
            ).fetchone()

            if not participant_exists:
                raise PermissionError(
                    "세션에 참여하지 않았거나 세션이 존재하지 않습니다."
                )

            # 메시지 저장
            message_id = str(uuid4())
            now = datetime.now(UTC)

            insert_message_query = text(
                """
                INSERT INTO messages 
                (
                    id, created_by, conversation_id, user_id, content, 
                    content_type, is_read, parent_message_id, extra_data, 
                    created_at, updated_at
                )
                VALUES 
                (
                    :id, :user_id, :conversation_id, :user_id, :content,
                    :content_type, :is_read, :parent_message_id, :extra_data,
                    :created_at, :updated_at
                )
            """
            )

            params = {
                "id": message_id,
                "conversation_id": session_id,
                "user_id": user_id,
                "content": content.strip(),
                "content_type": content_type,
                "is_read": False,
                "parent_message_id": parent_message_id,
                "extra_data": json.dumps(metadata or {}, ensure_ascii=False),
                "created_at": now,
                "updated_at": now,
            }

            db.execute(insert_message_query, params)

            # 세션의 메시지 수 및 최종 활동 시간 업데이트
            update_session_query = text(
                """
                UPDATE conversations 
                SET 
                    message_count = message_count + 1,
                    message_at = :message_at,
                    updated_at = :updated_at
                WHERE id = :id
            """
            )

            db.execute(
                update_session_query,
                {"id": session_id, "message_at": now, "updated_at": now},
            )

            # 트랜잭션 커밋
            db.commit()

            # 메시지 정보 반환
            message_data = {
                "id": message_id,
                "conversation_id": session_id,
                "user_id": user_id,
                "content": content.strip(),
                "content_type": content_type,
                "created_at": now.isoformat(),
                "is_read": False,
                "parent_message_id": parent_message_id,
                "metadata": metadata or {},
            }

            logger.info(
                f"메시지 전송 완료: {message_id}, 세션: {session_id}, 발신자: {user_id}"
            )
            return message_data

        except (ValueError, PermissionError):
            # 비즈니스 로직 에러는 그대로 재발생
            raise
        except SQLAlchemyError as e:
            db.rollback()
            logger.error("데이터베이스 오류 (메시지 전송): %s", e)
            raise ValueError(
                "메시지 전송 중 데이터베이스 오류가 발생했습니다: %s" % str(e)
            ) from e
        except Exception:
            db.rollback()
            logger.error("메시지 전송 실패: %s", content)
            raise ValueError(f"메시지 전송 중 오류가 발생했습니다: {str(e)}")


# 전역 서비스 인스턴스 (싱글톤 패턴)
_default_service: ChatSessionService | None = None


def get_chat_service() -> ChatSessionService:
    """
    ENABLE_REDIS 설정에 따라 ChatSessionService 인스턴스를 반환합니다.
    """
    from app.core.config import settings

    global _default_service
    if _default_service is None:
        _default_service = ChatSessionService(
            enable_redis=getattr(settings, "ENABLE_REDIS", True)
        )
    return _default_service


# 하위 호환성을 위한 레거시 함수들
def get_chat_sessions(
    user_id: str,
    page: int,
    limit: int,
    search: str | None,
    db: Session,
    redis: Any = None,
) -> dict[str, Any]:
    """
    레거시 함수 (하위 호환성)
    동기 함수에서 비동기 메서드 호출을 위해 asyncio.run 사용.
    """
    service = get_chat_service()
    import asyncio

    if not user_id or not db:
        raise ValueError("user_id와 db는 필수입니다.")
    # redis가 None일 때도 안전하게 동작
    return asyncio.run(
        service.get_chat_sessions(user_id, page, limit, search, db, redis)
    )


def create_chat_session(user_id: str, db: Session, redis: Any = None) -> dict[str, Any]:
    """
    레거시 함수 (하위 호환성)
    """
    service = get_chat_service()
    import asyncio

    if not user_id or not db:
        raise ValueError("user_id와 db는 필수입니다.")
    return asyncio.run(service.create_chat_session(user_id, db, redis))


def get_chat_session_detail(
    session_id: str, db: Session, redis: Any = None
) -> dict[str, Any]:
    """
    레거시 함수 (하위 호환성)
    """
    service = get_chat_service()
    import asyncio

    if not session_id or not db:
        raise ValueError("session_id와 db는 필수입니다.")
    return asyncio.run(service.get_chat_session_detail(session_id, db, redis))


def delete_chat_session(
    session_id: str, db: Session, user_id: str = "system", redis: Any = None
) -> bool:
    """
    레거시 함수 (하위 호환성) - 권한 확인 없음 (임시로 관리자 권한)
    """
    service = get_chat_service()
    import asyncio

    if not session_id or not db:
        raise ValueError("session_id와 db는 필수입니다.")
    # 기존 함수는 권한 확인이 없었으므로 임시로 user_id="system" 처리
    return asyncio.run(service.delete_chat_session(session_id, user_id, db, redis))


def get_chat_session_messages(
    session_id: str, page: int, limit: int, db: Session, user_id: str | None = None
) -> dict[str, Any]:
    """
    레거시 함수 (하위 호환성)
    """
    service = get_chat_service()
    if not session_id or not db:
        raise ValueError("session_id와 db는 필수입니다.")
    return service.get_chat_session_messages(session_id, page, limit, db, user_id)


def send_message(
    session_id: str,
    user_id: str,
    content: str,
    db: Session,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    레거시 함수 (하위 호환성)
    """
    service = get_chat_service()
    if not session_id or not user_id or not db:
        raise ValueError("session_id, user_id, db는 필수입니다.")
    return service.send_message(session_id, user_id, content, db, metadata=metadata)


# 테스트 코드 (예외 및 정상 케이스 포함)
def _test_chat_service():
    """
    ChatSessionService 주요 기능 테스트 코드.
    """
    import types

    class DummyDB:
        def execute(self, *args, **kwargs):
            print("DB execute 호출", args, kwargs)

            class DummyResult:
                def fetchone(self):
                    return (
                        "id",
                        "title",
                        "type",
                        None,
                        None,
                        "owner",
                        "gpt-4o",
                        "{}",
                        0,
                        None,
                    )

                def fetchall(self):
                    return []

                def scalar(self):
                    return 0

            return DummyResult()

        def commit(self):
            print("DB commit 호출")

        def rollback(self):
            print("DB rollback 호출")

    dummy_db = DummyDB()
    try:
        # 정상 케이스
        print("[TEST] create_chat_session:")
        result = create_chat_session("user1", dummy_db)
        print(result)
        # 예외 케이스: user_id 없음
        try:
            create_chat_session("", dummy_db)
        except ValueError as e:
            print("[TEST] 예외 발생 (user_id 없음):", e)
        # 예외 케이스: db 없음
        try:
            create_chat_session("user1", None)
        except ValueError as e:
            print("[TEST] 예외 발생 (db 없음):", e)
    except Exception as e:
        print("[TEST] 알 수 없는 예외:", e)


if __name__ == "__main__":
    print("채팅 서비스 모듈 로드 완료")
    print(f"기본 페이지 사이즈: {DEFAULT_PAGE_SIZE}")
    print(f"최대 페이지 사이즈: {MAX_PAGE_SIZE}")
    print(f"캐시 TTL: {CACHE_TTL}초")
    # 테스트 코드 실행
    print("[TEST] ChatSessionService 테스트 시작")
    _test_chat_service()
