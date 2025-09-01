"""
메시지(messages) 데이터 모델

- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩
- chat_tables.sql의 messages 테이블 구조를 따름
"""

import uuid
from sqlalchemy import String, ForeignKey, Text, Integer, Boolean, Numeric
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class Message(BaseModel):
    """
    대화 내 개별 메시지 데이터 및 메타정보 모델.

    실제 메시지 본문, 유형, 메타데이터, 편집 이력, 토큰 수, 모델 정보 등 다양한 속성을 포함합니다.
    """

    __tablename__ = "messages"

    conversation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        comment="메시지가 속한 대화 ID",
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        comment="메시지 작성자 ID (AI 메시지는 NULL)",
    )
    parent_message_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("messages.id", ondelete="SET NULL"),
        nullable=True,
        comment="답글 대상 메시지 ID (스레드 구조)",
    )
    message_type: Mapped[str] = mapped_column(
        String(20),
        default="user",
        comment="메시지 유형 (사용자/AI/시스템/함수호출/함수응답)",
    )
    content: Mapped[str] = mapped_column(
        Text, nullable=False, comment="메시지 본문 내용"
    )
    content_type: Mapped[str | None] = mapped_column(
        String(20), comment="내용 형식 (텍스트/마크다운/HTML/코드)"
    )
    extra_data: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="추가 메타데이터 (함수 호출 정보 등)"
    )
    token_count: Mapped[int] = mapped_column(
        Integer, default=0, comment="메시지의 토큰 수"
    )
    model_used: Mapped[str | None] = mapped_column(
        String(50), comment="응답 생성에 사용된 AI 모델명"
    )
    processing_time: Mapped[int | None] = mapped_column(
        Integer, comment="AI 응답 생성 소요 시간 (밀리초)"
    )
    confidence_score: Mapped[Numeric | None] = mapped_column(
        Numeric(3, 2), comment="AI 응답 신뢰도 점수 (0.0-1.0)"
    )
    is_edited: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="메시지 편집 여부"
    )
    edit_history: Mapped[list] = mapped_column(
        JSONB, default=list, comment="편집 이력 (이전 버전들)"
    )
