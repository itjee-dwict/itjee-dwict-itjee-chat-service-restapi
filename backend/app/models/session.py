"""
사용자 세션(Session) 데이터 모델

이 모델은 사용자 로그인 세션 및 디바이스 정보를 관리하는 SQLAlchemy 모델을 정의합니다.
DB 스키마는 scripts/schema/chat_schema.sql의 sessions 테이블 구조를 따릅니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-22
"""

import uuid
from sqlalchemy import String, Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, INET
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class Session(BaseModel):
    """
    세션 모델
    """

    __tablename__ = "sessions"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="세션 소유자 사용자 ID",
    )
    token: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
        comment="세션 인증 토큰 (JWT 또는 랜덤 토큰)",
    )
    device_info: Mapped[str | None] = mapped_column(Text, comment="디바이스 정보")
    ip_address: Mapped[str | None] = mapped_column(INET, comment="접속 IP 주소")
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="활성 세션 여부"
    )
