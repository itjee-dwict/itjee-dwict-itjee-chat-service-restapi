"""
분석 데이터 응답 스키마

작성자: AI Chat Service Team
최종 수정일: 2025-08-30
"""

from pydantic import BaseModel
from typing import Any, Dict, List


class AnalyticsData(BaseModel):
    """
    통계/분석 데이터 응답 스키마.
    """

    time_period: str
    user_activity: Dict[str, int]
    message_volume: Dict[str, int]
    popular_features: List[Dict[str, Any]]
    error_rates: Dict[str, float]
    performance_metrics: Dict[str, float]
