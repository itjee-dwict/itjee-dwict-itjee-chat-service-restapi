"""
공통 모델 베이스 클래스(BaseModel)

- id, created_at, created_by, updated_at, updated_by 컬럼을 상속으로 제공
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입힌트
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import DateTime, ForeignKey, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class BaseModel(Base):
    """
    공통 컬럼(id, created_at, created_by, updated_at, updated_by)을 제공하는 베이스 모델.
    """

    __abstract__ = True

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="고유 식별자 (UUID)",
    )
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=text("CURRENT_TIMESTAMP"),
        comment="최초 등록일시",
    )
    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="최초 등록자ID",
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        onupdate=lambda: datetime.now(timezone.utc),
        comment="최종 수정일시",
    )
    updated_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        comment="최종 수정자ID",
    )
