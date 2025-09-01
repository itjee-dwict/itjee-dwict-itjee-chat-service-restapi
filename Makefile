# AI 채팅 서비스 Makefile
# 개발 및 배포 명령어 단축키

.PHONY: help setup dev test build deploy clean

# 기본 명령어 (help 표시)
help:
	@echo "🚀 AI 채팅 서비스 개발 명령어"
	@echo ""
	@echo "📦 설치 및 설정:"
	@echo "  make setup      - 전체 의존성 설치"
	@echo "  make setup-fe   - 프런트엔드 의존성 설치"
	@echo "  make setup-be   - 백엔드 의존성 설치"
	@echo ""
	@echo "🏃‍♂️ 개발:"
	@echo "  make dev        - 전체 개발 서버 시작"
	@echo "  make dev-fe     - 프런트엔드만 시작"
	@echo "  make dev-be     - 백엔드만 시작"
	@echo "  make dev-db     - 데이터베이스만 시작"
	@echo ""
	@echo "🧪 테스트:"
	@echo "  make test       - 전체 테스트 실행"
	@echo "  make test-fe    - 프런트엔드 테스트"
	@echo "  make test-be    - 백엔드 테스트"
	@echo "  make test-e2e   - E2E 테스트"
	@echo ""
	@echo "🏗️  빌드 및 배포:"
	@echo "  make build      - 전체 빌드"
	@echo "  make deploy-dev - 개발 환경 배포"
	@echo "  make deploy-prod - 프로덕션 배포"
	@echo ""
	@echo "🧹 정리:"
	@echo "  make clean      - 빌드 파일 정리"
	@echo "  make clean-all  - 모든 캐시 정리"
	@echo ""
	@echo "🔍 코드 품질:"
	@echo "  make lint       - 전체 린팅 검사"
	@echo "  make lint-fe    - 프런트엔드 린팅"
	@echo "  make lint-be    - 백엔드 린팅"
	@echo "  make fix        - 전체 코드 자동 수정"
	@echo "  make fix-fe     - 프런트엔드 자동 수정"
	@echo "  make fix-be     - 백엔드 자동 수정"

# 전체 의존성 설치
setup: setup-fe setup-be
	@echo "✅ 전체 의존성 설치 완료"

# 프런트엔드 의존성 설치
setup-fe:
	@echo "📦 프런트엔드 의존성 설치 중..."
	cd frontend && npm install

# 백엔드 의존성 설치
setup-be:
	@echo "🐍 백엔드 의존성 설치 중..."
	cd backend && pip install -e ".[dev]"


# 전체 개발 서버 시작
dev:
	@echo "🚀 전체 개발 서버 시작..."
	docker-compose up -d

# 프런트엔드만 시작
dev-fe:
	@echo "⚛️  프런트엔드 개발 서버 시작..."
	cd frontend && pnpm dev

# 백엔드만 시작 (데이터베이스 의존성 포함)
dev-be:
	@echo "🐍 백엔드 개발 서버 시작..."
	docker-compose up -d postgres redis weaviate
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 데이터베이스만 시작
dev-db:
	@echo "🗄️  데이터베이스 서비스 시작..."
	docker-compose up -d postgres redis weaviate

# 전체 테스트 실행
test: test-fe test-be
	@echo "✅ 전체 테스트 완료"

# 프런트엔드 테스트
test-fe:
	@echo "🧪 프런트엔드 테스트 실행 중..."
	cd frontend && pnpm test

# 백엔드 테스트
test-be:
	@echo "🧪 백엔드 테스트 실행 중..."
	cd backend && pytest

# E2E 테스트
test-e2e:
	@echo "🎭 E2E 테스트 실행 중..."
	cd tests/e2e && pnpm cypress run

# 전체 빌드
build:
	@echo "🏗️  전체 빌드 중..."
	cd frontend && pnpm build
	docker-compose -f docker-compose.prod.yml build

# 개발 환경 배포
deploy-dev:
	@echo "🚀 개발 환경 배포 중..."
	./scripts/deployment/deploy-dev.sh

# 프로덕션 배포
deploy-prod:
	@echo "🚀 프로덕션 배포 중..."
	./scripts/deployment/deploy-prod.sh

# 데이터베이스 마이그레이션
migrate:
	@echo "🗄️  데이터베이스 마이그레이션 실행..."
	cd backend && alembic upgrade head

# 데이터베이스 초기 데이터 생성
seed:
	@echo "🌱 초기 데이터 생성 중..."
	cd backend && python scripts/seed_data.py

# 로그 확인
logs:
	@echo "📋 서비스 로그 확인..."
	docker-compose logs -f

# 서비스 상태 확인
status:
	@echo "📊 서비스 상태 확인..."
	docker-compose ps

# 빌드 파일 정리
clean:
	@echo "🧹 빌드 파일 정리 중..."
	cd frontend && rm -rf dist node_modules/.cache
	cd backend && find . -type d -name __pycache__ -delete
	cd backend && find . -name "*.pyc" -delete

# 모든 캐시 정리
clean-all: clean
	@echo "🧹 모든 캐시 정리 중..."
	docker-compose down -v
	docker system prune -f
	cd frontend && rm -rf node_modules
	cd backend && rm -rf .pytest_cache .mypy_cache

# 🔍 코드 품질 검사
lint: lint-fe lint-be
	@echo "✅ 전체 린팅 완료"

# 프런트엔드 린팅
lint-fe:
	@echo "🔍 프런트엔드 코드 검사 중..."
	cd frontend && npm run lint && npm run format:check && npm run type-check

# 백엔드 린팅
lint-be:
	@echo "🔍 백엔드 코드 검사 중..."
	cd backend && python scripts/lint.py

# 코드 자동 수정
fix: fix-fe fix-be
	@echo "✅ 전체 코드 포맷팅 완료"

# 프런트엔드 자동 수정
fix-fe:
	@echo "🔧 프런트엔드 코드 자동 수정 중..."
	cd frontend && npm run lint:fix && npm run format

# 백엔드 자동 수정
fix-be:
	@echo "🔧 백엔드 코드 자동 수정 중..."
	cd backend && python scripts/format.py

# VS Code 워크스페이스 열기
code:
	@echo "💻 VS Code로 프로젝트 열기..."
	code .
