"""
사용자 프로필(user_profiles) Pydantic 스키마

user_profiles 테이블 구조에 맞는 입력/출력용 Pydantic 모델 정의
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-22
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class UserProfileBase(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    timezone: Optional[str] = "UTC"
    language: Optional[str] = "en"
    country_code: Optional[str] = None
    birth_date: Optional[datetime] = None
    occupation: Optional[str] = None


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileOut(UserProfileBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True
