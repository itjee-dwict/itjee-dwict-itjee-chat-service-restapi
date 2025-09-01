"""
대화 참여자(conversation_participants) 데이터 모델

- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩
- chat_tables.sql의 conversation_participants 테이블 구조를 따름
"""

import uuid
from sqlalchemy import String, ForeignKey, JSON, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class ConversationParticipant(BaseModel):
    """
    대화 참여자 및 권한 관리 모델
    """

    __tablename__ = "conversation_participants"
    __table_args__ = (
        UniqueConstraint("conversation_id", "user_id", name="uq_conversation_user"),
    )

    conversation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        comment="대화 ID",
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="참여자 사용자 ID",
    )
    role: Mapped[str] = mapped_column(
        String(20),
        default="participant",
        comment="참여자 역할 (소유자/관리자/참여자/뷰어)",
    )
    permissions: Mapped[dict] = mapped_column(
        JSON, default=dict, comment="세부 권한 설정 (메시지 작성, 파일 업로드 등)"
    )
    joined_at: Mapped[str | None] = mapped_column(String(50), comment="대화 참여 일시")
    closed_at: Mapped[str | None] = mapped_column(String(50), comment="대화 퇴장 일시")

    def __repr__(self) -> str:
        return f"<ConversationParticipant(id={self.id}, conversation_id={self.conversation_id}, user_id={self.user_id})>"
