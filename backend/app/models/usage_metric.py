"""
사용량 통계(usage_metrics) 데이터 모델

- scripts/schema/table_monitoring.sql의 usage_metrics 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import Integer, Numeric, Date, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class UsageMetric(BaseModel):
    """
    사용자별 일일 사용량 통계 및 비용 집계 모델.
    """

    __tablename__ = "usage_metrics"

    user_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True), nullable=False, comment="대상 사용자 ID"
    )
    metric_date: Mapped[str] = mapped_column(
        Date, nullable=False, comment="집계 기준 날짜"
    )
    conversations: Mapped[int] = mapped_column(
        Integer, default=0, comment="하루 생성된 대화 수"
    )
    messages: Mapped[int] = mapped_column(
        Integer, default=0, comment="하루 발송된 메시지 수"
    )
    tokens_consumed: Mapped[int] = mapped_column(
        Integer, default=0, comment="하루 소비된 총 토큰 수"
    )
    files_uploaded: Mapped[int] = mapped_column(
        Integer, default=0, comment="하루 업로드된 파일 수"
    )
    api_calls: Mapped[int] = mapped_column(
        Integer, default=0, comment="하루 API 호출 횟수"
    )
    total_cost: Mapped[float] = mapped_column(
        Numeric(10, 4), default=0, comment="하루 총 사용 비용 (USD)"
    )
    used_models: Mapped[list[str]] = mapped_column(
        JSONB, default=list, comment="사용한 고유 AI 모델 목록"
    )
    session_duration: Mapped[int] = mapped_column(
        Integer, default=0, comment="총 접속 시간 (분)"
    )

    def __repr__(self) -> str:
        return f"<UsageMetric(id={self.id}, user_id={self.user_id}, metric_date={self.metric_date})>"
