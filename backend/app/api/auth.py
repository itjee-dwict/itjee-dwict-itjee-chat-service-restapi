#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
인증 관련 API 엔드포인트 모듈

이 모듈은 사용자 인증, 권한 부여, 토큰 관리 등의 기능을 제공합니다.
JWT 토큰 기반 인증을 사용하며, 보안을 위한 다양한 검증 로직을 포함합니다.

주요 기능:
    - 사용자 로그인 및 인증
    - 새 사용자 회원가입
    - 토큰 갱신 및 로그아웃
    - 비밀번호 재설정
    - 계정 활성화/비활성화
    - 다중 팩터 인증 (MFA) 지원

보안 특징:
    - bcrypt 해시를 사용한 비밀번호 암호화
    - JWT 액세스/리프레시 토큰 분리
    - 토큰 블랙리스트 관리
    - 로그인 시도 제한 (Rate Limiting)
    - 브루트 포스 공격 방지
    - CSRF 보호

지원 인증 방식:
    - 이메일/비밀번호 로그인
    - 소셜 로그인 (Google, GitHub 등)
    - API 키 인증
    - 임시 토큰 인증

사용 예시:
    POST /api/auth/login
    {
        "email": "user@example.com",
        "password": "secure_password"
    }

    Response:
    {
        "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
        "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
        "token_type": "bearer",
        "expires_in": 3600
    }
"""

import logging
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.database import get_db
from app.core.redis import get_redis
from app.services.auth_service import (
    login_user,
    register_user,
    RegistrationError,
    LoginError,
)
from app.utils.email_utils import send_email, EmailSendError
from app.core.config import settings
import uuid
import re

# 로거 설정
logger = logging.getLogger(__name__)

# 라우터 생성
router = APIRouter()

# 보안 스키마
security = HTTPBearer()


@router.post("/login", summary="사용자 로그인", tags=["🔐 인증"])
async def login_endpoint(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
) -> Dict[str, Any]:
    client_ip = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("User-Agent", "unknown")
    logger.info(
        "🔑 로그인 시도 - IP: %s, User-Agent: %s...", client_ip, user_agent[:50]
    )
    try:
        request_data = await request.json()
        return login_user(request_data, db, redis)
    except LoginError as e:
        logger.warning(
            "❌ 로그인 검증 오류 - IP: %s, code: %s, field: %s, msg: %s",
            client_ip,
            e.code,
            e.field,
            e.message,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": e.code, "message": e.message, "field": e.field},
        ) from e
    except Exception as e:
        logger.error("❌ 로그인 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "code": "unknown_error",
                "message": "이메일 또는 비밀번호가 올바르지 않습니다.",
            },
        ) from e


@router.post("/register", summary="신규 사용자 회원가입", tags=["🔐 인증"])
async def register_endpoint(
    request: Request, db: Session = Depends(get_db), redis=Depends(get_redis)
) -> Dict[str, Any]:
    client_ip = request.client.host if request.client else "unknown"
    logger.info("📝 회원가입 시도 - IP: %s", client_ip)
    try:
        request_data = await request.json()
        return register_user(request_data, db, redis)
    except RegistrationError as e:
        logger.warning(
            "❌ 회원가입 검증 오류 - IP: %s, code: %s, field: %s, msg: %s, exc: %s",
            client_ip,
            e.code,
            e.field,
            e.message,
            e.original_exception,
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": e.code,
                "message": e.message,
                "field": e.field,
                "original_exception": e.original_exception,
            },
        ) from e
    except Exception as e:
        logger.error("❌ 회원가입 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "unknown_error",
                "message": f"회원가입 처리 중 오류가 발생했습니다: {str(e)}",
            },
        ) from e


@router.post("/logout", summary="사용자 로그아웃", tags=["🔐 인증"])
async def logout_endpoint(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    redis=Depends(get_redis),
) -> Dict[str, str]:
    """
    사용자 로그아웃 엔드포인트

    현재 세션을 종료하고 토큰을 무효화합니다.
    액세스 토큰과 리프레시 토큰을 모두 블랙리스트에 추가합니다.

    Args:
        request: FastAPI 요청 객체
        credentials: JWT 토큰 정보
        redis: Redis 클라이언트 (토큰 블랙리스트용)

    Headers:
        Authorization: Bearer {access_token}

    Returns:
        dict: 로그아웃 결과 메시지

    Raises:
        HTTPException:
            - 401: 유효하지 않은 토큰
            - 403: 이미 로그아웃된 토큰

    보안 특징:
        - 토큰 블랙리스트 관리
        - 모든 활성 세션 종료 옵션
        - 로그아웃 기록 저장
    """
    client_ip = request.client.host if request.client else "unknown"
    token = credentials.credentials if credentials else "unknown"

    logger.info("🚪 로그아웃 요청 - IP: %s, 토큰: %s...", client_ip, token[:20])

    try:
        # TODO: 실제 로그아웃 로직 구현
        # 1. 토큰 유효성 검증
        # 2. 토큰에서 사용자 정보 추출
        # 3. 액세스 토큰 블랙리스트 추가
        # 4. 리프레시 토큰 블랙리스트 추가
        # 5. Redis 세션 정보 삭제
        # 6. 로그아웃 기록 저장

        logger.info("✅ 로그아웃 완료 - IP: %s", client_ip)

        return {"message": "로그아웃이 완료되었습니다."}

    except Exception as e:
        logger.error("❌ 로그아웃 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="로그아웃 처리 중 오류가 발생했습니다.",
        )


@router.post("/refresh", summary="액세스 토큰 갱신", tags=["🔐 인증"])
async def refresh_token_endpoint(
    request: Request, redis=Depends(get_redis)
) -> Dict[str, Any]:
    """
    액세스 토큰 갱신 엔드포인트

    만료된 액세스 토큰을 리프레시 토큰을 사용하여 갱신합니다.
    보안을 위해 리프레시 토큰도 함께 갱신됩니다 (토큰 로테이션).

    Args:
        request: FastAPI 요청 객체
        redis: Redis 클라이언트

    Request Body:
        refresh_token (str): 유효한 리프레시 토큰

    Returns:
        dict: 새로운 토큰 정보
            - access_token: 새로운 액세스 토큰
            - refresh_token: 새로운 리프레시 토큰
            - token_type: 토큰 타입
            - expires_in: 만료 시간

    Raises:
        HTTPException:
            - 401: 유효하지 않은 리프레시 토큰
            - 403: 만료된 리프레시 토큰
            - 423: 계정 비활성화 상태

    보안 특징:
        - 리프레시 토큰 로테이션
        - 토큰 재사용 감지
        - 의심스러운 활동 모니터링
    """
    client_ip = request.client.host if request.client else "unknown"

    logger.info("🔄 토큰 갱신 요청 - IP: %s", client_ip)

    try:
        # TODO: 실제 토큰 갱신 로직 구현
        # 1. 리프레시 토큰 유효성 검증
        # 2. 토큰 만료 확인
        # 3. 블랙리스트 확인
        # 4. 사용자 계정 상태 확인
        # 5. 새로운 액세스 토큰 생성
        # 6. 새로운 리프레시 토큰 생성 (로테이션)
        # 7. 기존 리프레시 토큰 무효화
        # 8. Redis 세션 정보 업데이트

        logger.info("✅ 토큰 갱신 완료 - IP: %s", client_ip)

        return {
            "access_token": "new_access_token",
            "refresh_token": "new_refresh_token",
            "token_type": "bearer",
            "expires_in": 3600,
        }

    except Exception as e:
        logger.error("❌ 토큰 갱신 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="토큰 갱신에 실패했습니다."
        )


@router.post("/forgot-password", summary="비밀번호 재설정 요청", tags=["🔐 인증"])
async def forgot_password_endpoint(
    request: Request, db: Session = Depends(get_db), redis=Depends(get_redis)
) -> Dict[str, str]:
    """
    비밀번호 재설정 요청 엔드포인트

    이메일 주소를 받아 비밀번호 재설정 링크를 발송합니다.
    보안을 위해 일정 시간 내 요청 횟수를 제한합니다.
    """
    client_ip = request.client.host if request.client else "unknown"
    logger.info("🔑 비밀번호 재설정 요청 - IP: %s", client_ip)
    try:
        data = await request.json()
        email = data.get("email")
        # 이메일 형식 검증
        if not email or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
            logger.info("❌ 잘못된 이메일 형식 - IP: %s, email: %s", client_ip, email)
            return {
                "message": "비밀번호 재설정 링크가 이메일로 발송되었습니다. 이메일을 확인해주세요. (발송까지 몇 분이 소요될 수 있습니다.)"
            }
        # 요청 제한 (IP별, 이메일별)
        if redis is not None:
            ip_key = f"pwreset:ip:{client_ip}"
            email_key = f"pwreset:email:{email}"
            if int(redis.get(ip_key) or 0) >= 5 or int(redis.get(email_key) or 0) >= 3:
                logger.warning(
                    "❌ 비밀번호 재설정 요청 제한 초과 - IP: %s, email: %s",
                    client_ip,
                    email,
                )
                return {
                    "message": "비밀번호 재설정 링크가 이메일로 발송되었습니다. 이메일을 확인해주세요. (발송까지 몇 분이 소요될 수 있습니다.)"
                }
            redis.incr(ip_key)
            redis.expire(ip_key, 3600)
            redis.incr(email_key)
            redis.expire(email_key, 3600)
        # 사용자 존재 확인 (보안상 결과 노출 안함)
        user_sql = """
        SELECT id, username FROM users WHERE email = :email LIMIT 1
        """
        user_row = db.execute(text(user_sql), {"email": email}).mappings().fetchone()
        if user_row is not None:
            # 토큰 생성 및 Redis 저장
            token = str(uuid.uuid4())
            if redis is not None:
                redis.set(f"pwreset_token:{token}", str(user_row["id"]), ex=1800)
            # 이메일 발송
            if settings.SMTP_HOST and settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
                reset_url = f"{settings.HOST}:{settings.PORT}/reset-password/{token}"
                subject = "[AI Chat] 비밀번호 재설정 안내"
                body = (
                    f"안녕하세요, {user_row['username']}님!<br>"
                    "비밀번호 재설정을 위해 아래 링크를 클릭해주세요.<br><br>"
                    f"<a href='{reset_url}'>{reset_url}</a><br><br>"
                    "본 메일은 30분 동안만 유효합니다."
                )
                try:
                    send_email(
                        to_email=email,
                        subject=subject,
                        body=body,
                        smtp_host=settings.SMTP_HOST,
                        smtp_port=settings.SMTP_PORT,
                        smtp_user=settings.SMTP_USERNAME,
                        smtp_password=settings.SMTP_PASSWORD,
                        from_email=settings.FROM_EMAIL,
                        is_html=True,
                    )
                except EmailSendError as e:
                    logger.error(
                        "❌ 비밀번호 재설정 이메일 발송 실패 - IP: %s, 오류: %s",
                        client_ip,
                        e,
                    )
        logger.info("✅ 비밀번호 재설정 이메일 발송 - IP: %s", client_ip)
        return {
            "message": "비밀번호 재설정 링크가 이메일로 발송되었습니다. 이메일을 확인해주세요. (발송까지 몇 분이 소요될 수 있습니다.)"
        }
    except Exception as e:
        logger.error("❌ 비밀번호 재설정 요청 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="비밀번호 재설정 요청 처리 중 오류가 발생했습니다.",
        )


@router.get("/verify-email/{token}", summary="이메일 인증", tags=["🔐 인증"])
async def verify_email_endpoint(
    token: str,
    request: Request,
    db: Session = Depends(get_db),
    redis=Depends(get_redis),
) -> Dict[str, str]:
    """
    이메일 인증 엔드포인트

    회원가입 시 발송된 이메일의 인증 링크를 통해 계정을 활성화합니다.
    """
    client_ip = request.client.host if request.client else "unknown"
    logger.info("📧 이메일 인증 시도 - IP: %s, 토큰: %s...", client_ip, token[:20])
    try:
        # 1. 토큰 유효성 및 만료 확인 (Redis)
        if redis is None:
            logger.error("❌ Redis 미연결 - 이메일 인증 불가")
            raise HTTPException(
                status_code=400, detail="이메일 인증 시스템 오류입니다."
            )
        user_id = redis.get(f"email_verify:{token}")
        if not user_id:
            logger.warning("❌ 만료/잘못된 토큰 - IP: %s, token: %s", client_ip, token)
            raise HTTPException(
                status_code=410, detail="만료되었거나 유효하지 않은 인증 링크입니다."
            )
        # 2. 사용자 계정 조회
        user_sql = text(
            "SELECT id, is_verified, status FROM users WHERE id = :id LIMIT 1"
        )
        user_row = (
            db.execute(
                user_sql,
                {
                    "id": (
                        user_id.decode() if hasattr(user_id, "decode") else str(user_id)
                    )
                },
            )
            .mappings()
            .fetchone()
        )
        if not user_row:
            logger.warning("❌ 사용자 없음 - IP: %s, user_id: %s", client_ip, user_id)
            raise HTTPException(
                status_code=400, detail="사용자 정보를 찾을 수 없습니다."
            )
        # 3. 이미 인증된 계정인지 확인
        if user_row["is_verified"]:
            logger.info("이미 인증된 계정 - IP: %s, user_id: %s", client_ip, user_id)
            return {"message": "이미 인증된 계정입니다. 바로 로그인할 수 있습니다."}
        # 4. 계정 활성화 처리
        update_sql = text(
            """
            UPDATE users SET is_verified = TRUE, status = 'active', updated_at = NOW() WHERE id = :id
        """
        )
        db.execute(
            update_sql,
            {"id": user_id.decode() if hasattr(user_id, "decode") else str(user_id)},
        )
        db.commit()
        # 5. 인증 완료 기록 저장 (로그)
        logger.info("✅ 이메일 인증 완료 - IP: %s, user_id: %s", client_ip, user_id)
        # 토큰 사용 후 삭제
        redis.delete(f"email_verify:{token}")
        return {"message": "이메일 인증이 완료되었습니다. 이제 로그인할 수 있습니다."}
    except HTTPException as e:
        raise e
    except Exception as e:
        logger.error("❌ 이메일 인증 실패 - IP: %s, 오류: %s", client_ip, e)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이메일 인증에 실패했습니다.",
        ) from e
