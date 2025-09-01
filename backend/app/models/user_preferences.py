"""
사용자 개인화 설정(user_preferences) 데이터 모델

이 모델은 사용자 UI/UX 및 AI 모델 선호도 등 개인화 설정을 관리하는 SQLAlchemy 모델을 정의합니다.
DB 스키마는 scripts/schema/chat_schema.sql의 user_preferences 테이블 구조를 따릅니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-22
"""

import uuid
from sqlalchemy import String, Boolean, Integer, DECIMAL, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class UserPreferences(BaseModel):
    """
    사용자 개인화 설정 및 AI 모델 선호도 모델
    - ITJEE 가이드라인: 한글 주석, UTF-8 인코딩
    - chat_schema.sql의 user_preferences 테이블과 구조 일치
    """

    __tablename__ = "user_preferences"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        comment="설정 소유자 사용자 ID",
    )
    theme: Mapped[str] = mapped_column(
        String(20), default="light", comment="UI 테마 설정 (라이트/다크/자동)"
    )
    font_size: Mapped[str] = mapped_column(
        String(10), default="medium", comment="채팅 폰트 크기 설정"
    )
    base_model: Mapped[str | None] = mapped_column(
        String(50), comment="기본 사용 AI 모델명"
    )
    max_tokens: Mapped[int] = mapped_column(
        Integer, default=4000, comment="요청당 최대 토큰 수 제한"
    )
    temperature: Mapped[float] = mapped_column(
        DECIMAL(3, 2), default=0.7, comment="AI 응답 창의성 수준 (0.0-1.0)"
    )
    is_notifications: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="알림 수신 활성화 여부"
    )
    enable_sound: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="알림음 활성화 여부"
    )
    is_auto_save: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="대화 자동 저장 여부"
    )
    privacy_settings: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="개인정보 보호 설정 (JSON)"
    )
    ui_settings: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="UI 커스터마이징 설정 (JSON)"
    )

    def __repr__(self) -> str:
        """개인화 설정 객체의 문자열 표현"""
        return f"<UserPreferences(user_id={self.user_id})>"
