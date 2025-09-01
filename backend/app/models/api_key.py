"""
API 키(api_keys) 데이터 모델

- scripts/schema/table_auth.sql의 api_keys 테이블 구조를 따름
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩, 타입 힌트, mapped_column 사용
"""

import uuid
from sqlalchemy import String, ForeignKey, Boolean, Integer, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB, INET, ARRAY
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base_model import BaseModel


class ApiKey(BaseModel):
    """
    API 키 관리 및 접근 권한 제어 모델.
    """

    __tablename__ = "api_keys"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="API 키 소유자 사용자 ID",
    )
    key_name: Mapped[str] = mapped_column(
        String(100), nullable=False, comment="API 키 별칭 (사용자 지정)"
    )
    key_prefix: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="API 키 접두사 (공개 표시용)"
    )
    key_hash: Mapped[str] = mapped_column(
        String(255), nullable=False, comment="암호화된 API 키 해시값"
    )
    permissions: Mapped[dict] = mapped_column(
        JSONB, default=dict, comment="API 권한 설정 (엔드포인트별)"
    )
    allowed_ips: Mapped[list[str]] = mapped_column(
        ARRAY(INET), comment="허용된 IP 주소 배열"
    )
    allowed_domains: Mapped[list[str]] = mapped_column(
        ARRAY(Text), comment="허용된 도메인 배열"
    )
    rate_limit: Mapped[int] = mapped_column(
        Integer, default=1000, comment="시간당 요청 제한"
    )
    last_used: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True), comment="마지막 사용 일시"
    )
    usage_count: Mapped[int] = mapped_column(Integer, default=0, comment="총 사용 횟수")
    expires_at: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True), comment="API 키 만료 일시"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, comment="API 키 활성 상태"
    )

    def __repr__(self) -> str:
        return f"<ApiKey(id={self.id}, owner_id={self.owner_id}, key_name={self.key_name})>"
