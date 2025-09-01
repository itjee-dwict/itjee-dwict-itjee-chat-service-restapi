"""
이메일 발송 유틸리티 모듈

- SMTP를 이용한 인증/알림 메일 발송 함수 제공
- ITJEE 가이드라인: 한글 주석, 한글 docstring, 타입힌트, 예외 구체화, import 정렬
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


class EmailSendError(Exception):
    """
    이메일 발송 중 발생하는 예외.
    """

    def __init__(self, message: str, original_exception: Exception | None = None):
        self.message = message
        self.original_exception = (
            str(original_exception) if original_exception else None
        )
        super().__init__(message)


def send_email(
    to_email: str,
    subject: str,
    body: str,
    smtp_host: str,
    smtp_port: int,
    smtp_user: str,
    smtp_password: str,
    from_email: str | None = None,
    is_html: bool = False,
) -> None:
    """
    SMTP를 이용해 이메일을 발송합니다.

    Args:
        to_email (str): 수신자 이메일 주소.
        subject (str): 메일 제목.
        body (str): 메일 본문.
        smtp_host (str): SMTP 서버 호스트.
        smtp_port (int): SMTP 서버 포트.
        smtp_user (str): SMTP 로그인 계정.
        smtp_password (str): SMTP 로그인 비밀번호.
        from_email (str | None): 발신자 이메일 주소 (기본값: smtp_user).
        is_html (bool): HTML 메일 여부.

    Raises:
        EmailSendError: 이메일 발송 실패 시 발생.
    """
    msg = MIMEMultipart()
    msg["From"] = from_email or smtp_user
    msg["To"] = to_email
    msg["Subject"] = subject
    mime = MIMEText(body, "html" if is_html else "plain", "utf-8")
    msg.attach(mime)
    try:
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.sendmail(msg["From"], [to_email], msg.as_string())
    except Exception as e:
        raise EmailSendError("이메일 발송에 실패했습니다.", e) from e
