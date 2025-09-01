"""
Redis 연결 및 관리 모듈

이 모듈은 Redis 클라이언트를 초기화하고 관리하는 기능을 제공합니다.
세션 관리, 캐싱, 실시간 기능을 위한 Redis 연결을 담당합니다.

주요 기능:
    - 비동기 Redis 클라이언트 관리
    - 연결 풀 최적화
    - 자동 재연결 및 장애 복구
    - UTF-8 인코딩 및 응답 디코딩
    - 연결 상태 모니터링

사용 사례:
    - 사용자 세션 저장
    - API 응답 캐싱
    - 실시간 채팅 메시지 큐
    - 사용자 온라인 상태 관리
    - 임시 데이터 저장 (OTP, 토큰 등)

설정 최적화:
    - 연결 풀 크기 조정
    - 타임아웃 설정
    - 재시도 정책 구성
    - 메모리 사용량 모니터링

사용 예시:
    >>> redis = await get_redis()
    >>> await redis.set("user:123", "active", ex=3600)
    >>> status = await redis.get("user:123")
"""

import asyncio
import logging
import time

import redis.asyncio as redis

from app.core.config import settings

# 로거 설정
logger = logging.getLogger(__name__)

# Redis 클라이언트 인스턴스 (전역 변수)
redis_client: redis.Redis | None = None


async def init_redis() -> None:
    """
    Redis 클라이언트 초기화 함수

    Redis 서버에 연결하고 전역 클라이언트 인스턴스를 생성합니다.
    연결 풀을 설정하고 최적화된 파라미터를 적용합니다.

    연결 설정:
        - UTF-8 인코딩/디코딩 자동 처리
        - 연결 풀 크기 최적화
        - 자동 재연결 활성화
        - 타임아웃 설정

    Raises:
        redis.ConnectionError: Redis 서버 연결 실패
        redis.TimeoutError: 연결 타임아웃
        Exception: 기타 초기화 오류
    """
    global redis_client

    logger.info("🔴 Redis 클라이언트 초기화 시작")

    try:
        # Redis URL 파싱 및 로깅 (비밀번호 마스킹)
        masked_url = settings.REDIS_URL
        if "@" in masked_url:
            # redis://user:password@host:port 형태에서 비밀번호 마스킹
            parts = masked_url.split("@")
            if ":" in parts[0]:
                auth_part = parts[0].split(":")
                if len(auth_part) >= 3:  # redis://user:password 형태
                    masked_url = f"{auth_part[0]}:{auth_part[1]}:***@{parts[1]}"

        logger.info("🔗 Redis 서버 연결: %s", masked_url)

        # Redis 클라이언트 생성
        redis_client = redis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",  # UTF-8 인코딩
            decode_responses=True,  # 응답 자동 디코딩
            retry_on_timeout=True,  # 타임아웃 시 재시도
            socket_keepalive=True,  # TCP 킵얼라이브
            socket_keepalive_options={  # 킵얼라이브 옵션
                "TCP_KEEPIDLE": 1,
                "TCP_KEEPINTVL": 3,
                "TCP_KEEPCNT": 5,
            },
            max_connections=20,  # 최대 연결 수
        )

        # 연결 테스트
        logger.debug("🔍 Redis 연결 상태 확인")
        if redis_client is not None:
            await redis_client.ping()

        # Redis 정보 조회
        if redis_client is None:
            raise redis.ConnectionError("Redis 클라이언트가 None입니다.")

        info = await redis_client.info()
        redis_version = info.get("redis_version", "unknown")
        used_memory = info.get("used_memory_human", "unknown")

        logger.info(
            "✅ Redis 연결 성공 - 버전: %s, 메모리: %s", redis_version, used_memory
        )

    except redis.ConnectionError as e:
        logger.error("❌ Redis 연결 실패: %s", e)
        redis_client = None
        raise
    except redis.TimeoutError as e:
        logger.error("⏰ Redis 연결 타임아웃: %s", e)
        redis_client = None
        raise
    except Exception as e:
        logger.error("💥 Redis 초기화 오류: %s", e)
        redis_client = None
        raise


async def get_redis() -> redis.Redis | None:
    """
    Redis 클라이언트 인스턴스 반환

    전역 Redis 클라이언트를 반환합니다.
    클라이언트가 초기화되지 않은 경우 None을 반환합니다.

    Returns:
        Redis: Redis 클라이언트 인스턴스 또는 None

    사용 예시:
        >>> redis = await get_redis()
        >>> if redis:
        >>>     await redis.set("key", "value")
        >>>     value = await redis.get("key")

    주의사항:
        - 반환값이 None일 수 있으므로 항상 확인 필요
        - 연결이 끊어진 경우 자동 재연결 시도
    """
    if redis_client is None:
        logger.warning("⚠️ Redis 클라이언트가 초기화되지 않음")
        return None

    try:
        # 연결 상태 확인 (빠른 ping)
        if redis_client is not None:
            await redis_client.ping()
            return redis_client
        else:
            logger.warning("⚠️ Redis 클라이언트가 None입니다.")
            return None
    except (redis.ConnectionError, redis.TimeoutError) as e:
        logger.warning("🔄 Redis 연결 끊김, 재연결 시도: %s", e)
        try:
            # 재연결 시도
            await init_redis()
            return redis_client
        except (redis.ConnectionError, redis.TimeoutError) as reconnect_error:
            logger.error("❌ Redis 재연결 실패: %s", reconnect_error)
            return None
    except Exception as e:
        logger.error("💥 Redis 상태 확인 오류: %s", e)
        return None


async def close_redis() -> None:
    """
    Redis 연결 종료 함수

    애플리케이션 종료 시 Redis 클라이언트 연결을 정리합니다.
    연결 풀의 모든 연결을 종료하고 리소스를 해제합니다.

    수행 작업:
        1. 대기 중인 명령어 완료 대기
        2. 연결 풀 정리
        3. 백그라운드 태스크 종료
        4. 메모리 해제
    """
    global redis_client

    logger.info("🔴 Redis 연결 종료 시작")

    if redis_client:
        try:
            # 연결 상태 확인
            logger.debug("🔍 Redis 연결 상태 최종 확인")
            if redis_client is not None:
                await redis_client.ping()

            # Redis 클라이언트 종료
            logger.debug("🔒 Redis 클라이언트 종료 중...")
            await redis_client.close()

            # 연결 풀 정리 대기
            await asyncio.sleep(0.1)  # 정리 시간 확보

            logger.info("✅ Redis 연결 정상 종료")

        except (redis.ConnectionError, redis.TimeoutError) as e:
            logger.warning("⚠️ Redis 종료 중 오류 (무시됨): %s", e)
        except Exception as e:
            logger.warning("⚠️ Redis 종료 중 알 수 없는 오류 (무시됨): %s", e)

        finally:
            redis_client = None
            logger.debug("🧹 Redis 클라이언트 참조 정리 완료")
    else:
        logger.info("ℹ️ Redis 클라이언트가 이미 종료된 상태")


async def health_check() -> dict:
    """
    Redis 상태 확인 함수

    Redis 서버의 상태와 성능 지표를 확인합니다.
    헬스체크 엔드포인트에서 사용됩니다.

    Returns:
        dict: Redis 상태 정보
            - status: "healthy" | "unhealthy"
            - latency: 응답 시간 (ms)
            - memory_usage: 메모리 사용량
            - version: Redis 버전
            - uptime: 서버 가동 시간

    사용 예시:
        >>> health = await health_check()
        >>> if health["status"] == "healthy":
        >>>     print("Redis 정상 동작")
    """
    logger.debug("🏥 Redis 헬스체크 시작")

    try:
        redis_instance = await get_redis()
        if not redis_instance:
            return {
                "status": "unhealthy",
                "error": "Redis 클라이언트 없음",
                "timestamp": asyncio.get_event_loop().time(),
            }

        # 응답 시간 측정
        start_time = time.time()
        await redis_instance.ping()
        latency = round((time.time() - start_time) * 1000, 2)  # ms 단위

        # Redis 정보 수집
        info = await redis_instance.info()

        health_data = {
            "status": "healthy",
            "latency_ms": latency,
            "memory_usage": info.get("used_memory_human", "unknown"),
            "version": info.get("redis_version", "unknown"),
            "uptime_seconds": info.get("uptime_in_seconds", 0),
            "connected_clients": info.get("connected_clients", 0),
            "total_commands_processed": info.get("total_commands_processed", 0),
            "timestamp": time.time(),
        }

        logger.debug("✅ Redis 헬스체크 완료 - 지연시간: %sms", latency)
        return health_data

    except (redis.ConnectionError, redis.TimeoutError) as e:
        logger.error("❌ Redis 헬스체크 실패: %s", e)
        return {"status": "unhealthy", "error": str(e), "timestamp": time.time()}
