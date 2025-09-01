"""
사용자 데이터 모델

이 모델은 사용자 정보를 저장하고 관리하기 위한 SQLAlchemy 모델을 정의합니다.
기본 정보, 인증 정보, 권한 정보, 프로필 정보, 활동 기록 등을 포함합니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-16
"""

from datetime import datetime
from sqlalchemy import Boolean, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base_model import BaseModel
from app.models.user_role import UserRole
from app.models.user_profile import UserProfile
from app.models.ai_agent import AIAgent  # AI 에이전트 모델 임포트


class User(BaseModel):
    """
    사용자 모델.

    사용자 기본 정보, 인증, 권한, 프로필, 활동 기록을 관리합니다.
    """

    __tablename__ = "users"

    # ==================== 기본키/공통키(BaseModel 상속) ====================
    # id, created_at, created_by, updated_at, updated_by는 BaseModel에서 상속

    # ==================== 사용자 정보 ====================
    email: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False, comment="이메일"
    )  # type: ignore
    username: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        comment="사용자 고유 닉네임 (공개 표시명)",
    )  # type: ignore
    password: Mapped[str] = mapped_column(
        String(255), nullable=False, comment="암호화된 비밀번호 해시값"
    )  # type: ignore
    phone: Mapped[str | None] = mapped_column(
        String(30), comment="사용자 휴대폰 번호 (선택사항)"
    )  # type: ignore
    is_verified: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="이메일 인증 완료 여부"
    )  # type: ignore
    status: Mapped[str] = mapped_column(
        String(20), default="active", comment="사용자 계정 상태 (활성/정지/삭제)"
    )  # type: ignore
    last_login: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), comment="마지막 로그인 일시"
    )  # type: ignore
    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), comment="계정 삭제 일시 (소프트 삭제)"
    )  # type: ignore

    # ==================== 관계 설정 ====================
    roles = relationship(
        "UserRole",
        back_populates="user",
        cascade="all, delete-orphan",
        foreign_keys="UserRole.user_id",
    )
    profile = relationship(
        "UserProfile",
        uselist=False,
        back_populates="user",
        foreign_keys="UserProfile.user_id",
        cascade="all, delete-orphan",
    )
    ai_agents = relationship(
        "AIAgent",
        back_populates="owner",
        cascade="all, delete-orphan",
        foreign_keys="AIAgent.owner_id",
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, username={self.username})>"
