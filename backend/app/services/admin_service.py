"""
관리자 서비스 모듈

이 모듈은 관리자 전용 데이터베이스 관련 서비스 함수를 제공합니다.

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

import logging
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from app.core.config import settings
from sqlalchemy import select, update
from datetime import datetime, timezone, timedelta

logger = logging.getLogger(__name__)

RATE_LIMIT_TYPE = "requests"
RATE_LIMIT_WINDOW = "minute"
RATE_LIMIT_MAX = 30  # 분당 30회로 예시


def get_all_db_tables() -> list[dict]:
    """
    실제 데이터베이스의 모든 테이블 목록을 조회합니다.

    Returns:
        list[dict]: 테이블명, 설명, 컬럼수, 행수, 최종수정일 컬럼 정보를 포함한 리스트.
    """
    logger.info("[관리자서비스] 전체 테이블 목록 조회 시작")
    engine_url = settings.DATABASE_URL
    if engine_url.startswith("sqlite"):
        engine = create_engine(engine_url, echo=False)
        table_query = text(
            """
            SELECT 
                name 
            FROM 
                sqlite_master 
            WHERE 
                type = 'table' 
                AND name NOT LIKE 'sqlite_%'
            """
        )
    elif engine_url.startswith("postgresql"):
        engine = create_engine(
            engine_url, connect_args={"connect_timeout": 5}, echo=False
        )
        table_query = text(
            """
            SELECT 
                tablename AS name
            FROM 
                pg_tables
            WHERE 
                schemaname = 'public'
            """
        )
    elif engine_url.startswith("mysql"):
        engine = create_engine(
            engine_url, connect_args={"connect_timeout": 5}, echo=False
        )
        table_query = text("SHOW TABLES")
    else:
        engine = create_engine(
            engine_url, connect_args={"connect_timeout": 5}, echo=False
        )
        logger.error("[관리자서비스] 지원하지 않는 데이터베이스입니다: %s", engine_url)
        return []

    result = []
    try:
        with engine.connect() as conn:
            table_names = []
            if engine_url.startswith("mysql"):
                rows = conn.execute(table_query).fetchall()
                table_names = [row[0] for row in rows]
            else:
                rows = conn.execute(table_query).fetchall()
                table_names = [row[0] for row in rows]

            for table_name in table_names:
                logger.info("[관리자서비스] 테이블 정보 조회: %s", table_name)
                rows_count = 0
                updated = None
                columns_count = 0
                desc = ""
                col_names = []
                try:
                    # 컬럼 정보 추출 (컬럼명, 컬럼수, 주석)
                    if engine_url.startswith("postgresql"):
                        col_query = text(
                            """
                            SELECT 
                                column_name, col_description(format('%s.%s', table_schema, table_name)::regclass::oid, ordinal_position) AS column_comment
                            FROM 
                                information_schema.columns 
                            WHERE 
                                table_name = :table_name
                            """
                        )
                        col_rows = conn.execute(
                            col_query, {"table_name": table_name}
                        ).fetchall()
                        col_names = [r[0] for r in col_rows]
                        columns_count = len(col_names)
                        # 테이블 주석 추출
                        table_comment_query = text(
                            """
                            SELECT obj_description(format('%s.%s', 'public', :table_name)::regclass::oid) AS table_comment
                            """
                        )
                        comment_row = conn.execute(
                            table_comment_query, {"table_name": table_name}
                        ).fetchone()
                        if comment_row and comment_row[0]:
                            desc = comment_row[0]
                    elif engine_url.startswith("sqlite"):
                        col_rows = conn.execute(
                            text(f"PRAGMA table_info({table_name})")
                        ).fetchall()
                        col_names = [r[1] for r in col_rows]
                        columns_count = len(col_names)
                        desc = ""
                    elif engine_url.startswith("mysql"):
                        col_rows = conn.execute(
                            text(f"SHOW FULL COLUMNS FROM {table_name}")
                        ).fetchall()
                        col_names = [r[0] for r in col_rows]
                        columns_count = len(col_names)
                        table_comment_query = text(
                            f"SHOW TABLE STATUS WHERE Name = '{table_name}'"
                        )
                        comment_row = conn.execute(table_comment_query).fetchone()
                        if comment_row is not None:
                            if hasattr(comment_row, "Comment"):
                                desc = getattr(comment_row, "Comment", "")
                            elif (
                                isinstance(comment_row, (list, tuple))
                                and len(comment_row) > 17
                            ):
                                desc = comment_row[17]

                    # 행수
                    rows_count = (
                        conn.execute(
                            text(f"SELECT COUNT(*) FROM {table_name}")
                        ).scalar()
                        or 0
                    )
                    # 최종수정일시
                    if "updated_at" in col_names:
                        updated = conn.execute(
                            text(f"SELECT MAX(updated_at) FROM {table_name}")
                        ).scalar()
                        if updated:
                            updated = str(updated)
                    elif "created_at" in col_names:
                        updated = conn.execute(
                            text(f"SELECT MAX(created_at) FROM {table_name}")
                        ).scalar()
                        if updated:
                            updated = str(updated)
                except (SQLAlchemyError, ValueError, OSError) as e:
                    logger.warning(
                        "[관리자서비스] 테이블 정보 조회 오류: %s - %s", table_name, e
                    )
                result.append(
                    {
                        "table_name": table_name,
                        "desc": desc or "",
                        "columns": columns_count,
                        "rows": rows_count,
                        "updated": updated or "-",
                    }
                )
        logger.info("[관리자서비스] 전체 테이블 목록 조회 완료: %s", len(result))
    except (SQLAlchemyError, ValueError, OSError) as e:
        logger.error("[관리자서비스] 전체 테이블 조회 실패: %s", e)
    return result


def get_table_detail(table_name: str) -> dict | None:
    """
    특정 테이블의 상세 정보(컬럼, 타입, 주석, 행수, 최종수정일 등) 조회.
    """
    logger.info("[관리자서비스] 테이블 상세 정보 조회: %s", table_name)
    engine_url = settings.DATABASE_URL
    engine = create_engine(engine_url, echo=False)
    detail = {}
    try:
        with engine.connect() as conn:
            # 컬럼 정보
            columns = []
            if engine_url.startswith("postgresql"):
                col_query = text(
                    """
                    SELECT 
                        column_name, data_type, col_description(format('%s.%s', table_schema, table_name)::regclass::oid, ordinal_position) AS column_comment
                    FROM 
                        information_schema.columns 
                    WHERE 
                        table_name = :table_name
                    """
                )
                col_rows = conn.execute(
                    col_query, {"table_name": table_name}
                ).fetchall()
                for r in col_rows:
                    columns.append(
                        {
                            "name": r[0],
                            "type": r[1],
                            "comment": r[2] if len(r) > 2 else "",
                        }
                    )
            elif engine_url.startswith("sqlite"):
                col_rows = conn.execute(
                    text(f"PRAGMA table_info({table_name})")
                ).fetchall()
                for r in col_rows:
                    columns.append({"name": r[1], "type": r[2], "comment": ""})
            elif engine_url.startswith("mysql"):
                col_rows = conn.execute(
                    text(f"SHOW FULL COLUMNS FROM {table_name}")
                ).fetchall()
                for r in col_rows:
                    columns.append(
                        {
                            "name": r[0],
                            "type": r[1],
                            "comment": r[8] if len(r) > 8 else "",
                        }
                    )
            # 행수
            rows_count = (
                conn.execute(text(f"SELECT COUNT(*) FROM {table_name}")).scalar() or 0
            )
            # 최종수정일시
            updated = None
            if any(col["name"] == "updated_at" for col in columns):
                updated = conn.execute(
                    text(f"SELECT MAX(updated_at) FROM {table_name}")
                ).scalar()
            elif any(col["name"] == "created_at" for col in columns):
                updated = conn.execute(
                    text(f"SELECT MAX(created_at) FROM {table_name}")
                ).scalar()
            detail = {
                "table_name": table_name,
                "columns": columns,
                "rows": rows_count,
                "updated": str(updated) if updated else "-",
            }
    except (SQLAlchemyError, ValueError, OSError) as e:
        logger.error("[관리자서비스] 테이블 상세 정보 조회 실패: %s", e)
        return None
    return detail


def search_users(
    keyword: str,
    is_active: bool | None = None,
    is_admin: bool | None = None,
    page: int = 1,
    size: int = 20,
) -> dict:
    """
    사용자 검색/필터/페이징 기능 (예시: 실제 DB 연동 필요)
    """
    # 실제 구현 시 ORM 또는 쿼리로 대체
    logger.info(
        "[관리자서비스] 사용자 검색/필터/페이징: %s, active=%s, admin=%s, page=%d, size=%d",
        keyword,
        is_active,
        is_admin,
        page,
        size,
    )
    # 예시 데이터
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
    total_count = 1
    return {
        "users": users,
        "total_count": total_count,
        "page": page,
        "size": size,
        "filters_applied": {
            "search": keyword,
            "is_active": is_active,
            "is_admin": is_admin,
        },
    }


def check_rate_limit(user_id: str | None, ip_address: str | None, engine) -> bool:
    """
    rate_limits 테이블을 활용한 분당 요청 제한 체크 함수.
    user_id 또는 ip_address 기준으로 분당 요청 횟수를 제한합니다.
    제한 초과 시 False 반환.
    """
    now = datetime.now(timezone.utc)
    window_start = now.replace(second=0, microsecond=0)
    window_close = window_start + timedelta(minutes=1)
    with engine.begin() as conn:
        # 기존 레코드 조회
        row = conn.execute(
            text(
                """
                SELECT id, current_requests, window_start, window_close FROM rate_limits
                WHERE (user_id = :user_id OR ip_address = :ip_address)
                  AND limit_type = :limit_type
                  AND time_window = :time_window
                  AND window_start = :window_start
                """
            ),
            {
                "user_id": user_id,
                "ip_address": ip_address,
                "limit_type": RATE_LIMIT_TYPE,
                "time_window": RATE_LIMIT_WINDOW,
                "window_start": window_start,
            },
        ).fetchone()
        if row:
            if row[1] >= RATE_LIMIT_MAX:
                return False
            # 요청 수 증가
            conn.execute(
                text(
                    """
                    UPDATE rate_limits SET current_requests = current_requests + 1, updated_at = :now
                    WHERE id = :id
                    """
                ),
                {"id": row[0], "now": now},
            )
        else:
            # 새 레코드 생성
            conn.execute(
                text(
                    """
                    INSERT INTO rate_limits (user_id, ip_address, limit_type, time_window, max_requests, current_requests, window_start, window_close, created_at)
                    VALUES (:user_id, :ip_address, :limit_type, :time_window, :max_requests, 1, :window_start, :window_close, :now)
                    """
                ),
                {
                    "user_id": user_id,
                    "ip_address": ip_address,
                    "limit_type": RATE_LIMIT_TYPE,
                    "time_window": RATE_LIMIT_WINDOW,
                    "max_requests": RATE_LIMIT_MAX,
                    "window_start": window_start,
                    "window_close": window_close,
                    "now": now,
                },
            )
    return True
