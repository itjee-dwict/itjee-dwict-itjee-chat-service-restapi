"""
에이전트 관리 API 엔드포인트 모듈

이 모듈은 AI 에이전트의 생성, 조회, 수정, 목록 조회 기능을 제공합니다.
SQL 텍스트 쿼리 기반으로 동작하며, ITJEE/DB 가이드라인을 준수합니다.

주요 기능:
    - 에이전트 생성
    - 에이전트 단일 조회
    - 에이전트 목록 조회
    - 에이전트 정보 수정

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-28
"""

import logging
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, Body, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
from uuid import UUID
import json
from app.services.agent_service import (
    list_agents,
    create_agent,
    delete_agent,
)

# 로거 설정
logger = logging.getLogger(__name__)

# 라우터 생성 (prefix는 main.py에서 부여)
router = APIRouter()


@router.get("/", summary="에이전트 목록 조회", tags=["에이전트"])
def list_agents_endpoint(db: Session = Depends(get_db)) -> list[Dict[str, Any]]:
    """
    활성화된 에이전트 목록을 조회합니다.
    """
    return list_agents(db)


@router.post("/", summary="에이전트 생성", tags=["에이전트"])
def create_agent_endpoint(
    db: Session = Depends(get_db),
    name: str = Body(..., description="에이전트명"),
    description: str = Body("", description="설명"),
    provider: str = Body(..., description="제공업체"),
) -> Dict[str, Any]:
    """
    새로운 에이전트를 생성합니다.
    """
    return create_agent(db, name, description, provider)


@router.delete("/{agent_id}", summary="에이전트 삭제", tags=["에이전트"])
def delete_agent_endpoint(
    agent_id: UUID,
    db: Session = Depends(get_db),
    soft_delete: bool = True,
) -> Dict[str, Any]:
    """
    에이전트 삭제(soft/hard delete).
    soft_delete=True면 is_active=False로 논리 삭제, False면 실제 삭제.
    """
    return delete_agent(db, agent_id, soft_delete)


@router.get("/{agent_id}", summary="에이전트 단일 조회", tags=["에이전트"])
def get_agent_endpoint(agent_id: UUID, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    에이전트 ID로 단일 에이전트 정보를 조회합니다.
    """
    logger.info("에이전트 단일 조회 요청: id=%s", agent_id)
    sql = text(
        """
        SELECT * FROM ai_agents WHERE id = :agent_id
        """
    )
    row = db.execute(sql, {"agent_id": str(agent_id)}).mappings().first()
    if not row:
        logger.warning("에이전트 조회 실패: 존재하지 않음 id=%s", agent_id)
        raise HTTPException(status_code=404, detail="에이전트가 존재하지 않습니다.")
    return dict(row)


@router.put("/{agent_id}", summary="에이전트 정보 수정", tags=["에이전트"])
def update_agent_endpoint(
    agent_id: UUID,
    db: Session = Depends(get_db),
    name: str | None = Body(None),
    description: str | None = Body(None),
    workflow_definition: dict | None = Body(None),
    trigger_conditions: dict | None = Body(None),
    input_schema: dict | None = Body(None),
    output_schema: dict | None = Body(None),
    is_active: bool | None = Body(None),
    version: int | None = Body(None),
) -> Dict[str, Any]:
    """
    에이전트 정보를 수정합니다.
    """
    logger.info("에이전트 정보 수정 요청: id=%s", agent_id)
    fields = []
    params = {"agent_id": str(agent_id)}
    if name is not None:
        fields.append("name = :name")
        params["name"] = name
    if description is not None:
        fields.append("description = :description")
        params["description"] = description
    if workflow_definition is not None:
        fields.append("workflow_definition = :workflow_definition")
        params["workflow_definition"] = json.dumps(workflow_definition)
    if trigger_conditions is not None:
        fields.append("trigger_conditions = :trigger_conditions")
        params["trigger_conditions"] = json.dumps(trigger_conditions)
    if input_schema is not None:
        fields.append("input_schema = :input_schema")
        params["input_schema"] = json.dumps(input_schema)
    if output_schema is not None:
        fields.append("output_schema = :output_schema")
        params["output_schema"] = json.dumps(output_schema)
    if is_active is not None:
        fields.append("is_active = :is_active")
        params["is_active"] = str(is_active)
    if version is not None:
        fields.append("version = :version")
        params["version"] = str(version)
    if not fields:
        logger.warning("에이전트 수정 요청: 변경 필드 없음 id=%s", agent_id)
        raise HTTPException(status_code=400, detail="수정할 필드가 없습니다.")
    sql = text(
        f"""
        UPDATE ai_agents
        SET {', '.join(fields)}
        WHERE id = :agent_id
        RETURNING id
        """
    )
    try:
        result = db.execute(sql, params)
        db.commit()
        if not result.scalar():
            logger.warning("에이전트 수정 실패: 존재하지 않음 id=%s", agent_id)
            raise HTTPException(status_code=404, detail="에이전트가 존재하지 않습니다.")
        logger.info("에이전트 수정 성공: id=%s", agent_id)
        return {"id": str(agent_id)}
    except Exception as e:
        db.rollback()
        logger.error("에이전트 수정 실패: %s", e)
        raise HTTPException(status_code=500, detail=f"에이전트 수정 실패: {e}") from e
