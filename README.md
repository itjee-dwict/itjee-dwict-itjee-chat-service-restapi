# AI-CHAT-SERVICE

AI 에이전트 기반 고객 지원 채팅 서비스

## 🚀 주요 기능

- 24시간 자동 응답
- 멀티모달 지원 (텍스트, 이미지, 음성)
- 백엔드 시스템 연동 (CRM, ERP)
- 관리자 대시보드

## 🛠️ 기술 스택

### 프런트엔드
- React 18 + TypeScript
- Vite 6.x
- TailwindCSS 4.0
- Zustand (상태관리)

### 백엔드
- FastAPI (Python)
- PostgreSQL + Redis + Weaviate
- Celery (비동기 작업)
- WebSocket (실시간 통신)

### 인프라
- Docker + Kubernetes
- Prometheus + Grafana
- Nginx

## 🏃‍♂️ 빠른 시작

```bash
# 1. 의존성 설치
make setup

# 2. 개발 서버 시작
make dev

# 3. 테스트 실행
make test

# 4. 프로덕션 배포
make deploy
```

## 📁 프로젝트 구조

```
ai-chat-service/
├── frontend/          # React 프런트엔드
├── backend/           # FastAPI 백엔드
├── infrastructure/    # Docker, K8s 설정
├── docs/             # 문서
├── monitoring/       # 모니터링 설정
└── tests/           # 테스트
```

## 📖 문서

- [API 문서](./docs/api/)
- [아키텍처 문서](./docs/architecture/)
- [배포 가이드](./docs/deployment/)
- [사용자 가이드](./docs/user-guide/)

## 🤝 기여하기

[CONTRIBUTING.md](./docs/CONTRIBUTING.md)를 참고하세요.

## 📄 라이선스

MIT License
