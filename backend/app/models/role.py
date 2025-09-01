"""
역할(roles) 데이터 모델

- scripts/schema/table_rbac.sql의 roles 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class Role(BaseModel):
    """
    시스템 역할 정의 및 계층 구조 모델.
    """

    __tablename__ = "roles"

    name: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, comment="역할명"
    )
    description: Mapped[str | None] = mapped_column(
        Text, comment="역할 설명 및 책임 범위"
    )
    level: Mapped[int] = mapped_column(
        Integer, default=0, comment="역할 계층 레벨 (0=일반사용자, 100=시스템관리자)"
    )
    is_system: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="시스템 기본 역할 여부 (삭제 불가)"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="활성화 여부"
    )

    def __repr__(self) -> str:
        return f"<Role(id={self.id}, name={self.name})>"
