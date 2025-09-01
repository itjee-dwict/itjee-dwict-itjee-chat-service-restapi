# 사전 정의된 챗봇 테이블 스키마 정보 (컬럼까지 포함)
CHAT_TABLE_SCHEMAS = {
    "users": [
        {"name": "id", "type": "Integer", "primary_key": True, "autoincrement": True},
        {
            "name": "username",
            "type": "String",
            "length": 64,
            "nullable": False,
            "unique": True,
        },
        {
            "name": "email",
            "type": "String",
            "length": 128,
            "nullable": False,
            "unique": True,
        },
        {"name": "password_hash", "type": "String", "length": 128, "nullable": False},
        {"name": "created_at", "type": "DateTime", "default": "now"},
        {"name": "updated_at", "type": "DateTime", "default": "now", "onupdate": "now"},
    ],
    "chats": [
        {"name": "id", "type": "Integer", "primary_key": True, "autoincrement": True},
        {"name": "user_id", "type": "Integer", "nullable": False},
        {"name": "message", "type": "Text", "nullable": False},
        {"name": "created_at", "type": "DateTime", "default": "now"},
    ],
    "sessions": [
        {"name": "id", "type": "Integer", "primary_key": True, "autoincrement": True},
        {"name": "user_id", "type": "Integer", "nullable": False},
        {"name": "status", "type": "String", "length": 32, "nullable": False},
        {"name": "started_at", "type": "DateTime", "default": "now"},
        {"name": "ended_at", "type": "DateTime"},
    ],
    # ... 나머지 테이블도 동일하게 정의 ...
}
