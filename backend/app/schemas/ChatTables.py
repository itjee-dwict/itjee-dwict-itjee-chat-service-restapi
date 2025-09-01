"""
채팅 테이블 정보/목록 응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel
from typing import List


class ChatTableInfo(BaseModel):
    """
    단일 채팅 테이블 정보 스키마.
    """

    table_name: str | None = None
    desc: str | None = ""
    exists: bool | None = True
    rows: int | None = 0
    columns: int | None = None
    updated: str | None = None
    order: int | None = None


class ChatTablesResponse(BaseModel):
    """
    채팅 테이블 목록 응답 스키마.
    """

    tables: List[ChatTableInfo]
    total: int
    is_mock: bool | None = False
