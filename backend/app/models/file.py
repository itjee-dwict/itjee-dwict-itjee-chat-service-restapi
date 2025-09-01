"""
파일(files) 데이터 모델

- scripts/schema/table_media.sql의 files 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

import uuid
from sqlalchemy import String, ForeignKey, Text, Boolean, BigInteger, DateTime
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class File(BaseModel):
    """
    업로드된 파일의 메타데이터 및 저장 정보 모델.
    """

    __tablename__ = "files"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="파일 업로드한 사용자 ID",
    )
    message_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("messages.id", ondelete="CASCADE"),
        comment="파일이 첨부된 메시지 ID",
    )
    original_filename: Mapped[str] = mapped_column(
        String(255), nullable=False, comment="원본 파일명"
    )
    file_name: Mapped[str] = mapped_column(
        String(255), nullable=False, comment="저장소에서의 파일명 (UUID 등)"
    )
    file_path: Mapped[str] = mapped_column(
        Text, nullable=False, comment="파일 저장 경로 (상대경로 또는 URL)"
    )
    file_size: Mapped[int] = mapped_column(
        BigInteger, nullable=False, comment="파일 크기 (바이트)"
    )
    file_type: Mapped[str] = mapped_column(
        String(100), nullable=False, comment="파일 확장자"
    )
    mime_type: Mapped[str] = mapped_column(
        String(100), nullable=False, comment="MIME 타입"
    )
    file_hash: Mapped[str | None] = mapped_column(
        String(64), comment="파일 무결성 검증용 해시값 (SHA-256)"
    )
    status: Mapped[str] = mapped_column(
        String(20), default="uploading", comment="업로드 상태 (진행중/완료/실패/삭제)"
    )
    storage: Mapped[str] = mapped_column(
        String(50), default="local", comment="저장소 제공자 (local/s3/gcs 등)"
    )
    extra_data: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="저장소별 추가 메타데이터 (JSON)"
    )
    is_temporary: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="임시 파일 여부 (자동 삭제 대상)"
    )
    expires_at: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True), comment="파일 만료 일시 (임시 파일용)"
    )

    def __repr__(self) -> str:
        return (
            f"<File(id={self.id}, file_name={self.file_name}, user_id={self.user_id})>"
        )
