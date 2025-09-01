"""
AI 채팅 서비스 설정 관리 모듈.

이 모듈은 애플리케이션의 모든 설정을 중앙 집중식으로 관리합니다.
환경변수와 기본값을 통해 다양한 환경(개발, 테스트, 프로덕션)에서
유연하게 설정을 적용할 수 있습니다.

주요 설정 영역:
- 기본 애플리케이션 설정
- 데이터베이스 연결 설정
- AI 서비스 API 키 및 모델 설정
- 보안 및 인증 설정
- 파일 업로드 및 처리 설정
- 로깅 및 모니터링 설정

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-26
"""

import logging
from typing import List
from pydantic_settings import BaseSettings

# 설정 관련 로거
logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """
    애플리케이션 전역 설정 클래스.

    Pydantic의 BaseSettings를 상속받아 환경변수와 기본값을
    자동으로 처리합니다. 설정값은 다음 우선순위로 적용됩니다:
    1. 환경변수
    2. .env 파일
    3. 기본값
    """

    # ==================== 기본 애플리케이션 설정 ====================
    PROJECT_NAME: str = "AI Chat Service"
    VERSION: str = "1.0.0"
    DEBUG: bool = False  # 개발 모드 여부
    ENVIRONMENT: str = "development"  # development, testing, production

    # ==================== 서버 설정 ====================
    HOST: str = "0.0.0.0"  # 서버 바인딩 주소
    PORT: int = 8001  # 서버 포트
    ALLOWED_HOSTS: List[str] = ["*"]  # 허용된 호스트 목록

    # ==================== 데이터베이스 설정 ====================
    DATABASE_URL: str = (
        "postgresql://baas_user:BaasUser!%40@10.10.150.85:6297/baas"  # 데이터베이스 연결 URL
    )
    DATABASE_ECHO: bool = False  # SQL 쿼리 로깅 여부
    DATABASE_POOL_SIZE: int = 10  # 연결 풀 크기
    DATABASE_MAX_OVERFLOW: int = 20  # 최대 오버플로우 연결 수

    # ==================== Redis 캐시 설정 ====================
    REDIS_URL: str = "redis://localhost:6379/0"  # Redis 연결 URL
    REDIS_CACHE_TTL: int = 3600  # 캐시 TTL (초 단위, 기본 1시간)
    REDIS_SESSION_TTL: int = 86400  # 세션 TTL (초 단위, 기본 24시간)

    # ==================== JWT 토큰 설정 ====================
    SECRET_KEY: str = (
        "3bv1lUcA3DWeHNdBZt1XdltCgOyJ8H_nISZB3xd05KumO9VuqJYrQCXahJs2KAd2-V2_ofFsDOrDJuJQFZhfmg"  # JWT 서명용 비밀키
    )
    ALGORITHM: str = "HS256"  # JWT 서명 알고리즘
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30  # 액세스 토큰 만료 시간 (분)
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7  # 리프레시 토큰 만료 시간 (일)

    # ==================== AI 서비스 설정 ====================
    OPENAI_API_KEY: str | None = (
        "uvMehVjCUuEVjZpZBOj0B1YtnojXXBbnysfxSTbmThxqzAVq3BWpVSbOmSank%2BC7ZrgC9tPCUnL8wfCoxK1uNA%3D%3D"  # OpenAI API 키
    )
    ANTHROPIC_API_KEY: str | None = None  # Anthropic API 키
    DEFAULT_AI_MODEL: str = "gpt-3.5-turbo"  # 기본 AI 모델
    MAX_AI_TOKENS: int = 4000  # AI 응답 최대 토큰 수
    AI_TEMPERATURE: float = 0.7  # AI 응답 창의성 수준

    # ==================== 벡터 데이터베이스 설정 ====================
    WEAVIATE_URL: str = "http://localhost:8080"  # Weaviate 서버 URL
    WEAVIATE_API_KEY: str | None = None  # Weaviate API 키
    VECTOR_DIMENSION: int = 1536  # 벡터 차원 수

    # ==================== 백그라운드 작업 설정 ====================
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"  # Celery 브로커 URL
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"  # Celery 결과 백엔드 URL

    # ==================== 파일 업로드 설정 ====================
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 최대 파일 크기 (10MB)
    UPLOAD_PATH: str = "uploads"  # 업로드 파일 저장 경로
    ALLOWED_FILE_TYPES: List[str] = [
        # 이미지 파일
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        # 오디오 파일
        "audio/mp3",
        "audio/wav",
        "audio/ogg",
        # 비디오 파일
        "video/mp4",
        "video/webm",
        # 문서 파일
        "application/pdf",
        "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]

    # ==================== 이메일 설정 ====================
    SMTP_HOST: str | None = None  # SMTP 서버 호스트
    SMTP_PORT: int = 587  # SMTP 서버 포트
    SMTP_USERNAME: str | None = None  # SMTP 사용자명
    SMTP_PASSWORD: str | None = None  # SMTP 비밀번호
    SMTP_USE_TLS: bool = True  # TLS 사용 여부
    FROM_EMAIL: str = "noreply@example.com"  # 발신자 이메일

    # ==================== 로깅 설정 ====================
    LOG_LEVEL: str = "INFO"  # 로그 레벨
    LOG_FILE: str = "logs/app.log"  # 로그 파일 경로
    LOG_MAX_BYTES: int = 10 * 1024 * 1024  # 로그 파일 최대 크기 (10MB)
    LOG_BACKUP_COUNT: int = 5  # 백업 로그 파일 개수

    # ==================== CORS 설정 ====================
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",  # React 개발 서버
        "http://localhost:5173",  # Vite 개발 서버
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    # ==================== 보안 설정 ====================
    RATE_LIMIT_PER_MINUTE: int = 60  # 분당 API 호출 제한
    PASSWORD_MIN_LENGTH: int = 8  # 최소 비밀번호 길이
    SESSION_TIMEOUT_MINUTES: int = 30  # 세션 타임아웃 (분)

    # ==================== 모니터링 설정 ====================
    ENABLE_METRICS: bool = True  # 메트릭 수집 여부
    METRICS_PORT: int = 9090  # 메트릭 서버 포트

    # ==================== 기능 토글 설정 ====================
    ENABLE_AI_FEATURES: bool = True  # AI 기능 활성화 여부
    ENABLE_FILE_UPLOAD: bool = True  # 파일 업로드 기능 활성화 여부
    ENABLE_WEBSOCKET: bool = True  # WebSocket 기능 활성화 여부
    ENABLE_BACKGROUND_TASKS: bool = True  # 백그라운드 작업 활성화 여부
    ENABLE_REDIS: bool = False  # Redis 사용 여부(세션/컨텍스트 캐시)

    def __init__(self, **kwargs):
        """
        설정 초기화 시 검증 및 로깅을 수행합니다.
        """
        super().__init__(**kwargs)
        self._validate_settings()
        self._log_settings()

    def _validate_settings(self) -> None:
        """
        설정값을 검증합니다.
        """
        # 프로덕션 환경에서는 기본 SECRET_KEY 사용 금지
        if (
            self.ENVIRONMENT == "production"
            and self.SECRET_KEY == "your-secret-key-here-change-in-production"
        ):
            raise ValueError("프로덕션 환경에서는 SECRET_KEY를 반드시 변경해야 합니다.")

        # AI 기능이 활성화된 경우 API 키 확인
        if (
            self.ENABLE_AI_FEATURES
            and not self.OPENAI_API_KEY
            and not self.ANTHROPIC_API_KEY
        ):
            logger.warning("⚠️ AI 기능이 활성화되었지만 API 키가 설정되지 않았습니다.")

    def _log_settings(self) -> None:
        """
        설정 정보를 로깅합니다. (민감한 정보 제외)
        """
        logger.info("🔧 애플리케이션 설정:")
        logger.info("   - 프로젝트: %s v%s", self.PROJECT_NAME, self.VERSION)
        logger.info("   - 환경: %s", self.ENVIRONMENT)
        logger.info("   - 디버그 모드: %s", self.DEBUG)
        logger.info("   - 서버: %s:%s", self.HOST, self.PORT)
        logger.info("   - 데이터베이스: %s://...", self.DATABASE_URL.split("://")[0])
        logger.info(
            "   - AI 기능: %s", "활성화" if self.ENABLE_AI_FEATURES else "비활성화"
        )
        logger.info(
            "   - 파일 업로드: %s", "활성화" if self.ENABLE_FILE_UPLOAD else "비활성화"
        )

    class Config:
        """
        Pydantic 설정 클래스.
        """

        env_file = ".env"  # 환경변수 파일 경로
        env_file_encoding = "utf-8"  # 파일 인코딩
        case_sensitive = True  # 대소문자 구분
        extra = "ignore"  # 추가 필드 무시


# ==================== 전역 설정 인스턴스 ====================
try:
    settings = Settings()
    logger.info("✅ 애플리케이션 설정 로드 완료")
except Exception as e:
    logger.error("❌ 설정 로드 실패: %s", e)
    raise
