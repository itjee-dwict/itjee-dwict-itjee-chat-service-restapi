"""
사용자 역할(user_roles) 데이터 모델

chat_tables.sql의 사용자 역할 테이블 설계에 따라 작성.
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey
from app.models.base_model import BaseModel
import uuid


class UserRole(BaseModel):
    """
    사용자 역할 모델.

    사용자별 역할(권한) 정보를 관리합니다.
    """

    __tablename__ = "user_roles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="사용자 ID (users 테이블 참조)",
    )
    role: Mapped[str] = mapped_column(
        String(30), nullable=False, comment="역할명 (예: admin, user, guest)"
    )

    # 관계 설정: User와의 역참조 (foreign_keys 명시)
    user = relationship(
        "User",
        back_populates="roles",
        foreign_keys=[user_id],
    )

    def __repr__(self) -> str:
        return f"<UserRole(user_id={self.user_id}, role={self.role})>"
