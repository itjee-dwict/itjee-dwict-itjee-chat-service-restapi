"""
권한(permissions) 데이터 모델

- scripts/schema/table_rbac.sql의 permissions 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class Permission(BaseModel):
    """
    시스템 권한 정의 및 분류 모델.
    """

    __tablename__ = "permissions"

    name: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False, comment="권한명"
    )
    description: Mapped[str | None] = mapped_column(
        Text, comment="권한 설명 및 책임 범위"
    )
    resource: Mapped[str] = mapped_column(
        String(50), nullable=False, comment="권한이 적용되는 리소스"
    )
    action: Mapped[str] = mapped_column(
        String(50), nullable=False, comment="수행 가능한 액션"
    )
    category: Mapped[str | None] = mapped_column(
        String(50), comment="권한 카테고리 (ui, api, data 등)"
    )
    is_system: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="시스템 기본 권한 여부"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="활성화 여부"
    )

    def __repr__(self) -> str:
        return f"<Permission(id={self.id}, name={self.name})>"
