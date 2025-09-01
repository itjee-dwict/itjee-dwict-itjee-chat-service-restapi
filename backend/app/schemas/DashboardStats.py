"""
대시보드 통계 응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel


class DashboardStats(BaseModel):
    """
    대시보드 통계 응답 스키마.
    """

    total_users: int
    active_users_today: int
    total_messages: int
    messages_today: int
    active_sessions: int
    server_uptime: str
    system_health: str
