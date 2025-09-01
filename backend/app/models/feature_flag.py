"""
기능 플래그(feature_flags) 데이터 모델

- scripts/schema/table_system.sql의 feature_flags 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Integer, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class FeatureFlag(BaseModel):
    """
    기능 플래그 및 A/B 테스트 설정 모델.
    """

    __tablename__ = "feature_flags"

    flag_name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
        comment="플래그 이름 (코드에서 참조용)",
    )
    description: Mapped[str | None] = mapped_column(Text, comment="플래그 설명 및 목적")
    flag_type: Mapped[str] = mapped_column(
        String(20), default="boolean", comment="플래그 값 유형"
    )
    default_value: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="기본값 (JSON 형태)"
    )
    is_enabled: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="플래그 전역 활성화 여부"
    )
    rollout_percentage: Mapped[int] = mapped_column(
        Integer, default=0, comment="점진적 배포 비율 (0-100%)"
    )
    target_users: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="특정 사용자 타겟팅 설정 (JSON)"
    )
    environment: Mapped[str] = mapped_column(
        String(20), default="production", comment="적용 환경 (dev/staging/production)"
    )

    def __repr__(self) -> str:
        return f"<FeatureFlag(id={self.id}, flag_name={self.flag_name})>"
