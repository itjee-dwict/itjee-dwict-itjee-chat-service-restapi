"""
AI 에이전트(ai_agents) 데이터 모델

- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
- scripts/schema/table_ai_agent.sql의 ai_agents 테이블 구조를 따름
"""

from sqlalchemy import String, Boolean, Integer, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base_model import BaseModel


class AIAgent(BaseModel):
    """
    사용자 정의 AI 에이전트 정보 모델.
    """

    __tablename__ = "ai_agents"

    owner_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="에이전트 소유자 ID",
    )
    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        comment="에이전트 이름",
    )
    description: Mapped[str | None] = mapped_column(Text, comment="에이전트 설명")
    workflow_definition: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
        comment="워크플로우 정의(JSON)",
    )
    trigger_conditions: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        comment="트리거 조건(JSON)",
    )
    input_schema: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        comment="입력 스키마(JSON)",
    )
    output_schema: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        comment="출력 스키마(JSON)",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        comment="에이전트 활성화 여부",
    )
    version: Mapped[int] = mapped_column(
        Integer,
        default=1,
        comment="에이전트 버전",
    )
    execution_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="에이전트 실행 횟수",
    )
    order_by: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="에이전트 정렬 순서",
    )

    # 관계 설정: User와의 역참조 (foreign_keys 명시)
    owner = relationship(
        "User",
        back_populates="ai_agents",
        foreign_keys=[owner_id],
    )

    def __repr__(self) -> str:
        """AI 에이전트 객체의 문자열 표현"""
        return f"<AIAgent(id={self.id}, name={self.name}, owner_id={self.owner_id})>"
