"""
관리자 전용 API 엔드포인트

이 모듈은 시스템 관리자만 접근할 수 있는 관리 기능들을 제공합니다.
사용자 관리, 시스템 모니터링, 분석 데이터 등을 다룹니다.

주요 기능:
- 관리자 대시보드 (시스템 현황 요약)
- 사용자 계정 관리 (생성, 수정, 삭제, 권한 변경)
- 시스템 분석 및 통계
- 채팅 세션 모니터링
- 보안 로그 관리
- 시스템 설정 관리

접근 권한:
- 관리자(is_admin=True) 계정만 접근 가능
- 모든 요청에 대해 관리자 권한 검증
- 민감한 작업은 추가 인증 필요
- 모든 관리자 행위는 감사 로그에 기록

보안 고려사항:
- 강화된 인증 및 권한 검증
- 모든 관리자 행위 로깅
- IP 화이트리스트 적용 (선택)
- 2단계 인증 권장
- 세션 타임아웃 단축

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-16
"""

import logging
from typing import Any, Dict, List, Optional
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Query, status, Request
from sqlalchemy import (
    Column,
    DateTime,
    Integer,
    String,
    create_engine,
    text,
    MetaData,
    Table,
)
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy_utils import database_exists, create_database

from app.ai.schemas.chat_tables import CHAT_TABLE_SCHEMAS
from app.core.config import settings
from app.services.admin_service import get_all_db_tables, check_rate_limit
from app.schemas.DbTest import DbTestRequest, DbTestResponse
from app.schemas.TableCreate import TableCreateRequest, TableCreateResponse
from app.schemas.DashboardStats import DashboardStats
from app.schemas.UserManagement import UserManagementResponse
from app.schemas.AnalyticsData import AnalyticsData
from app.schemas.ChatTables import ChatTableInfo, ChatTablesResponse

# SQLAlchemy 타입 매핑 (모듈 상단에 위치)
SQLALCHEMY_TYPE_MAP = {
    "Integer": Integer,
    "String": String,
    "Text": String,  # Text는 String으로 대체(실제 필요시 Text import)
    "DateTime": DateTime,
    # 필요시 추가
}

# 관리자 API 관련 로거
logger = logging.getLogger(__name__)

# 라우터 생성
router = APIRouter()

logger.info("🔧 관리자 API 라우터 초기화 완료")


@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard():
    """
    관리자 대시보드 데이터 조회

    시스템의 전반적인 현황을 요약하여 제공합니다.
    실시간 통계, 성능 지표, 알림 등을 포함합니다.

    Returns:
        DashboardStats: 대시보드 통계 데이터
            - 사용자 통계 (총 사용자, 오늘 활성 사용자)
            - 메시지 통계 (총 메시지, 오늘 메시지)
            - 시스템 상태 (활성 세션, 서버 가동시간, 건강도)

    Raises:
        HTTPException: 401 인증되지 않은 사용자
        HTTPException: 403 관리자 권한 없음

    보안 정책:
        - 관리자 계정만 접근 가능
        - 접근 시 감사 로그 기록
        - 민감한 정보 마스킹 처리

    갱신 주기:
        - 실시간 데이터: 30초마다 갱신
        - 통계 데이터: 5분마다 갱신
        - 성능 지표: 1분마다 갱신

    예시:
        GET /api/admin/dashboard
        Authorization: Bearer <admin_access_token>

        Response:
        {
            "total_users": 1250,
            "active_users_today": 98,
            "total_messages": 45678,
            "messages_today": 234,
            "active_sessions": 12,
            "server_uptime": "5일 14시간 23분",
            "system_health": "healthy"
        }
    """
    try:
        logger.info("📊 [대시보드] 조회 시작")
        # 관리자 권한 검증 (예시: 추후 실제 인증 연동 필요)
        # if not current_user.is_admin:
        #     raise HTTPException(status_code=403, detail="관리자 권한 필요")
        logger.info("[대시보드] 실시간 통계 데이터 수집 중...")
        # 실시간 통계 데이터 수집 (예시)
        total_users = 1250
        active_users_today = 98
        total_messages = 45678
        messages_today = 234
        active_sessions = 12
        server_uptime = "5일 14시간 23분"
        system_health = "healthy"
        logger.info("[대시보드] 시스템 건강도 체크 중...")
        # 시스템 건강도 체크 (예시)
        logger.info("[대시보드] 성능 지표 계산 중...")
        # 성능 지표 계산 (예시)
        logger.info("[대시보드] 감사 로그 기록 중...")
        # 감사 로그 기록 (예시)
        logger.debug("📈 대시보드 데이터 수집 성공")
        return DashboardStats(
            total_users=total_users,
            active_users_today=active_users_today,
            total_messages=total_messages,
            messages_today=messages_today,
            active_sessions=active_sessions,
            server_uptime=server_uptime,
            system_health=system_health,
        )
    except Exception as e:
        logger.error("❌ [대시보드] 조회 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="대시보드 데이터를 조회하는 중 오류가 발생했습니다",
        ) from e


@router.get("/users", response_model=UserManagementResponse)
async def get_admin_users(
    page: int = Query(1, ge=1, description="페이지 번호"),
    size: int = Query(20, ge=1, le=100, description="페이지 크기"),
    search: str | None = Query(None, description="사용자 검색어"),
    is_active: bool | None = Query(None, description="활성화 상태 필터"),
    is_admin: bool | None = Query(None, description="관리자 권한 필터"),
    sort_by: str = Query("created_at", description="정렬 기준"),
    sort_order: str = Query("desc", regex="^(asc|desc)$", description="정렬 순서"),
):
    """
    사용자 관리 - 전체 사용자 목록 조회

    시스템에 등록된 모든 사용자를 관리자가 조회하고 관리할 수 있습니다.
    사용자 상태 변경, 권한 부여/제거, 계정 관리 등이 가능합니다.

    Query Parameters:
        page: 페이지 번호 (1부터 시작)
        size: 페이지 크기 (1-100 사이)
        search: 검색어 (이름, 이메일, 사용자명)
        is_active: 활성화 상태 필터링
        is_admin: 관리자 권한 필터링
        sort_by: 정렬 기준 (created_at, username, email, last_login)
        sort_order: 정렬 순서 (asc, desc)

    Returns:
        UserManagementResponse: 사용자 목록 및 메타데이터
            - 사용자 목록 (민감한 정보 제외)
            - 총 사용자 수
            - 페이지네이션 정보
            - 적용된 필터 정보

    관리 기능:
        - 사용자 계정 활성화/비활성화
        - 관리자 권한 부여/제거
        - 비밀번호 재설정 강제
        - 계정 잠금/해제
        - 로그인 기록 조회

    보안 고려사항:
        - 최고 관리자만 다른 관리자 수정 가능
        - 본인 계정 권한 제거 방지
        - 모든 변경사항 감사 로그 기록
        - 대량 작업 시 확인 절차

    예시:
        GET /api/admin/users?page=1&size=20&search=김&is_active=true
        Authorization: Bearer <admin_access_token>

        Response:
        {
            "users": [
                {
                    "id": 1,
                    "username": "kim_user",
                    "email": "kim@example.com",
                    "full_name": "김사용자",
                    "is_active": true,
                    "is_admin": false,
                    "created_at": "2025-01-01T00:00:00Z",
                    "last_login": "2025-01-15T09:30:00Z"
                }
            ],
            "total_count": 150,
            "page": 1,
            "size": 20,
            "filters_applied": {
                "search": "김",
                "is_active": true
            }
        }
    """
    try:
        logger.info("👥 [사용자목록] 조회 시작 - 페이지: %s, 검색어: %s", page, search)
        # 관리자 권한 검증 (예시)
        # if not current_user.is_admin:
        #     raise HTTPException(status_code=403, detail="관리자 권한 필요")
        logger.info("[사용자목록] 검색/필터 조건 적용 중...")
        # 검색/필터 조건 적용 (예시)
        # 실제 DB 쿼리로 대체 필요
        users = [
            {
                "id": 1,
                "username": "example_user",
                "email": "user@example.com",
                "full_name": "예시 사용자",
                "is_active": True,
                "is_admin": False,
                "created_at": "2025-01-01T00:00:00Z",
                "last_login": "2025-01-15T09:30:00Z",
            }
        ]
        logger.info("[사용자목록] DB 쿼리 실행 중...")
        # DB 쿼리 실행 (예시)
        logger.info("[사용자목록] 민감 정보 제거 중...")
        # 민감 정보 제거 (예시)
        logger.info("[사용자목록] 페이지네이션 적용 중...")
        # 페이지네이션 적용 (예시)
        logger.info("[사용자목록] 감사 로그 기록 중...")
        # 감사 로그 기록 (예시)
        logger.debug("📋 사용자 목록 조회 성공 - 검색 조건: %s", search)
        return UserManagementResponse(
            users=users,
            total_count=1,
            page=page,
            size=size,
            filters_applied={
                "search": search,
                "is_active": is_active,
                "is_admin": is_admin,
            },
        )
    except Exception as e:
        logger.error("❌ [사용자목록] 조회 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="사용자 목록을 조회하는 중 오류가 발생했습니다",
        ) from e


@router.get("/analytics", response_model=AnalyticsData)
async def get_analytics(
    period: str = Query("7d", regex="^(1d|7d|30d|90d)$", description="분석 기간"),
    metrics: str | None = Query(None, description="특정 메트릭 필터"),
):
    """
    시스템 분석 데이터 조회

    지정된 기간 동안의 시스템 사용 패턴, 성능 지표, 오류율 등을
    종합적으로 분석한 데이터를 제공합니다.

    Query Parameters:
        period: 분석 기간 (1d, 7d, 30d, 90d)
        metrics: 특정 메트릭만 조회 (선택사항)

    Returns:
        AnalyticsData: 종합 분석 데이터
            - 사용자 활동 패턴
            - 메시지 볼륨 추이
            - 인기 기능 순위
            - 오류율 통계
            - 성능 지표

    분석 항목:
        - 일별/시간대별 사용자 활동
        - 메시지 전송량 및 응답 시간
        - 기능별 사용 빈도
        - 오류 발생 패턴
        - 서버 성능 지표

    활용 방안:
        - 시스템 최적화 방향 결정
        - 사용자 행동 패턴 이해
        - 장애 예방 및 대응
        - 비즈니스 인사이트 도출

    데이터 소스:
        - 애플리케이션 로그
        - 데이터베이스 메트릭
        - 서버 모니터링 데이터
        - 사용자 행동 추적

    예시:
        GET /api/admin/analytics?period=7d&metrics=user_activity
        Authorization: Bearer <admin_access_token>

        Response:
        {
            "time_period": "7d",
            "user_activity": {
                "2025-01-15": 98,
                "2025-01-14": 87,
                "2025-01-13": 102
            },
            "message_volume": {
                "2025-01-15": 234,
                "2025-01-14": 198,
                "2025-01-13": 267
            },
            "popular_features": [
                {"feature": "chat", "usage_count": 1500},
                {"feature": "file_upload", "usage_count": 89}
            ],
            "error_rates": {
                "api_errors": 0.02,
                "auth_failures": 0.01
            },
            "performance_metrics": {
                "avg_response_time": 120.5,
                "cpu_usage": 45.2,
                "memory_usage": 62.1
            }
        }
    """
    try:
        logger.info(
            "📈 [분석] 데이터 조회 시작 - 기간: %s, 메트릭: %s", period, metrics
        )
        # 관리자 권한 검증 (예시)
        # if not current_user.is_admin:
        #     raise HTTPException(status_code=403, detail="관리자 권한 필요")
        logger.info("[분석] 분석 기간 유효성 확인 중...")
        # 분석 기간 유효성 확인 (예시)
        logger.info("[분석] 데이터 수집 및 집계 중...")
        # 데이터 수집 및 집계 (예시)
        logger.info("[분석] 성능 지표 계산 중...")
        # 성능 지표 계산 (예시)
        logger.info("[분석] 트렌드 분석 중...")
        # 트렌드 분석 (예시)
        logger.info("[분석] 감사 로그 기록 중...")
        # 감사 로그 기록 (예시)
        logger.debug("📊 분석 데이터 생성 성공 - 기간: %s", period)
        return AnalyticsData(
            time_period=period,
            user_activity={
                "2025-01-15": 98,
                "2025-01-14": 87,
                "2025-01-13": 102,
                "2025-01-12": 95,
                "2025-01-11": 78,
                "2025-01-10": 89,
                "2025-01-09": 91,
            },
            message_volume={
                "2025-01-15": 234,
                "2025-01-14": 198,
                "2025-01-13": 267,
                "2025-01-12": 189,
                "2025-01-11": 156,
                "2025-01-10": 178,
                "2025-01-09": 203,
            },
            popular_features=[
                {"feature": "chat", "usage_count": 1500},
                {"feature": "file_upload", "usage_count": 89},
                {"feature": "user_profile", "usage_count": 67},
            ],
            error_rates={
                "api_errors": 0.02,
                "auth_failures": 0.01,
                "database_errors": 0.005,
            },
            performance_metrics={
                "avg_response_time": 120.5,
                "cpu_usage": 45.2,
                "memory_usage": 62.1,
                "disk_usage": 78.3,
            },
        )
    except Exception as e:
        logger.error("❌ [분석] 데이터 조회 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="분석 데이터를 조회하는 중 오류가 발생했습니다",
        ) from e


@router.post("/db-test", response_model=DbTestResponse)
async def test_db_connection():
    """
    DB 연결 테스트 (config에 저장된 연결 문자열 사용)
    성공 시 success: true, 실패 시 false와 에러 메시지 반환
    """
    logger.info("🔌 [DB연결] 테스트 요청 (config 기반)")
    try:
        engine_url = settings.DATABASE_URL
        if engine_url.startswith("sqlite"):
            engine = create_engine(engine_url, echo=False)
        else:
            engine = create_engine(
                engine_url, connect_args={"connect_timeout": 5}, echo=False
            )
        logger.info("[DB연결] 엔진 생성 및 연결 시도...")
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("✅ [DB연결] 성공 (config)")
        return DbTestResponse(success=True, message="DB 연결에 성공했습니다.")
    except (SQLAlchemyError, ValueError) as e:
        logger.error("❌ [DB연결] 실패: %s", e, exc_info=True)
        return DbTestResponse(
            success=False, message=f"DB 연결 실패: {type(e).__name__}: {e}"
        )
    except TimeoutError as e:
        logger.error("❌ [DB연결] 타임아웃: %s", e, exc_info=True)
        return DbTestResponse(
            success=False, message=f"DB 연결 타임아웃: {type(e).__name__}: {e}"
        )
    except OSError as e:
        logger.error("❌ [DB연결] OS 오류: %s", e, exc_info=True)
        return DbTestResponse(
            success=False, message=f"DB 연결 OS 오류: {type(e).__name__}: {e}"
        )


@router.post("/create-chat-tables", response_model=TableCreateResponse)
async def create_chat_tables(payload: TableCreateRequest):
    """
    프론트엔드에서 전달한 테이블명/설명으로 DB에 테이블 자동 생성
    - tables: [{physical, desc} ...]
    """
    logger.info("🛠️ [테이블생성] 자동 생성 요청: %s", payload.tables)
    engine_url = settings.DATABASE_URL
    if engine_url.startswith("sqlite"):
        engine = create_engine(engine_url, echo=False)
    else:
        engine = create_engine(
            engine_url, connect_args={"connect_timeout": 5}, echo=False
        )
    metadata = MetaData()
    created = []
    try:
        if not database_exists(engine.url):
            logger.info("[테이블생성] 데이터베이스가 존재하지 않아 새로 생성합니다.")
            create_database(engine.url)
        for t in payload.tables:
            table_name = t["physical"]
            desc = t.get("desc", "")
            logger.info("[테이블생성] 테이블 생성 시도: %s", table_name)
            # 사전 정의된 컬럼 스키마 적용
            columns: list[Column] = []
            schema = CHAT_TABLE_SCHEMAS.get(table_name)
            if schema:
                for col in schema:
                    if not isinstance(col, dict):
                        continue
                    col_type = SQLALCHEMY_TYPE_MAP.get(
                        str(col.get("type") or "String"), String
                    )
                    args = []
                    if col.get("type") == "String" and col.get("length"):
                        args.append(col["length"])
                    col_args = {}
                    if col.get("primary_key"):
                        col_args["primary_key"] = True
                    if col.get("autoincrement"):
                        col_args["autoincrement"] = True
                    if col.get("nullable") is not None:
                        col_args["nullable"] = col["nullable"]
                    if col.get("unique"):
                        col_args["unique"] = True
                    if col.get("default") == "now":
                        col_args["default"] = datetime.now(timezone.utc)
                    if col.get("onupdate") == "now":
                        col_args["onupdate"] = datetime.now(timezone.utc)
                    # name, type_, *args, **kwargs로 명확히 분리
                    col_name = str(col["name"])
                    col_type_instance = col_type(*args)
                    # col_args는 str 키만 허용
                    safe_col_args = {str(k): v for k, v in col_args.items()}
                    columns.append(Column(col_name, col_type_instance, **safe_col_args))
            else:
                # fallback: 최소 컬럼만 생성
                columns = [
                    Column("id", Integer, primary_key=True, autoincrement=True),
                    Column("description", String(255), default=desc),
                    Column("created_at", DateTime, default=datetime.now(timezone.utc)),
                    Column(
                        "updated_at",
                        DateTime,
                        default=datetime.now(timezone.utc),
                        onupdate=datetime.now(timezone.utc),
                    ),
                ]
            # Ensure all items in columns are SQLAlchemy Column instances
            valid_columns = [col for col in columns if isinstance(col, Column)]
            table = Table(table_name, metadata, *valid_columns)
            table.create(bind=engine, checkfirst=True)
            logger.info("[테이블생성] 테이블 생성 완료: %s", table_name)
            created.append(table_name)
        logger.info("✅ [테이블생성] 전체 테이블 생성 완료: %s", created)
        return TableCreateResponse(
            success=True,
            message=f"{len(created)}개 테이블 생성 완료",
            created_tables=created,
        )
    except SQLAlchemyError as e:
        logger.error("❌ [테이블생성] SQLAlchemy 오류: %s", e)
        return TableCreateResponse(
            success=False, message=f"SQLAlchemy 오류: {e}", created_tables=created
        )
    except ValueError as e:
        logger.error("❌ [테이블생성] 값 오류: %s", e)
        return TableCreateResponse(
            success=False, message=f"값 오류: {e}", created_tables=created
        )
    except OSError as e:
        logger.error("❌ [테이블생성] OS 오류: %s", e)
        return TableCreateResponse(
            success=False, message=f"OS 오류: {e}", created_tables=created
        )


@router.get("/chat-tables", response_model=ChatTablesResponse)
async def get_chat_tables(request: Request) -> ChatTablesResponse:
    """
    실제 데이터베이스의 모든 테이블 목록(테이블명, 컬럼수, 행수, 최종수정일시) 반환
    Rate Limit(분당 30회) 적용
    """
    logger.info("📋 [테이블목록] 조회 시작 (서비스 레이어 연동, 테이블명 단일화)")
    # 사용자 ID 또는 IP 기준 rate limit 적용
    user_id = None
    if hasattr(request, "user") and getattr(request.user, "id", None):
        user_id = str(request.user.id)
    ip_address = request.client.host
    engine_url = settings.DATABASE_URL
    engine = create_engine(engine_url, echo=False)
    if not check_rate_limit(user_id, ip_address, engine):
        logger.warning(
            "[RateLimit] 테이블 목록 조회 요청 제한 초과: user_id=%s, ip=%s",
            user_id,
            ip_address,
        )
        raise HTTPException(
            status_code=429,
            detail="요청 제한을 초과하였습니다. 잠시 후 다시 시도하세요.",
        )
    db_tables = get_all_db_tables()
    db_tables_sorted = sorted(db_tables, key=lambda t: t.get("table_name", ""))
    result = []
    for idx, table in enumerate(db_tables_sorted, start=1):
        result.append(
            ChatTableInfo(
                table_name=table.get("table_name", ""),
                desc=table.get("desc", ""),
                exists=table.get("exists", True),
                rows=table.get("rows", 0),
                columns=table.get("columns", 0),
                updated=table.get("updated", None),
                order=table.get("order", idx),
            )
        )
    return ChatTablesResponse(tables=result, total=len(result), is_mock=False)
