"""
사용자 관련 Pydantic 스키마 정의
- ITJEE 가이드라인: 한글 주석, UTF-8 인코딩
"""

from pydantic import BaseModel, EmailStr, constr
from typing import Optional
from uuid import UUID
from datetime import datetime


class UserCreate(BaseModel):
    """회원가입 요청 스키마"""

    username: constr(min_length=2, max_length=50)
    password: constr(min_length=8)
    email: EmailStr
    phone: Optional[str] = None


class UserLogin(BaseModel):
    """로그인 요청 스키마"""

    email: EmailStr
    password: str


class UserOut(BaseModel):
    """사용자 정보 응답 스키마"""

    id: Optional[UUID]
    username: str
    email: EmailStr
    phone: Optional[str]
    is_verified: Optional[bool] = False
    status: Optional[str] = "active"
    last_login: Optional[datetime]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        orm_mode = True
