"""
시스템 설정(system_configurations) 데이터 모델

- scripts/schema/table_system.sql의 system_configurations 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class SystemConfiguration(BaseModel):
    """
    시스템 전역 설정값 및 환경 변수 관리 모델.
    """

    __tablename__ = "system_configurations"

    config_key: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False, comment="설정 키"
    )
    config_value: Mapped[dict] = mapped_column(
        JSONB, nullable=False, comment="설정값 (JSON)"
    )
    config_type: Mapped[str] = mapped_column(
        String(20), default="string", comment="설정값 타입"
    )
    description: Mapped[str | None] = mapped_column(Text, comment="설명")
    is_sensitive: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="민감 정보 여부"
    )
    environment: Mapped[str] = mapped_column(
        String(20), default="production", comment="적용 환경"
    )

    def __repr__(self) -> str:
        return f"<SystemConfiguration(id={self.id}, config_key={self.config_key})>"
