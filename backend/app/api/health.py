#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
헬스체크 API 엔드포인트 모듈

시스템의 상태를 확인하는 헬스체크 엔드포인트들을 제공합니다.
로드 밸런서, 모니터링 시스템, 운영팀에서 서비스 상태를 확인하는 데 사용됩니다.

주요 기능:
    - 기본 API 상태 확인
    - 데이터베이스 연결 상태 확인
    - Redis 연결 상태 확인
    - 의존성 서비스 상태 확인
    - 시스템 리소스 모니터링

모니터링 지표:
    - 응답 시간 측정
    - 연결 상태 검증
    - 메모리 사용량 확인
    - 디스크 공간 확인
    - 네트워크 상태 확인

사용 용도:
    - Kubernetes Liveness/Readiness Probe
    - 로드 밸런서 헬스체크
    - 모니터링 대시보드
    - 자동 장애 감지
    - SLA 모니터링

응답 형식:
    {
        "status": "healthy" | "unhealthy" | "degraded",
        "timestamp": "2024-08-16T10:30:00Z",
        "version": "1.0.0",
        "uptime": 3600,
        "checks": {
            "database": { "status": "healthy", "latency": 5 },
            "redis": { "status": "healthy", "latency": 2 }
        }
    }
"""

import logging
import sys
import time
from datetime import datetime
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.redis import get_redis
from app.core.redis import health_check as redis_health_check

# 로거 설정
logger = logging.getLogger(__name__)

# 라우터 생성
router = APIRouter()

# 서비스 시작 시간 (업타임 계산용)
SERVICE_START_TIME = time.time()


@router.get("/", summary="기본 헬스체크", tags=["❤️ 헬스체크"])
async def health_check() -> Dict[str, Any]:
    """
    기본 API 헬스체크 엔드포인트

    API 서버의 기본적인 동작 상태를 확인합니다.
    가장 빠르고 간단한 헬스체크로, 로드 밸런서에서 주로 사용됩니다.

    Returns:
        dict: 기본 상태 정보
            - status: 서비스 상태 ("healthy", "unhealthy")
            - timestamp: 응답 생성 시간
            - version: API 버전
            - uptime: 서비스 가동 시간 (초)
            - environment: 실행 환경 (dev, prod)

    응답 예시:
        {
            "status": "healthy",
            "message": "AI 채팅 서비스가 정상 동작 중입니다",
            "timestamp": "2024-08-16T10:30:00Z",
            "version": "1.0.0",
            "uptime": 3600,
            "environment": "development"
        }

    사용 용도:
        - Kubernetes Liveness Probe
        - 로드 밸런서 헬스체크
        - 간단한 상태 확인
    """
    logger.debug("🏥 기본 헬스체크 요청")

    try:
        current_time = datetime.utcnow()
        uptime = int(time.time() - SERVICE_START_TIME)

        response_data = {
            "status": "healthy",
            "message": "AI 채팅 서비스가 정상 동작 중입니다",
            "timestamp": current_time.isoformat() + "Z",
            "version": "1.0.0",
            "uptime": uptime,
            "environment": "development" if settings.DEBUG else "production",
            "server_info": {
                "python_version": f"{sys.version_info.major}.{sys.version_info.minor}",
                "cpu_count": "unknown",  # psutil 없이는 확인 불가
                "memory_total": "unknown",  # psutil 없이는 확인 불가
            },
        }

        logger.info("✅ 기본 헬스체크 성공 - 업타임: %s초", uptime)
        return response_data

    except Exception as e:
        logger.error("❌ 기본 헬스체크 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="서비스가 일시적으로 사용할 수 없습니다",
        )


@router.get("/detailed", summary="상세 헬스체크", tags=["❤️ 헬스체크"])
async def detailed_health_check(
    db: Session = Depends(get_db), redis=Depends(get_redis)
) -> Dict[str, Any]:
    """
    상세 시스템 헬스체크 엔드포인트

    모든 의존성 서비스와 시스템 리소스의 상태를 종합적으로 확인합니다.
    Kubernetes Readiness Probe나 상세한 모니터링에 사용됩니다.

    Args:
        db: 데이터베이스 세션
        redis: Redis 클라이언트

    Returns:
        dict: 상세 상태 정보
            - status: 전체 상태
            - timestamp: 응답 시간
            - checks: 각 컴포넌트별 상태
            - system: 시스템 리소스 정보
            - performance: 성능 지표

    상태 분류:
        - healthy: 모든 시스템 정상
        - degraded: 일부 비중요 시스템 이상
        - unhealthy: 중요 시스템 장애
    """
    logger.info("🔍 상세 헬스체크 시작")

    start_time = time.time()
    checks = {}
    overall_status = "healthy"

    try:
        # 1. 데이터베이스 상태 확인
        logger.debug("🗄️ 데이터베이스 상태 확인 중...")
        db_start = time.time()
        try:
            # 간단한 쿼리로 연결 상태 확인
            db.execute(text("SELECT 1 as test")).fetchone()
            db_latency = round((time.time() - db_start) * 1000, 2)  # ms

            checks["database"] = {
                "status": "healthy",
                "latency_ms": db_latency,
                "message": "데이터베이스 연결 정상",
            }
            logger.debug("✅ 데이터베이스 정상 - 지연시간: %sms", db_latency)

        except Exception as db_error:
            logger.error("❌ 데이터베이스 오류: %s", db_error)
            checks["database"] = {
                "status": "unhealthy",
                "error": str(db_error),
                "message": "데이터베이스 연결 실패",
            }
            overall_status = "unhealthy"

        # 2. Redis 상태 확인
        logger.debug("🔴 Redis 상태 확인 중...")
        if redis:
            redis_health = await redis_health_check()
            checks["redis"] = redis_health

            if redis_health["status"] != "healthy":
                if overall_status == "healthy":
                    overall_status = "degraded"  # Redis는 비중요 서비스

        else:
            logger.warning("⚠️ Redis 클라이언트 없음")
            checks["redis"] = {
                "status": "unhealthy",
                "error": "Redis 클라이언트가 초기화되지 않음",
                "message": "Redis 연결 없음",
            }
            if overall_status == "healthy":
                overall_status = "degraded"

        # 3. 시스템 리소스 확인 (기본 정보만)
        logger.debug("💾 기본 시스템 정보 확인 중...")
        try:
            checks["system_resources"] = {
                "status": "unavailable",
                "message": "고급 시스템 리소스 모니터링은 psutil 패키지 설치 후 사용 가능합니다",
                "python_version": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
            }

        except Exception as sys_error:
            logger.error("❌ 시스템 리소스 확인 실패: %s", sys_error)
            checks["system_resources"] = {
                "status": "unhealthy",
                "error": str(sys_error),
            }

        # 4. 응답 시간 측정
        total_latency = round((time.time() - start_time) * 1000, 2)

        # 5. 최종 응답 생성
        response_data = {
            "status": overall_status,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "version": "1.0.0",
            "uptime": int(time.time() - SERVICE_START_TIME),
            "environment": "development" if settings.DEBUG else "production",
            "total_check_time_ms": total_latency,
            "checks": checks,
            "summary": {
                "total_checks": len(checks),
                "healthy_checks": len(
                    [c for c in checks.values() if c["status"] == "healthy"]
                ),
                "degraded_checks": len(
                    [c for c in checks.values() if c["status"] == "degraded"]
                ),
                "unhealthy_checks": len(
                    [c for c in checks.values() if c["status"] == "unhealthy"]
                ),
            },
        }

        # 상태에 따른 로깅
        if overall_status == "healthy":
            logger.info(
                "✅ 상세 헬스체크 완료 - 모든 시스템 정상 (%sms)", total_latency
            )
        elif overall_status == "degraded":
            logger.warning(
                f"⚠️ 상세 헬스체크 완료 - 일부 시스템 성능 저하 ({total_latency}ms)"
            )
        else:
            logger.error(
                f"❌ 상세 헬스체크 완료 - 시스템 장애 감지 ({total_latency}ms)"
            )

        return response_data

    except Exception as e:
        logger.error("💥 상세 헬스체크 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="상세 헬스체크를 수행할 수 없습니다",
        )


@router.get("/db", summary="데이터베이스 헬스체크", tags=["❤️ 헬스체크"])
async def database_health(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    데이터베이스 연결 상태 확인

    데이터베이스 연결과 기본적인 쿼리 수행 능력을 확인합니다.

    Args:
        db: 데이터베이스 세션

    Returns:
        dict: 데이터베이스 상태 정보

    Raises:
        HTTPException: 데이터베이스 연결 실패 시
    """
    logger.debug("🗄️ 데이터베이스 헬스체크 요청")

    try:
        start_time = time.time()

        # 기본 연결 테스트
        db.execute(text("SELECT 1 as connection_test")).fetchone()

        # 테이블 존재 확인 (선택적)
        tables_result = db.execute(
            text(
                "SELECT name FROM sqlite_master WHERE type='table'"
                if "sqlite" in settings.DATABASE_URL
                else "SELECT table_name FROM information_schema.tables WHERE table_schema='public'"
            )
        ).fetchall()

        latency = round((time.time() - start_time) * 1000, 2)

        response_data = {
            "status": "healthy",
            "message": "데이터베이스가 정상적으로 연결되어 있습니다",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "latency_ms": latency,
            "database_type": (
                "SQLite" if "sqlite" in settings.DATABASE_URL else "PostgreSQL"
            ),
            "table_count": len(tables_result) if tables_result else 0,
            "connection_test": "통과",
        }

        logger.info("✅ 데이터베이스 헬스체크 성공 - 지연시간: %sms", latency)
        return response_data

    except Exception as e:
        logger.error("❌ 데이터베이스 헬스체크 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"데이터베이스 연결에 문제가 있습니다: {str(e)}",
        )


@router.get("/redis", summary="Redis 헬스체크", tags=["❤️ 헬스체크"])
async def redis_health(redis=Depends(get_redis)) -> Dict[str, Any]:
    """
    Redis 연결 상태 확인

    Redis 서버의 연결 상태와 기본적인 명령 수행 능력을 확인합니다.

    Args:
        redis: Redis 클라이언트

    Returns:
        dict: Redis 상태 정보

    Raises:
        HTTPException: Redis 연결 실패 시
    """
    logger.debug("🔴 Redis 헬스체크 요청")

    try:
        if not redis:
            logger.error("❌ Redis 클라이언트가 초기화되지 않음")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Redis 클라이언트가 초기화되지 않았습니다",
            )

        # Redis 상태 확인 (redis.py의 health_check 함수 사용)
        health_result = await redis_health_check()

        if health_result["status"] == "healthy":
            logger.info(
                f"✅ Redis 헬스체크 성공 - 지연시간: {health_result.get('latency_ms', 0)}ms"
            )
            return {
                **health_result,
                "message": "Redis가 정상적으로 연결되어 있습니다",
                "timestamp": datetime.utcnow().isoformat() + "Z",
            }
        else:
            logger.error(
                f"❌ Redis 상태 불량: {health_result.get('error', 'Unknown error')}"
            )
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Redis 상태가 불량합니다: {health_result.get('error', 'Unknown error')}",
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error("💥 Redis 헬스체크 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Redis 헬스체크 중 오류가 발생했습니다: {str(e)}",
        )
