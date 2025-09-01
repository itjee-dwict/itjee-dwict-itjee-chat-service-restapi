"""
구독 플랜(subscription_plans) 데이터 모델

- scripts/schema/table_billing.sql의 subscription_plans 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Integer, Text, Numeric
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class SubscriptionPlan(BaseModel):
    """
    서비스 구독 플랜 및 제한사항 정의 모델.
    """

    __tablename__ = "subscription_plans"

    name: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, comment="플랜 내부 식별명"
    )
    description: Mapped[str | None] = mapped_column(Text, comment="플랜 설명 및 혜택")
    plan_type: Mapped[str] = mapped_column(
        String(20), comment="플랜 유형 (무료/유료/기업)"
    )
    price_monthly: Mapped[float | None] = mapped_column(
        Numeric(10, 2), comment="월 구독료"
    )
    price_yearly: Mapped[float | None] = mapped_column(
        Numeric(10, 2), comment="연 구독료"
    )
    currency: Mapped[str] = mapped_column(String(3), default="USD", comment="결제 통화")
    token_limit_monthly: Mapped[int | None] = mapped_column(
        Integer, comment="월 토큰 사용 한도"
    )
    message_limit_daily: Mapped[int | None] = mapped_column(
        Integer, comment="일 메시지 한도"
    )
    file_upload_limit: Mapped[int | None] = mapped_column(
        Integer, comment="파일 업로드 크기 한도 (MB)"
    )
    max_conversations: Mapped[int | None] = mapped_column(
        Integer, comment="최대 동시 대화 수"
    )
    features: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="플랜별 기능 목록 (JSON)"
    )
    allowed_models: Mapped[list[str]] = mapped_column(
        JSONB, default=list, comment="사용 가능한 AI 모델 목록"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="플랜 활성 상태"
    )

    def __repr__(self) -> str:
        return f"<SubscriptionPlan(id={self.id}, name={self.name})>"
