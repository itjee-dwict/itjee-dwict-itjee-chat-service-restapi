"""
구독 사용자(subscription_users) 데이터 모델

- scripts/schema/table_billing.sql의 subscription_users 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class SubscriptionUser(BaseModel):
    """
    사용자별 구독 상태 및 이력 관리 모델.
    """

    __tablename__ = "subscription_users"

    user_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        comment="구독 사용자 ID (users.id 참조)",
    )
    plan_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        comment="구독 플랜 ID (subscription_plans.id 참조)",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        default="active",
        comment="구독 상태 (active/expired/canceled/pending)",
    )
    start_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        comment="구독 시작 일시",
    )
    end_at: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True),
        comment="구독 종료 일시 (만료/해지)",
    )
    is_auto_renew: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="자동 갱신 여부"
    )

    def __repr__(self) -> str:
        return f"<SubscriptionUser(id={self.id}, user_id={self.user_id}, plan_id={self.plan_id}, status={self.status})>"
