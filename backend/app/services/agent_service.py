"""
에이전트 서비스 레이어

에이전트 관련 DB 접근 및 비즈니스 로직을 담당합니다.
ITJEE/DB 가이드라인을 준수하며, 모든 쿼리는 text()로 작성합니다.
"""

import logging
from typing import Any, Dict
from sqlalchemy.orm import Session
from sqlalchemy import text
import json
from uuid import UUID

logger = logging.getLogger(__name__)


def list_agents(db: Session) -> list[Dict[str, Any]]:
    """
    활성화된 에이전트 목록을 조회합니다.
    """
    logger.info("에이전트 목록 조회 요청")
    sql = text(
        """
        SELECT 
            id, created_at, created_by, updated_at, updated_by,
            name, description, is_active, order_by
        FROM 
            ai_agents
        WHERE
            is_active = TRUE
        ORDER BY 
            order_by, name
        """
    )
    rows = db.execute(sql).mappings().fetchall()
    return [dict(row) for row in rows]


def create_agent(
    db: Session,
    name: str,
    description: str,
    created_by: str | None = None,
    order_by: int = 0,
) -> Dict[str, Any]:
    """
    새로운 에이전트를 생성합니다.
    """
    logger.info("에이전트 생성 요청: name=%s", name)
    sql = text(
        """
        INSERT INTO ai_agents 
        (
            created_by, name, description, is_active, order_by
        )
        VALUES 
        (
            :created_by, :name, :description, TRUE, :order_by
        )
        RETURNING id
        """
    )
    try:
        result = db.execute(
            sql,
            {
                "name": name,
                "description": description,
                "created_by": created_by,
                "order_by": order_by,
            },
        )
        db.commit()
        agent_id = result.scalar()
        logger.info("에이전트 생성 성공: id=%s", agent_id)
        return {"id": str(agent_id)}
    except Exception as e:
        db.rollback()
        logger.error("에이전트 생성 실패: %s", e)
        raise


def delete_agent(
    db: Session, agent_id: UUID, soft_delete: bool = True
) -> Dict[str, Any]:
    """
    에이전트 삭제(soft/hard delete).
    soft_delete=True면 is_active=False로 논리 삭제, False면 실제 삭제.
    """
    logger.info("에이전트 삭제 요청: id=%s, soft_delete=%s", agent_id, soft_delete)
    if soft_delete:
        sql = text(
            """
            UPDATE 
                ai_agents 
            SET 
                is_active = FALSE 
            WHERE 
                id = :agent_id 
            """
        )
    else:
        sql = text(
            """
            DELETE FROM   
                ai_agents 
            WHERE 
                id = :agent_id 
            """
        )
    try:
        db.execute(sql, {"agent_id": str(agent_id)})
        db.commit()
        logger.info("에이전트 삭제 성공: id=%s", agent_id)
        return {"id": str(agent_id), "deleted": True, "soft_delete": soft_delete}
    except Exception as e:
        db.rollback()
        logger.error("에이전트 삭제 실패: %s", e)
        raise
