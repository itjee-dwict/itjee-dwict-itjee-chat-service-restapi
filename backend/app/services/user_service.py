"""
사용자 서비스 레이어

이 모듈은 사용자 관련 DB/비즈니스 로직을 제공합니다.
관리자 권한 검증, 사용자 목록 조회 등 주요 기능을 담당합니다.

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-30
"""

import logging
from typing import Any, Dict, List
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.utils.jwt_utils import get_user_id_from_jwt
from app.utils.common_utils import to_iso

logger = logging.getLogger(__name__)


def get_user_list(user_id: str, db: Session) -> List[Dict[str, Any]]:
    """
    RBAC 기반 관리자 권한 검증 및 사용자 목록 조회 서비스 함수.

    roles, permissions, role_permissions, user_roles 테이블을 활용하여
    'admin' 권한이 있는 경우에만 전체 사용자 목록을 반환합니다.

    Args:
        user_id (str): 요청자(관리자) 사용자 ID.
        db (Session): 데이터베이스 세션.

    Returns:
        List[Dict[str, Any]]: 사용자 목록.

    Raises:
        HTTPException: 권한 없음 또는 DB 오류.
    """
    try:
        logger.info("👥 [서비스] 사용자 목록 조회 요청 (RBAC 관리자)")
        # 1. 요청자의 role_id 목록 조회
        user_roles_sql = text(
            """
            SELECT role_id FROM user_roles WHERE user_id = :user_id
            """
        )
        user_roles_rows = db.execute(user_roles_sql, {"user_id": user_id}).fetchall()
        role_ids = [row[0] for row in user_roles_rows]
        if not role_ids:
            raise HTTPException(status_code=403, detail="권한이 없습니다. (역할 없음)")

        # 2. role_permissions, permissions 테이블 조인하여 'admin' 권한 보유 여부 확인
        admin_perm_sql = text(
            """
            SELECT 1
            FROM role_permissions rp
            JOIN permissions p ON rp.permission_id = p.id
            WHERE rp.role_id IN :role_ids
            AND p.name = 'admin'
            LIMIT 1
            """
        )
        is_admin = db.execute(admin_perm_sql, {"role_ids": tuple(role_ids)}).fetchone()
        if not is_admin:
            raise HTTPException(status_code=403, detail="관리자 권한이 필요합니다.")

        # 3. 전체 사용자 목록 조회
        users_sql = text("SELECT * FROM users")
        users_rows = db.execute(users_sql).mappings().fetchall()
        result = []
        for u in users_rows:
            # 4. 각 사용자의 role_id 목록 조회
            u_roles_sql = text("SELECT role_id FROM user_roles WHERE user_id = :uid")
            u_roles_rows = db.execute(u_roles_sql, {"uid": u["id"]}).fetchall()
            u_role_ids = [row[0] for row in u_roles_rows]
            # 5. 각 사용자의 role이 admin 권한을 갖는지 판별
            u_admin_perm_sql = text(
                """
                SELECT 1
                FROM role_permissions rp
                JOIN permissions p ON rp.permission_id = p.id
                WHERE rp.role_id IN :role_ids
                AND p.name = 'admin'
                LIMIT 1
                """
            )
            u_is_admin = (
                db.execute(u_admin_perm_sql, {"role_ids": tuple(u_role_ids)}).fetchone()
                is not None
            )
            result.append(
                {
                    "id": str(u["id"]),
                    "username": u["username"],
                    "email": u["email"],
                    "full_name": None,  # 프로필 조인 생략(성능)
                    "is_active": u["status"] == "active",
                    "is_admin": u_is_admin,
                    "created_at": (
                        u["created_at"].isoformat() if u["created_at"] else None
                    ),
                }
            )
        logger.debug("📋 [서비스] 사용자 목록 조회 성공 (RBAC)")
        return result
    except HTTPException as e:
        raise
    except Exception as e:
        logger.error("❌ [서비스] 사용자 목록 조회 실패(RBAC): %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="사용자 목록을 조회하는 중 오류가 발생했습니다 (RBAC)",
        ) from e


def mask_email(email: str) -> str:
    """
    이메일 주소를 마스킹 처리합니다.
    """
    if not email or "@" not in email:
        return email
    name, domain = email.split("@", 1)
    return name[0] + "***@" + domain


async def get_current_user_service(credentials, db) -> Dict[str, Any]:
    """
    현재 로그인한 사용자 정보 조회 서비스 함수.
    인증된 사용자의 상세 정보를 반환합니다.
    개인정보 보호를 위해 민감한 정보는 마스킹 처리됩니다.
    """
    try:
        logger.info("👤 [서비스] 현재 사용자 정보 조회 요청")
        user_id = get_user_id_from_jwt(credentials)
        user_sql = text("SELECT * FROM users WHERE id = :id LIMIT 1")
        user_row = db.execute(user_sql, {"id": user_id}).mappings().fetchone()
        if not user_row:
            raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
        profile_sql = text(
            "SELECT * FROM user_profiles WHERE user_id = :user_id LIMIT 1"
        )
        profile_row = (
            db.execute(profile_sql, {"user_id": user_id}).mappings().fetchone()
        )
        user_dict = {
            "id": str(user_row["id"]),
            "username": user_row["username"],
            "email": mask_email(user_row["email"]),
            "full_name": profile_row["full_name"] if profile_row else None,
            "profile_image": profile_row["profile_image"] if profile_row else None,
            "is_active": user_row["status"] == "active",
            "created_at": to_iso(user_row["created_at"]),
            "last_login": to_iso(user_row["last_login"]),
        }
        logger.debug("📊 [서비스] 사용자 정보 조회 성공")
        return user_dict
    except HTTPException as e:
        raise
    except Exception as e:
        logger.error("❌ [서비스] 현재 사용자 정보 조회 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="사용자 정보를 조회하는 중 오류가 발생했습니다",
        )


async def update_user_service(request, credentials, db) -> Dict[str, Any]:
    """
    현재 로그인한 사용자 정보 수정 서비스 함수.
    인증된 사용자가 자신의 프로필 정보를 수정할 수 있습니다.
    비밀번호 변경은 별도의 엔드포인트를 사용해야 합니다.
    """
    try:
        logger.info("✏️ [서비스] 사용자 정보 수정 요청")
        user_id = get_user_id_from_jwt(credentials)
        user_sql = text("SELECT * FROM users WHERE id = :id LIMIT 1")
        user_row = db.execute(user_sql, {"id": user_id}).mappings().fetchone()
        if not user_row:
            raise HTTPException(status_code=401, detail="인증되지 않은 사용자입니다.")
        body = await request.json()
        full_name = body.get("full_name")
        bio = body.get("bio")
        profile_image = body.get("profile_image")
        if full_name is not None and len(full_name) > 50:
            raise HTTPException(status_code=422, detail="이름은 50자 이하여야 합니다.")
        if bio is not None and len(bio) > 200:
            raise HTTPException(
                status_code=422, detail="자기소개는 200자 이하여야 합니다."
            )
        profile_sql = text(
            "SELECT * FROM user_profiles WHERE user_id = :user_id LIMIT 1"
        )
        profile_row = (
            db.execute(profile_sql, {"user_id": user_id}).mappings().fetchone()
        )
        if not profile_row:
            insert_sql = text(
                """
                INSERT INTO user_profiles 
                (
                    user_id, full_name, bio, profile_image
                ) 
                VALUES 
                (
                    :user_id, :full_name, :bio, :profile_image
                )
                """
            )
            db.execute(
                insert_sql,
                {
                    "user_id": user_id,
                    "full_name": full_name or "",
                    "bio": bio or "",
                    "profile_image": profile_image or "",
                },
            )
        else:
            update_sql = text(
                """
                UPDATE 
                    user_profiles 
                SET full_name = :full_name, 
                    bio = :bio, 
                    profile_image = :profile_image 
                WHERE 
                    user_id = :user_id
                """
            )
            db.execute(
                update_sql,
                {
                    "user_id": user_id,
                    "full_name": full_name or profile_row["full_name"],
                    "bio": bio or profile_row["bio"],
                    "profile_image": profile_image or profile_row["profile_image"],
                },
            )
        db.commit()
        profile_row = (
            db.execute(profile_sql, {"user_id": user_id}).mappings().fetchone()
        )
        logger.debug("📝 [서비스] 사용자 정보 수정 성공")
        return {
            "id": str(user_row["id"]),
            "username": user_row["username"],
            "email": user_row["email"],
            "full_name": profile_row["full_name"] if profile_row else None,
            "bio": profile_row["bio"] if profile_row else None,
            "profile_image": profile_row["profile_image"] if profile_row else None,
            "is_active": user_row["status"] == "active",
            "created_at": to_iso(user_row["created_at"]),
            "last_login": to_iso(user_row["last_login"]),
        }
    except HTTPException as e:
        raise
    except Exception as e:
        logger.error("❌ [서비스] 사용자 정보 수정 실패: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="사용자 정보를 수정하는 중 오류가 발생했습니다",
        )
