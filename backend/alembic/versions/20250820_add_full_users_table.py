"""
Alembic migration: users 테이블 구조를 요구사항에 맞게 생성
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


def upgrade():
    op.create_table(
        "users",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column(
            "created_at", sa.TIMESTAMP(), server_default=sa.text("now()"), nullable=True
        ),
        sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("updated_at", sa.TIMESTAMP(), nullable=True),
        sa.Column("updated_by", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("username", sa.String(100), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("password", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(200), nullable=True),
        sa.Column(
            "is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")
        ),
        sa.Column(
            "is_verified", sa.Boolean(), nullable=False, server_default=sa.text("false")
        ),
        sa.Column(
            "role", sa.String(20), nullable=False, server_default=sa.text("'develop'")
        ),
        sa.Column(
            "status", sa.String(20), nullable=False, server_default=sa.text("'pending'")
        ),
        sa.Column("avatar_url", sa.String(500), nullable=True),
        sa.Column("bio", sa.Text(), nullable=True),
        sa.Column("phone", sa.String(20), nullable=True),
        sa.Column("department", sa.String(100), nullable=True),
        sa.Column("position", sa.String(100), nullable=True),
        sa.Column("google_id", sa.String(100), nullable=True),
        sa.Column("github_id", sa.String(100), nullable=True),
        sa.Column("last_login", sa.TIMESTAMP(), nullable=True),
        sa.Column("last_active", sa.TIMESTAMP(), nullable=True),
        sa.Column("reset_password_token", sa.String(255), nullable=True),
        sa.Column("reset_password_expires", sa.TIMESTAMP(), nullable=True),
        sa.Column("email_verification_token", sa.String(255), nullable=True),
        sa.Column("email_verification_expires", sa.TIMESTAMP(), nullable=True),
        sa.Column("failed_login_attempts", sa.Integer(), nullable=True),
        sa.Column("lockout_end", sa.TIMESTAMP(), nullable=True),
        sa.Column("two_factor_secret", sa.String(255), nullable=True),
        sa.PrimaryKeyConstraint("id", name="pk_users"),
        sa.UniqueConstraint("email", name="ux_users__email"),
        sa.UniqueConstraint("username", name="ux_users__username"),
    )
    op.create_index(
        "ix_users__email_verification_token", "users", ["email_verification_token"]
    )
    op.create_index("ix_users__is_active", "users", ["is_active"])
    op.create_index("ix_users__is_verified", "users", ["is_verified"])
    op.create_index("ix_users__reset_password_token", "users", ["reset_password_token"])
    op.create_index("ix_users__role", "users", ["role"])
    op.create_index("ix_users__status", "users", ["status"])
    # 트리거는 수동으로 추가 필요 (PostgreSQL 함수)


def downgrade():
    op.drop_index("ix_users__status", table_name="users")
    op.drop_index("ix_users__role", table_name="users")
    op.drop_index("ix_users__reset_password_token", table_name="users")
    op.drop_index("ix_users__is_verified", table_name="users")
    op.drop_index("ix_users__is_active", table_name="users")
    op.drop_index("ix_users__email_verification_token", table_name="users")
    op.drop_table("users")
