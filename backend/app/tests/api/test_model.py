"""
AI 모델 API 엔드포인트 테스트
"""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_list_models():
    response = client.get("/api/models/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_create_model_missing_fields():
    # 필수 필드 누락 시 422
    response = client.post("/api/models/", json={"name": "테스트모델"})
    assert response.status_code == 422


# 실제 DB/의존성 mocking 없이 기본 구조만 예시로 작성
# 상세 테스트는 DB/의존성 주입 환경에서 확장 필요
