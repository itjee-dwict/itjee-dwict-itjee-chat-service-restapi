"""
인증/회원가입 서비스 레이어

- ITJEE 가이드라인: 한글 주석, 한글 docstring, 타입힌트, Optional 대신 X | None, import 정렬, 불필요한 else/return/pass 제거, 예외 구체화, f-string 미사용
- 사용자 회원가입, 로그인, 토큰 발급, 프로필 조인 등 인증 관련 서비스 함수 제공
"""

from typing import Any
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.models.user import User
from app.utils.jwt_utils import create_access_token, create_refresh_token
from app.utils.password_utils import hash_password, verify_password
import uuid
from app.utils.email_utils import send_email, EmailSendError
from app.core.config import settings


class RegistrationError(Exception):
    """
    회원가입 처리 중 발생하는 예외.
    """

    def __init__(
        self,
        code: str,
        message: str,
        field: str | None = None,
        original_exception: Exception | None = None,
    ):
        self.code = code
        self.message = message
        self.field = field
        self.original_exception = (
            str(original_exception) if original_exception else None
        )
        super().__init__(message)


class LoginError(Exception):
    """
    로그인 처리 중 발생하는 예외.
    """

    def __init__(self, code: str, message: str, field: str | None = None):
        self.code = code
        self.message = message
        self.field = field
        super().__init__(message)


def register_user(request_data: dict, db: Session, redis) -> dict[str, Any]:
    """
    신규 사용자 회원가입 서비스 로직.

    입력 데이터 검증, 이메일/사용자명 중복 확인, 비밀번호 해시화, 사용자 계정 생성, 이메일 인증 토큰 생성 및 발송을 처리합니다.
    """
    email = request_data.get("email")
    username = request_data.get("username")
    password = request_data.get("password")
    # 필수 입력값 검증
    if not email or not username or not password:
        raise RegistrationError(
            "missing_fields", "이메일, 사용자명, 비밀번호는 필수입니다."
        )
    # 이메일/사용자명 중복 확인
    if db.query(User).filter(User.email == email).first() is not None:
        raise RegistrationError(
            "email_exists", "이미 등록된 이메일입니다.", field="email"
        )
    if db.query(User).filter(User.username == username).first() is not None:
        raise RegistrationError(
            "username_exists", "이미 사용 중인 사용자명입니다.", field="username"
        )
    # 비밀번호 해시화
    password_hashed = hash_password(password)
    user = User(
        email=email,
        username=username,
        password=password_hashed,
        status="active",
    )
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except IntegrityError as exc:
        db.rollback()
        raise RegistrationError(
            "db_error",
            "회원가입 처리 중 DB 오류가 발생했습니다.",
            original_exception=exc,
        ) from exc

    # 이메일 인증 토큰 생성 및 발송
    try:
        # SMTP 설정값 필수 체크
        if (
            not settings.SMTP_HOST
            or not settings.SMTP_USERNAME
            or not settings.SMTP_PASSWORD
        ):
            raise RegistrationError(
                "smtp_config_missing",
                "이메일 발송 설정이 누락되었습니다. 관리자에게 문의하세요.",
            )
        # 토큰 생성 (UUID)
        token = str(uuid.uuid4())
        # Redis에 토큰 저장 (key: email_verify:{token}, value: user_id, 만료: 1시간)
        if redis is not None:
            redis.set(f"email_verify:{token}", str(user.id), ex=3600)
        # 인증 링크 생성
        verify_url = f"{settings.HOST}:{settings.PORT}/api/auth/verify-email/{token}"
        subject = "[AI Chat] 이메일 인증 안내"
        body = (
            f"안녕하세요, {username}님!<br>"
            "AI Chat 서비스 회원가입을 완료하려면 아래 링크를 클릭해 이메일 인증을 진행해주세요.<br><br>"
            f"<a href='{verify_url}'>{verify_url}</a><br><br>"
            "본 메일은 1시간 동안만 유효합니다. 인증 후 서비스를 이용하실 수 있습니다."
        )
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
        # 이메일 발송 실패 시 롤백 및 예외
        db.delete(user)
        db.commit()
        raise RegistrationError(
            "email_send_failed",
            "이메일 인증 메일 발송에 실패했습니다.",
            original_exception=e,
        )
    except Exception as e:
        db.delete(user)
        db.commit()
        raise RegistrationError(
            "email_send_failed",
            "이메일 인증 메일 발송 중 알 수 없는 오류가 발생했습니다.",
            original_exception=e,
        )

    return {
        "message": "회원가입이 완료되었습니다. 이메일을 확인하여 계정을 활성화해주세요.",
        "user_id": user.id,
        "email": user.email,
        "activation_required": True,
    }


def login_user(request_data: dict, db: Session, redis) -> dict[str, Any]:
    """
    사용자 로그인 서비스 로직.

    입력 데이터 검증, 사용자 존재 확인, 비밀번호 검증, 계정 상태 확인, JWT 토큰 생성, 세션 저장, 로그인 기록 저장, 프로필/권한 조인 등 처리.
    """

    email = request_data.get("email")
    password_input = request_data.get("password")

    if not email or not password_input:
        raise LoginError("missing_fields", "이메일과 비밀번호는 필수입니다.")

    # SQL 텍스트 쿼리로 사용자 조회
    user_sql = text(
        """
        SELECT * FROM users WHERE email = :email LIMIT 1
        """
    )
    user_row = db.execute(user_sql, {"email": email}).mappings().fetchone()
    if user_row is None:
        raise LoginError(
            "invalid_credentials", "이메일 또는 비밀번호가 올바르지 않습니다."
        )
    # user_row는 dict-like 객체
    password = user_row.get("password")

    if password is None or not verify_password(password_input, password):
        raise LoginError(
            "invalid_credentials", "이메일 또는 비밀번호가 올바르지 않습니다."
        )

    # 계정 상태(status) 확인
    if user_row.get("status", "active") != "active":
        raise LoginError(
            "inactive_account", "비활성화된 계정입니다. 이메일 인증을 완료해주세요."
        )

    # JWT 토큰 생성 (role은 첫 번째 역할 또는 None)
    # roles 조회 (user_role 테이블 조인)
    roles_sql = text(
        """
        SELECT 
            bb.name as role_name
        FROM 
            user_roles aa
        INNER JOIN 
            roles bb ON aa.role_id = bb.id
        WHERE 
            aa.user_id = :user_id
        """
    )
    roles_result = db.execute(roles_sql, {"user_id": str(user_row["id"])}).fetchall()
    role_names = [r[0] for r in roles_result] if roles_result else []
    payload = {
        "sub": str(user_row["id"]),
        "email": user_row["email"],
        "username": user_row["username"],
        "role": role_names[0] if role_names else None,
        "roles": role_names,
    }
    access_token = create_access_token(payload)
    refresh_token = create_refresh_token(payload)
    # 세션 정보 Redis에 저장
    if redis is not None:
        redis.set(f"user_session:{user_row['id']}", access_token, ex=3600)
    # 로그인 기록 저장 (예: last_login 업데이트)
    last_login_sql = text(
        """
        UPDATE users SET last_login = NOW() WHERE id = :user_id
        """
    )
    db.execute(last_login_sql, {"user_id": user_row["id"]})
    db.commit()
    # user_profiles 조인 (SQL 텍스트 쿼리)
    profile_sql = text(
        """
        SELECT
            * 
        FROM
            user_profiles 
        WHERE
            user_id = :user_id
        LIMIT 1
        """
    )
    profile_row = (
        db.execute(profile_sql, {"user_id": str(user_row["id"])}).mappings().fetchone()
    )
    profile_dict = None
    if profile_row is not None:
        profile_dict = {
            "full_name": profile_row.get("full_name"),
            "profile_image": profile_row.get("profile_image"),
            "bio": profile_row.get("bio"),
            "timezone": profile_row.get("timezone"),
            "language": profile_row.get("language"),
            "country_code": profile_row.get("country_code"),
            "birth_date": (
                str(profile_row.get("birth_date"))
                if profile_row.get("birth_date") is not None
                else None
            ),
            "occupation": profile_row.get("occupation"),
        }
    return {
        "message": "로그인 성공",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": 3600,
        "user": {
            "id": user_row["id"],
            "email": user_row["email"],
            "username": user_row["username"],
            "role": role_names[0] if role_names else None,
            "roles": role_names,
            "status": user_row["status"],
            "last_login": (
                str(user_row.get("last_login"))
                if user_row.get("last_login") is not None
                else None
            ),
            "is_verified": user_row.get("is_verified"),
            "phone": user_row.get("phone"),
            "created_at": str(user_row.get("created_at")),
            "updated_at": (
                str(user_row.get("updated_at"))
                if user_row.get("updated_at") is not None
                else None
            ),
            "deleted_at": (
                str(user_row.get("deleted_at"))
                if user_row.get("deleted_at") is not None
                else None
            ),
            "profile": profile_dict,
        },
    }
