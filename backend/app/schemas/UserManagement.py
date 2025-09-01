"""
사용자 관리 응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel
from typing import Any, Dict, List


class UserManagementResponse(BaseModel):
    """
    사용자 관리 응답 스키마.
    """

    users: List[Dict[str, Any]]
    total_count: int
    page: int
    size: int
    filters_applied: Dict[str, Any]
