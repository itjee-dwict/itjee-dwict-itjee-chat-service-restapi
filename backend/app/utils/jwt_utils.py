"""
JWT 토큰 생성 유틸리티 모듈.

이 모듈은 액세스 토큰과 리프레시 토큰을 생성하는 함수들을 제공합니다.
토큰 만료 시간, 페이로드 구조, 서명 알고리즘 등은 보안 정책에 따라 관리됩니다.

주요 기능:
    - 액세스 토큰(JWT) 생성
    - 리프레시 토큰(JWT) 생성

사용 예시:
    >>> from app.utils.jwt_utils import create_access_token, create_refresh_token
    >>> token = create_access_token({"sub": "user_id"})

Author: ITJEE
Date: 2025-08-27
Version: 1.0
"""

import jwt
from datetime import datetime, timedelta, timezone
from app.core.config import settings
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials


def create_access_token(data: dict, expires_delta: int = 3600) -> str:
    """
    액세스 토큰(JWT)을 생성합니다.

    Args:
        data (dict): JWT 페이로드에 포함할 데이터.
        expires_delta (int): 토큰 만료 시간(초 단위, 기본 1시간).

    Returns:
        str: 생성된 JWT 액세스 토큰 문자열.
    """
    # 만료 시간 계산
    expire = datetime.now(timezone.utc) + timedelta(seconds=expires_delta)
    to_encode = data.copy()
    to_encode.update({"exp": expire})
    # JWT 토큰 생성
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt


def create_refresh_token(data: dict, expires_delta: int = 7 * 24 * 3600) -> str:
    """
    리프레시 토큰(JWT)을 생성합니다.

    Args:
        data (dict): JWT 페이로드에 포함할 데이터.
        expires_delta (int): 토큰 만료 시간(초 단위, 기본 7일).

    Returns:
        str: 생성된 JWT 리프레시 토큰 문자열.
    """
    # 만료 시간 계산
    expire = datetime.now(timezone.utc) + timedelta(seconds=expires_delta)
    to_encode = data.copy()
    to_encode.update({"exp": expire, "type": "refresh"})
    # JWT 토큰 생성
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt


def get_user_id_from_jwt(credentials: HTTPAuthorizationCredentials) -> str:
    """
    JWT 토큰에서 user_id(sub) 추출.
    """
    try:
        payload = jwt.decode(
            credentials.credentials, settings.SECRET_KEY, algorithms=["HS256"]
        )
        return payload.get("sub")
    except Exception:
        raise HTTPException(status_code=401, detail="유효하지 않은 인증 토큰입니다.")
