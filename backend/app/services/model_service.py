"""
AI 모델 서비스 레이어

AI 모델 관련 DB 접근 및 비즈니스 로직을 담당합니다.
ITJEE/DB 가이드라인을 준수하며, 모든 쿼리는 text()로 작성합니다.
"""

import logging
from typing import Any, Dict
from sqlalchemy.orm import Session
from sqlalchemy import text
import json
from uuid import UUID

logger = logging.getLogger(__name__)


def list_models(db: Session) -> list[Dict[str, Any]]:
    """
    활성화된 AI 모델 목록을 조회합니다.
    """
    logger.info("AI 모델 목록 조회 요청")
    sql = text(
        """
        SELECT 
            id, created_at, created_by, updated_at, updated_by,
            name, provider, version, model_type, max_tokens, max_context_length,
            is_streaming, is_function_calling, is_vision, input_cost, output_cost,
            capabilities, rate_limits, is_active
        FROM 
            ai_models
        WHERE 
            is_active = TRUE
        ORDER BY 
            name
        """
    )
    rows = db.execute(sql).mappings().fetchall()
    return [dict(row) for row in rows]


def create_model(
    db: Session,
    name: str,
    provider: str,
    version: str | None,
    model_type: str | None,
    max_tokens: int,
    max_context_length: int | None,
    is_streaming: bool,
    is_function_calling: bool,
    is_vision: bool,
    input_cost: float | None,
    output_cost: float | None,
    capabilities: dict,
    rate_limits: dict,
    created_by: str | None = None,
) -> Dict[str, Any]:
    """
    새로운 AI 모델을 생성합니다.
    """
    logger.info("AI 모델 생성 요청: name=%s, provider=%s", name, provider)
    sql = text(
        """
        INSERT INTO ai_models
            (name, provider, version, model_type, max_tokens, max_context_length, is_streaming, is_function_calling, is_vision, input_cost, output_cost, capabilities, rate_limits, created_by)
        VALUES
            (:name, :provider, :version, :model_type, :max_tokens, :max_context_length, :is_streaming, :is_function_calling, :is_vision, :input_cost, :output_cost, :capabilities, :rate_limits, :created_by)
        RETURNING id
        """
    )
    try:
        result = db.execute(
            sql,
            {
                "name": name,
                "provider": provider,
                "version": version,
                "model_type": model_type,
                "max_tokens": max_tokens,
                "max_context_length": max_context_length,
                "is_streaming": is_streaming,
                "is_function_calling": is_function_calling,
                "is_vision": is_vision,
                "input_cost": input_cost,
                "output_cost": output_cost,
                "capabilities": json.dumps(capabilities),
                "rate_limits": json.dumps(rate_limits),
                "created_by": created_by,
            },
        )
        db.commit()
        model_id = result.scalar()
        logger.info("AI 모델 생성 성공: id=%s", model_id)
        return {"id": str(model_id)}
    except Exception as e:
        db.rollback()
        logger.error("AI 모델 생성 실패: %s", e)
        raise


def delete_model(
    db: Session, model_id: UUID, soft_delete: bool = True
) -> Dict[str, Any]:
    """
    AI 모델 삭제(soft/hard delete).
    soft_delete=True면 is_active=False로 논리 삭제, False면 실제 삭제.
    """
    logger.info("AI 모델 삭제 요청: id=%s, soft_delete=%s", model_id, soft_delete)
    if soft_delete:
        sql = text(
            """
            UPDATE ai_models SET is_active = FALSE WHERE id = :model_id RETURNING id
            """
        )
    else:
        sql = text(
            """
            DELETE FROM ai_models WHERE id = :model_id RETURNING id
            """
        )
    try:
        result = db.execute(sql, {"model_id": str(model_id)})
        db.commit()
        if not result.scalar():
            logger.warning("AI 모델 삭제 실패: 존재하지 않음 id=%s", model_id)
            return {"id": str(model_id), "deleted": False}
        logger.info("AI 모델 삭제 성공: id=%s", model_id)
        return {"id": str(model_id), "deleted": True, "soft_delete": soft_delete}
    except Exception as e:
        db.rollback()
        logger.error("AI 모델 삭제 실패: %s", e)
        raise
