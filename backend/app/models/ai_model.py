"""
AI 모델(ai_models) 데이터 모델

- scripts/schema/table_model.sql의 ai_models 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

from sqlalchemy import String, Boolean, Integer, Numeric, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class AIModel(BaseModel):
    """
    사용 가능한 AI 모델 정보 및 성능 특성 모델.
    """

    __tablename__ = "ai_models"

    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
        comment="모델 내부 식별명 (API에서 사용)",
    )
    provider: Mapped[str] = mapped_column(
        String(50), nullable=False, comment="모델 제공업체 (OpenAI 등)"
    )
    model_version: Mapped[str | None] = mapped_column(
        String(50), comment="모델 버전 정보"
    )
    model_type: Mapped[str | None] = mapped_column(
        String(20), comment="모델 유형 (text/multimodal/code/embedding)"
    )
    max_tokens: Mapped[int] = mapped_column(
        Integer, nullable=False, comment="최대 출력 토큰 수"
    )
    max_context_length: Mapped[int | None] = mapped_column(
        Integer, comment="최대 컨텍스트 길이"
    )
    is_streaming: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="스트리밍 응답 지원 여부"
    )
    is_function_calling: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="함수 호출 기능 지원 여부"
    )
    is_vision: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="이미지 분석 기능 지원 여부"
    )
    input_cost: Mapped[float | None] = mapped_column(
        Numeric(10, 6), comment="입력 토큰 1K당 비용 (USD)"
    )
    output_cost: Mapped[float | None] = mapped_column(
        Numeric(10, 6), comment="출력 토큰 1K당 비용 (USD)"
    )
    capabilities: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="모델별 세부 기능 목록 (JSON)"
    )
    rate_limits: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="모델별 사용량 제한 정보 (JSON)"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="모델 활성화 여부"
    )

    def __repr__(self) -> str:
        return f"<AIModel(id={self.id}, name={self.name})>"
