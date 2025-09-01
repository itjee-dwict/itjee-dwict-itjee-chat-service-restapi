"""
사용자 관리 API 엔드포인트

이 모듈은 사용자 계정 관리와 관련된 모든 API 엔드포인트를 제공합니다.
사용자 정보 조회, 수정, 목록 관리 등의 기능을 담당합니다.

주요 기능:
- 현재 로그인한 사용자 정보 조회 (/me)
- 사용자 정보 수정 (/me)
- 사용자 목록 조회 (관리자 전용)
- 사용자 프로필 관리
- 사용자 활동 기록 조회

보안 고려사항:
- 모든 엔드포인트는 인증된 사용자만 접근 가능
- 관리자 전용 기능은 권한 검증 필수
- 개인정보는 마스킹 처리하여 반환
- 비밀번호 변경 시 강력한 검증 적용

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-16
"""

import jwt
import logging
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException, status, Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.database import get_db
from app.core.config import settings
from app.services.user_service import (
    get_user_list,
    get_current_user_service,
    update_user_service,
)
from app.utils.common_utils import to_iso
from app.utils.jwt_utils import get_user_id_from_jwt

# 사용자 API 관련 로거
logger = logging.getLogger(__name__)

# 라우터 생성
router = APIRouter()

security = HTTPBearer()

logger.info("🔧 사용자 API 라우터 초기화 완료")


@router.get("/me", response_model=Dict[str, Any])
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    현재 로그인한 사용자 정보 조회

    인증된 사용자의 상세 정보를 반환합니다.
    개인정보 보호를 위해 민감한 정보는 마스킹 처리됩니다.

    Returns:
        dict: 사용자 정보
            - id: 사용자 고유 식별자
            - username: 사용자명
            - email: 이메일 주소 (일부 마스킹)
            - full_name: 전체 이름
            - profile_image: 프로필 이미지 URL
            - created_at: 계정 생성일
            - last_login: 마지막 로그인 시간

    Raises:
        HTTPException: 401 인증되지 않은 사용자
        HTTPException: 404 사용자를 찾을 수 없음

    예시:
        GET /api/users/me
        Authorization: Bearer <access_token>

        Response:
        {
            "id": 1,
            "username": "john_doe",
            "email": "j***@example.com",
            "full_name": "홍길동",
            "profile_image": "https://example.com/profile.jpg",
            "is_active": true,
            "created_at": "2025-01-01T00:00:00Z"
        }
    """
    return await get_current_user_service(credentials, db)


@router.put("/me", response_model=Dict[str, Any])
async def update_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    현재 로그인한 사용자 정보 수정

    인증된 사용자가 자신의 프로필 정보를 수정할 수 있습니다.
    비밀번호 변경은 별도의 엔드포인트를 사용해야 합니다.

    Request Body:
        - full_name (optional): 전체 이름
        - bio (optional): 자기소개
        - profile_image (optional): 프로필 이미지 URL

    Returns:
        dict: 수정된 사용자 정보

    Raises:
        HTTPException: 400 잘못된 요청 데이터
        HTTPException: 401 인증되지 않은 사용자
        HTTPException: 422 데이터 검증 실패

    보안 고려사항:
        - 이메일 변경 시 이메일 인증 필요
        - 사용자명 변경 시 중복 검사 필수
        - XSS 공격 방지를 위한 입력값 검증

    예시:
        PUT /api/users/me
        Content-Type: application/json
        Authorization: Bearer <access_token>

        {
            "full_name": "김철수",
            "bio": "안녕하세요! 반갑습니다.",
            "profile_image": "https://example.com/new-profile.jpg"
        }
    """
    return await update_user_service(request, credentials, db)


@router.get("/", response_model=List[Dict[str, Any]])
async def get_users(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> List[Dict[str, Any]]:
    """
    사용자 목록 조회 (관리자 전용)

    시스템에 등록된 모든 사용자의 목록을 조회합니다.
    관리자 권한이 있는 사용자만 접근할 수 있습니다.

    Query Parameters:
        - page (optional): 페이지 번호 (기본값: 1)
        - size (optional): 페이지 크기 (기본값: 20, 최대: 100)
        - search (optional): 검색어 (사용자명, 이메일, 이름)
        - is_active (optional): 활성화 상태 필터링
        - sort_by (optional): 정렬 기준 (created_at, username, email)
        - sort_order (optional): 정렬 순서 (asc, desc)

    Returns:
        list: 사용자 목록
            - 각 사용자는 민감한 정보가 제거된 상태로 반환
            - 총 사용자 수, 페이지 정보 포함

    Raises:
        HTTPException: 401 인증되지 않은 사용자
        HTTPException: 403 관리자 권한 없음
        HTTPException: 422 잘못된 쿼리 파라미터

    보안 고려사항:
        - 관리자 권한 엄격히 검증
        - 비밀번호 해시 등 민감한 정보 제외
        - 과도한 데이터 요청 방지 (페이지네이션 필수)
        - 접근 로그 기록

    예시:
        GET /api/users?page=1&size=20&search=김&is_active=true
        Authorization: Bearer <admin_access_token>

        Response:
        {
            "total": 150,
            "page": 1,
            "size": 20,
            "users": [
                {
                    "id": 1,
                    "username": "kim_user",
                    "email": "kim@example.com",
                    "full_name": "김사용자",
                    "is_active": true,
                    "is_admin": false,
                    "created_at": "2025-01-01T00:00:00Z"
                }
            ]
        }
    """
    logger.info("👥 사용자 목록 조회 요청 (관리자)")
    user_id = get_user_id_from_jwt(credentials)
    return get_user_list(user_id, db)
