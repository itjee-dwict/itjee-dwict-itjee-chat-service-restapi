"""
DB 연결 테스트 요청/응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel
from typing import Any


class DbTestRequest(BaseModel):
    """
    DB 연결 테스트 요청 스키마.
    """

    dbms: str  # 'postgresql', 'mysql', 'mssql'
    conn_str: str


class DbTestResponse(BaseModel):
    """
    DB 연결 테스트 결과 응답 스키마.
    """

    success: bool
    message: str | None = None
