# AI 모델 API 문서

## 목록 조회
- `GET /api/models/`
- 활성화된 AI 모델 목록 반환

## 단일 조회
- `GET /api/models/{model_id}`
- AI 모델 상세 정보 반환

## 생성
- `POST /api/models/`
- 필수: name, provider, max_tokens
- 예시:
```json
{
  "name": "gpt-4",
  "provider": "openai",
  "max_tokens": 4096
}
```

## 수정
- `PUT /api/models/{model_id}`
- 수정할 필드만 포함

## 삭제
- `DELETE /api/models/{model_id}`
- soft_delete=true(기본): is_active=false
- soft_delete=false: 실제 삭제

## 오류 예시
- 404: 존재하지 않는 id
- 400: 필수값 누락/수정할 필드 없음
- 500: 서버 오류
