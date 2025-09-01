"""
AI 채팅 서비스 백엔드 메인 애플리케이션

이 모듈은 FastAPI 기반의 AI 채팅 서비스 백엔드 애플리케이션의 진입점입니다.
다음과 같은 주요 기능을 제공합니다:
- 사용자 인증 및 권한 관리
- 실시간 채팅 및 메시지 처리
- AI 기반 응답 생성
- 파일 업로드 및 관리
- 관리자 기능
- WebSocket을 통한 실시간 통신

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-16
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.docs import get_swagger_ui_html

from app.api import (
    admin,
    auth,
    chat,
    files,
    health,
    messages,
    users,
    websocket,
    agent,
    model,
)
from app.core.config import settings
from app.core.redis import init_redis

# 로거 설정
logger = logging.getLogger(__name__)

# 로깅 설정
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler("app.log") if not settings.DEBUG else logging.NullHandler(),
    ],
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    애플리케이션 라이프사이클 관리

    ENABLE_REDIS 설정에 따라 Redis 연결을 분기 처리합니다.
    """
    logger.info("🚀 AI 채팅 서비스 시작 중...")

    try:
        # 데이터베이스 초기화
        # logger.info("📊 데이터베이스 연결 초기화...")
        # await init_db()
        # logger.info("✅ 데이터베이스 연결 완료")

        # ENABLE_REDIS 설정에 따라 Redis 연결 분기
        if getattr(settings, "ENABLE_REDIS", False):
            try:
                logger.info("🔴 Redis 연결 초기화...")
                await init_redis()
                logger.info("✅ Redis 연결 완료")
            except Exception as redis_error:
                logger.warning(
                    "⚠️ Redis 연결 실패, Redis 없이 계속 진행: %s", redis_error
                )
        else:
            logger.info("🔕 ENABLE_REDIS=False: Redis 연결을 건너뜁니다.")

        logger.info("🎉 애플리케이션 시작 완료!")

    except Exception as e:
        logger.error("❌ 애플리케이션 초기화 실패: %s", e)
        raise

    yield  # 애플리케이션 실행

    # 종료 시 정리 작업
    logger.info("🛑 애플리케이션 종료 중...")
    logger.info("👋 애플리케이션 종료 완료")


# FastAPI 애플리케이션 인스턴스 생성
app = FastAPI(
    title="AI Chat Service API",
    description="""
    🤖 AI 기반 고객 지원 채팅 서비스 API
    
    이 API는 다음과 같은 기능을 제공합니다:
    - 🔐 사용자 인증 및 권한 관리
    - 💬 실시간 채팅 및 메시지 처리
    - 🧠 AI 기반 자동 응답 생성
    - 📁 파일 업로드 및 관리
    - ⚙️ 관리자 기능
    - 🔄 WebSocket을 통한 실시간 통신
    """,
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
    lifespan=lifespan,
)

logger.info("🔧 애플리케이션 모드: %s", "개발" if settings.DEBUG else "프로덕션")

# CORS 미들웨어 설정
logger.info("🌐 CORS 미들웨어 설정 중...")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 신뢰할 수 있는 호스트 미들웨어 설정
logger.info("🛡️ 신뢰할 수 있는 호스트 미들웨어 설정 중...")
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.ALLOWED_HOSTS)

# API 라우터 등록
logger.info("🛣️ API 라우터 등록 중...")
app.include_router(auth.router, prefix="/api/auth", tags=["🔐 인증"])
app.include_router(users.router, prefix="/api/users", tags=["👤 사용자"])
app.include_router(chat.router, prefix="/api/chat", tags=["💬 채팅"])
app.include_router(messages.router, prefix="/api/messages", tags=["📨 메시지"])
app.include_router(files.router, prefix="/api/files", tags=["📁 파일"])
app.include_router(admin.router, prefix="/api/admin", tags=["⚙️ 관리자"])
app.include_router(websocket.router, prefix="/ws", tags=["🔄 웹소켓"])
app.include_router(agent.router, prefix="/api/agents", tags=["에이전트"])
app.include_router(model.router, prefix="/api/models", tags=["AI모델"])
app.include_router(health.router, prefix="/api/health", tags=["❤️ 헬스체크"])

logger.info("✅ 모든 라우터 등록 완료")


# 정적 파일 서빙 (swagger-overrides.css)
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Swagger UI 커스텀 CSS 적용
if settings.DEBUG:

    @app.get("/docs", include_in_schema=False)
    async def custom_swagger_ui_html():
        openapi_url = app.openapi_url or "/openapi.json"
        return get_swagger_ui_html(
            openapi_url=openapi_url,
            title=app.title + " - Swagger UI",
            oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
            swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.11.0/swagger-ui-bundle.js",
            swagger_css_url="/static/swagger-overrides.css",
        )


@app.get("/")
async def root():
    """
    루트 엔드포인트

    API 서비스의 기본 정보를 반환합니다.

    Returns:
        dict: 서비스 정보 및 문서 URL
    """
    logger.info("📋 루트 엔드포인트 접근")

    return {
        "service": "AI Chat Service API",
        "version": "1.0.0",
        "status": "정상 운영 중",
        "description": "AI 기반 고객 지원 채팅 서비스",
        "docs": (
            "/docs"
            if settings.DEBUG
            else "프로덕션 환경에서는 문서를 사용할 수 없습니다"
        ),
        "contact": {"team": "AI Chat Service Team", "email": "team@example.com"},
    }


if __name__ == "__main__":
    import os
    import sys

    import uvicorn

    # 백엔드 디렉토리를 Python 경로에 추가
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if backend_dir not in sys.path:
        sys.path.insert(0, backend_dir)

    logger.info("🔥 개발 서버 시작...")
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8001,
        reload=False,  # reload를 False로 설정
        log_level="info" if settings.DEBUG else "warning",
    )
