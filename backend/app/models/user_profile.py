"""
사용자 프로필(user_profiles) 데이터 모델

이 모델은 사용자 상세 프로필 및 개인화 정보를 관리하는 SQLAlchemy 모델을 정의합니다.
DB 스키마는 scripts/schema/chat_schema.sql의 user_profiles 테이블 구조를 따릅니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-22
"""

from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base_model import BaseModel
import uuid


class UserProfile(BaseModel):
    """
    사용자 프로필 모델
    """

    __tablename__ = "user_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        comment="사용자 ID (users 테이블 참조)",
    )
    full_name: Mapped[str] = mapped_column(String(100), comment="이름 (실명 또는 별명)")
    profile_image: Mapped[str | None] = mapped_column(Text, comment="프로필 이미지 URL")
    bio: Mapped[str | None] = mapped_column(Text, comment="사용자 자기소개 텍스트")
    timezone: Mapped[str | None] = mapped_column(String(50), comment="사용자 타임존")
    language: Mapped[str | None] = mapped_column(
        String(10), comment="선호 언어 코드 (ISO 639-1)"
    )
    country_code: Mapped[str | None] = mapped_column(
        String(3), comment="국가 코드 (ISO 3166-1 alpha-3)"
    )
    birth_date: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), comment="생년월일 (개인정보 보호 주의)"
    )
    occupation: Mapped[str | None] = mapped_column(
        String(100), comment="직업 또는 직무"
    )

    # User와의 1:1 관계 설정
    user = relationship(
        "User",
        back_populates="profile",
        foreign_keys=[user_id],
        uselist=False,
    )

    def __repr__(self) -> str:
        """프로필 객체의 문자열 표현"""
        return f"<UserProfile(id={self.id}, user_id={self.user_id})>"
