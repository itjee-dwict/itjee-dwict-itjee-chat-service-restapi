"""
공통 유틸리티 함수 모음

날짜 포맷 등 전역적으로 사용하는 함수 정의.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-30
"""


def to_iso(dt) -> str | None:
    """
    datetime 객체를 ISO 포맷 문자열로 변환합니다.
    """
    if dt is None:
        return None
    try:
        return dt.isoformat()
    except Exception:
        return str(dt)
