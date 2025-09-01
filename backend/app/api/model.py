"""
AI 모델 관리 API 엔드포인트 모듈

이 모듈은 AI 모델의 생성, 조회, 수정, 목록 조회, 삭제 기능을 제공합니다.
SQL 텍스트 쿼리 기반으로 동작하며, ITJEE/DB 가이드라인을 준수합니다.

주요 기능:
    - AI 모델 생성
    - AI 모델 단일 조회
    - AI 모델 목록 조회
    - AI 모델 정보 수정
    - AI 모델 삭제

작성자: AI Chat Service Team
버전: 1.0.0
최종 수정일: 2025-08-28
"""

import logging
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
from uuid import UUID
import json
from app.services.model_service import (
    list_models,
    create_model,
    delete_model,
)

# 로거 설정
logger = logging.getLogger(__name__)

# 라우터 생성 (prefix는 main.py에서 부여)
router = APIRouter()


@router.get("/", summary="AI 모델 목록 조회", tags=["AI 모델"])
def list_models_endpoint(db: Session = Depends(get_db)) -> list[Dict[str, Any]]:
    """
    활성화된 AI 모델 목록을 조회합니다.
    """
    return list_models(db)


@router.post("/", summary="AI 모델 생성", tags=["AI 모델"])
def create_model_endpoint(
    db: Session = Depends(get_db),
    name: str = Body(..., description="모델명"),
    provider: str = Body(..., description="제공업체"),
    version: str | None = Body(None, description="버전"),
    model_type: str | None = Body(None, description="모델 유형"),
    max_tokens: int = Body(..., description="최대 토큰"),
    max_context_length: int | None = Body(None, description="최대 컨텍스트 길이"),
    is_streaming: bool = Body(False, description="스트리밍 지원 여부"),
    is_function_calling: bool = Body(False, description="함수 호출 지원 여부"),
    is_vision: bool = Body(False, description="비전 지원 여부"),
    input_cost: float | None = Body(None, description="입력 비용"),
    output_cost: float | None = Body(None, description="출력 비용"),
    capabilities: dict = Body({}, description="기능 목록"),
    rate_limits: dict = Body({}, description="사용량 제한"),
    created_by: str | None = Body(None, description="최초등록자ID"),
) -> Dict[str, Any]:
    """
    새로운 AI 모델을 생성합니다.
    """
    return create_model(
        db,
        name,
        provider,
        version,
        model_type,
        max_tokens,
        max_context_length,
        is_streaming,
        is_function_calling,
        is_vision,
        input_cost,
        output_cost,
        capabilities,
        rate_limits,
        created_by,
    )


@router.delete("/{model_id}", summary="AI 모델 삭제", tags=["AI 모델"])
def delete_model_endpoint(
    model_id: UUID,
    db: Session = Depends(get_db),
    soft_delete: bool = True,
) -> Dict[str, Any]:
    """
    AI 모델 삭제(soft/hard delete).
    soft_delete=True면 is_active=False로 논리 삭제, False면 실제 삭제.

    Args:
        model_id (UUID): 삭제할 모델의 ID.
        soft_delete (bool): 소프트 삭제 여부.

    Returns:
        dict: 삭제 결과 정보.
    """
    return delete_model(db, model_id, soft_delete)
