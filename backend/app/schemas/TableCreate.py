"""
테이블 생성 요청/응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel
from typing import Any, List


class TableCreateRequest(BaseModel):
    """
    채팅 테이블 생성 요청 스키마.
    """

    tables: List[dict]


class TableCreateResponse(BaseModel):
    """
    테이블 생성 결과 응답 스키마.
    """

    success: bool
    message: str | None = None
    created_tables: List[str] = []
