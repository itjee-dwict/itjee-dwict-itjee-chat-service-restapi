# 에이전트 API 문서

## 목록 조회
- `GET /api/agents/`
- 활성화된 에이전트 목록 반환

## 단일 조회
- `GET /api/agents/{agent_id}`
- 에이전트 상세 정보 반환

## 생성
- `POST /api/agents/`
- 필수: name, owner_id, workflow_definition
- 예시:
```json
{
  "name": "시장 분석가",
  "owner_id": "uuid-string",
  "workflow_definition": {"steps": []}
}
```

## 수정
- `PUT /api/agents/{agent_id}`
- 수정할 필드만 포함

## 삭제
- `DELETE /api/agents/{agent_id}`
- soft_delete=true(기본): is_active=false
- soft_delete=false: 실제 삭제

## 오류 예시
- 404: 존재하지 않는 id
- 400: 필수값 누락/수정할 필드 없음
- 500: 서버 오류
