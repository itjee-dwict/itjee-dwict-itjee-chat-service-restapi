#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
데이터베이스 연결 및 세션 관리 모듈

이 모듈은 SQLAlchemy를 사용하여 PostgreSQL 데이터베이스 연결을 관리하고,
세션 생성 및 종료를 담당합니다.

주요 기능:
    - 데이터베이스 엔진 생성 및 설정
    - 세션 로컬 클래스 생성
    - 베이스 모델 클래스 제공
    - 의존성 주입을 위한 세션 생성기
    - 데이터베이스 초기화 함수

지원 데이터베이스:
    - PostgreSQL (프로덕션/개발 환경)

사용 예시:
    >>> from app.core.database import get_db, init_db
    >>> # FastAPI 의존성으로 사용
    >>> @app.get("/users")
    >>> async def get_users(db: Session = Depends(get_db)):
    >>>     return db.query(User).all()
"""

import logging
from typing import Generator

from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.ext.declarative import declarative_base

from app.core.config import settings

# 로거 설정
logger = logging.getLogger(__name__)

# 데이터베이스 엔진 생성 (PostgreSQL 전용)
logger.info("🗄️ 데이터베이스 엔진 생성: %s://...", settings.DATABASE_URL.split("://")[0])

engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DATABASE_ECHO,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
    pool_recycle=3600,
)

logger.info("✅ 데이터베이스 엔진 생성 완료")

# 세션 로컬 클래스
logger.debug("🔧 SQLAlchemy 세션 팩토리 생성")
SessionLocal = sessionmaker(
    autocommit=False,  # 자동 커밋 비활성화 (트랜잭션 제어)
    autoflush=False,  # 자동 플러시 비활성화
    bind=engine,  # 엔진 바인딩
)

# 베이스 클래스 - 모든 모델이 상속받을 기본 클래스
logger.debug("📋 베이스 모델 클래스 생성")
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    데이터베이스 세션 의존성 주입 함수

    FastAPI의 Depends와 함께 사용하여 각 요청마다
    새로운 데이터베이스 세션을 생성하고 요청 완료 후 세션을 정리합니다.

    Yields:
        Session: SQLAlchemy 데이터베이스 세션

    사용 예시:
        >>> @router.get("/users")
        >>> async def get_users(db: Session = Depends(get_db)):
        >>>     return db.query(User).all()

    주의사항:
        - 세션은 자동으로 커밋되지 않으므로 명시적으로 commit() 호출 필요
        - 예외 발생 시 자동으로 롤백됨
        - 함수 종료 시 세션이 자동으로 정리됨
    """
    logger.debug("🔌 새로운 데이터베이스 세션 생성")
    db = SessionLocal()
    try:
        yield db
        logger.debug("✅ 데이터베이스 세션 정상 반환")
    except Exception as e:
        logger.error("❌ 데이터베이스 세션 오류: %s", e)
        db.rollback()  # 오류 발생 시 롤백
        raise
    finally:
        logger.debug("🔒 데이터베이스 세션 종료")
        db.close()


async def init_db() -> None:
    """
    데이터베이스 초기화 함수

    개발 환경에서는 테이블을 자동으로 생성하고,
    프로덕션 환경에서는 Alembic 마이그레이션을 사용합니다.

    주요 동작:
        1. 개발 모드 확인
        2. 테이블 존재 여부 확인
        3. 필요한 경우 테이블 생성
        4. 인덱스 및 제약 조건 설정

    주의사항:
        - DEBUG=True일 때만 자동 테이블 생성
        - 프로덕션에서는 반드시 Alembic 사용
        - 기존 데이터가 있는 테이블은 수정하지 않음
    """
    logger.info("🚀 데이터베이스 초기화 시작")

    try:
        if settings.DEBUG:
            logger.info("🔧 개발 모드: 자동 테이블 생성 시작")

            # 모든 테이블 생성 (존재하지 않는 경우만)
            Base.metadata.create_all(bind=engine)

            logger.info("✅ 모든 테이블 생성 완료")

            # 테이블 목록 로깅
            inspector = inspect(engine)
            tables = inspector.get_table_names()
            logger.info("📊 생성된 테이블 목록: %s", ", ".join(tables))

        else:
            logger.info("🏭 프로덕션 모드: Alembic 마이그레이션 사용 권장")

    except Exception as e:
        logger.error("❌ 데이터베이스 초기화 실패: %s", e)
        raise

    logger.info("🎉 데이터베이스 초기화 완료")


async def close_db() -> None:
    """
    데이터베이스 연결 정리 함수

    애플리케이션 종료 시 데이터베이스 연결을 정리합니다.
    연결 풀의 모든 연결을 종료하고 리소스를 해제합니다.
    """
    logger.info("🔌 데이터베이스 연결 종료 시작")

    try:
        # 엔진 종료 (연결 풀 정리)
        engine.dispose()
        logger.info("✅ 데이터베이스 연결 풀 정리 완료")

    except Exception as e:
        logger.error("❌ 데이터베이스 연결 종료 중 오류: %s", e)

    logger.info("🔒 데이터베이스 연결 정리 완료")
