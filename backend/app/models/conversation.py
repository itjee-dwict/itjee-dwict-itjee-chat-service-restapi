"""
채팅방/대화 세션(Conversation) 데이터 모델

이 모델은 채팅방(대화 세션) 정보를 관리하는 SQLAlchemy 모델을 정의합니다.
DB 스키마는 scripts/schema/chat_schema.sql의 conversations 테이블 구조를 따릅니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-22
"""

import uuid
from sqlalchemy import String, Boolean, ForeignKey, Text, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel

CONVERSATION_TYPE_CHOICES = (
    "chat",
    "assistant",
    "document_qa",
    "code_review",
)


class Conversation(BaseModel):
    """
    대화 세션(채팅방) 모델.

    conversation_type은 DB 체크 제약조건과 반드시 일치해야 하며,
    허용값은 CONVERSATION_TYPE_CHOICES 상수로 관리합니다.
    """

    __tablename__ = "conversations"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="대화 소유자 사용자 ID",
    )
    title: Mapped[str] = mapped_column(String(255), comment="대화방 제목")
    description: Mapped[str | None] = mapped_column(
        Text, comment="대화방 설명 또는 요약"
    )
    conversation_type: Mapped[str] = mapped_column(
        String(20), default="chat", comment="대화 유형"
    )
    ai_model: Mapped[str] = mapped_column(
        String(50), nullable=False, comment="사용 중인 AI 모델명"
    )
    system_prompt: Mapped[str | None] = mapped_column(Text, comment="시스템 프롬프트")
    settings: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="대화별 AI 설정"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="활성 대화 여부"
    )
    message_count: Mapped[int] = mapped_column(
        Integer, default=0, comment="대화 내 메시지 수"
    )
