#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AI 에이전트 기반 고객 지원 채팅 서비스 프로젝트 구조 생성 스크립트
VS Code에서 전체 프로젝트 구조를 자동으로 생성합니다.

사용법:
    python create_project_structure.py [프로젝트명]

예시:
    python create_project_structure.py ai-chat-service
"""

import os
import sys
import json
from pathlib import Path
from typing import Dict, List


class ProjectStructureGenerator:
    """프로젝트 구조 자동 생성 클래스"""

    def __init__(self, project_name: str = "ai-chat-service"):
        self.project_name = project_name
        self.base_path = Path(project_name)

        # 로그 메시지를 한글로 출력
        print(f"🚀 프로젝트 '{project_name}' 구조 생성을 시작합니다...")

    def create_directory_structure(self):
        """전체 폴더 구조 생성"""

        directories = [
            # 루트 레벨
            "",
            # 프런트엔드 구조
            "frontend",
            "frontend/public",
            "frontend/public/icons",
            "frontend/src",
            "frontend/src/components",
            "frontend/src/components/ui",
            "frontend/src/components/chat",
            "frontend/src/components/admin",
            "frontend/src/components/layout",
            "frontend/src/pages",
            "frontend/src/hooks",
            "frontend/src/store",
            "frontend/src/services",
            "frontend/src/types",
            "frontend/src/utils",
            "frontend/src/assets",
            "frontend/src/assets/images",
            "frontend/src/assets/icons",
            "frontend/src/assets/styles",
            "frontend/src/__tests__",
            "frontend/src/__tests__/components",
            "frontend/src/__tests__/hooks",
            "frontend/src/__tests__/services",
            "frontend/src/__tests__/utils",
            "frontend/src/__tests__/__mocks__",
            # 백엔드 구조
            "backend",
            "backend/app",
            "backend/app/core",
            "backend/app/models",
            "backend/app/schemas",
            "backend/app/api",
            "backend/app/services",
            "backend/app/ai",
            "backend/app/ai/models",
            "backend/app/ai/processors",
            "backend/app/ai/rag",
            "backend/app/ai/agents",
            "backend/app/utils",
            "backend/app/workers",
            "backend/app/tests",
            "backend/app/tests/test_api",
            "backend/app/tests/test_services",
            "backend/app/tests/test_utils",
            "backend/alembic",
            "backend/alembic/versions",
            "backend/scripts",
            # 인프라스트럭처
            "infrastructure",
            "infrastructure/docker",
            "infrastructure/docker/nginx",
            "infrastructure/docker/nginx/ssl",
            "infrastructure/docker/postgres",
            "infrastructure/docker/redis",
            "infrastructure/docker/weaviate",
            "infrastructure/kubernetes",
            "infrastructure/kubernetes/frontend",
            "infrastructure/kubernetes/backend",
            "infrastructure/kubernetes/databases",
            "infrastructure/kubernetes/monitoring",
            "infrastructure/terraform",
            "infrastructure/terraform/modules",
            "infrastructure/terraform/modules/vpc",
            "infrastructure/terraform/modules/eks",
            "infrastructure/terraform/modules/rds",
            "infrastructure/terraform/modules/s3",
            "infrastructure/terraform/environments",
            "infrastructure/terraform/environments/dev",
            "infrastructure/terraform/environments/staging",
            "infrastructure/terraform/environments/production",
            # 문서
            "docs",
            "docs/api",
            "docs/architecture",
            "docs/deployment",
            "docs/user-guide",
            # 모니터링
            "monitoring",
            "monitoring/prometheus",
            "monitoring/prometheus/rules",
            "monitoring/prometheus/targets",
            "monitoring/grafana",
            "monitoring/grafana/dashboards",
            "monitoring/grafana/datasources",
            "monitoring/grafana/provisioning",
            "monitoring/logs",
            "monitoring/logs/fluentd",
            "monitoring/logs/elasticsearch",
            # 스크립트
            "scripts",
            "scripts/setup",
            "scripts/deployment",
            "scripts/maintenance",
            "scripts/data",
            # GitHub 설정
            ".github",
            ".github/workflows",
            ".github/ISSUE_TEMPLATE",
            # 설정
            "config",
            "config/environments",
            "config/logging",
            "config/security",
            # 테스트
            "tests",
            "tests/e2e",
            "tests/e2e/cypress",
            "tests/e2e/cypress/integration",
            "tests/e2e/cypress/fixtures",
            "tests/e2e/cypress/support",
            "tests/e2e/playwright",
            "tests/load",
            "tests/load/k6",
            "tests/load/locust",
            "tests/integration",
            "tests/integration/api",
            "tests/integration/database",
            "tests/security",
            "tests/security/owasp-zap",
            "tests/security/penetration",
        ]

        print("📁 폴더 구조를 생성하는 중...")
        for directory in directories:
            dir_path = self.base_path / directory
            dir_path.mkdir(parents=True, exist_ok=True)

        print(f"✅ {len(directories)}개의 폴더가 생성되었습니다.")

    def create_root_files(self):
        """루트 레벨 파일들 생성"""

        files = {
            "README.md": self.get_main_readme(),
            ".gitignore": self.get_gitignore(),
            ".env.example": self.get_env_example(),
            "docker-compose.yml": self.get_docker_compose(),
            "docker-compose.prod.yml": self.get_docker_compose_prod(),
            "Makefile": self.get_makefile(),
            "package.json": self.get_root_package_json(),
            "pnpm-workspace.yaml": self.get_pnpm_workspace(),
        }

        self._create_files(files, "")

    def create_frontend_files(self):
        """프런트엔드 파일들 생성"""

        files = {
            "package.json": self.get_frontend_package_json(),
            "tsconfig.json": self.get_tsconfig(),
            "vite.config.ts": self.get_vite_config(),
            "tailwind.config.js": self.get_tailwind_config(),
            "postcss.config.js": self.get_postcss_config(),
            ".env.local": "# 로컬 개발용 환경변수\nVITE_API_URL=http://localhost:8000\nVITE_WS_URL=ws://localhost:8000",
            ".env.production": "# 프로덕션 환경변수\nVITE_API_URL=https://api.yourservice.com\nVITE_WS_URL=wss://api.yourservice.com",
            "index.html": self.get_index_html(),
            "Dockerfile": self.get_frontend_dockerfile(),
            "nginx.conf": self.get_nginx_conf(),
        }

        # src 폴더 파일들
        src_files = {
            "src/main.tsx": self.get_main_tsx(),
            "src/App.tsx": self.get_app_tsx(),
            "src/index.css": self.get_index_css(),
            "src/vite-env.d.ts": self.get_vite_env_d_ts(),
        }

        # 컴포넌트 파일들
        component_files = {
            "src/components/ui/Button.tsx": self.get_button_component(),
            "src/components/ui/Input.tsx": self.get_input_component(),
            "src/components/ui/Modal.tsx": self.get_modal_component(),
            "src/components/ui/index.ts": self.get_ui_index(),
            "src/components/chat/ChatContainer.tsx": self.get_chat_container(),
            "src/components/chat/MultimodalInput.tsx": self.get_multimodal_input(),
            "src/components/layout/Layout.tsx": self.get_layout_component(),
        }

        # 훅 파일들
        hook_files = {
            "src/hooks/useWebSocket.ts": self.get_websocket_hook(),
            "src/hooks/useChat.ts": self.get_chat_hook(),
            "src/hooks/useAuth.ts": self.get_auth_hook(),
        }

        # 서비스 파일들
        service_files = {
            "src/services/api.ts": self.get_api_service(),
            "src/services/chatService.ts": self.get_chat_service(),
            "src/services/authService.ts": self.get_auth_service(),
        }

        # 타입 파일들
        type_files = {
            "src/types/common.ts": self.get_common_types(),
            "src/types/chat.ts": self.get_chat_types(),
            "src/types/user.ts": self.get_user_types(),
        }

        # 유틸리티 파일들
        util_files = {
            "src/utils/constants.ts": self.get_constants(),
            "src/utils/helpers.ts": self.get_helpers(),
            "src/utils/formatters.ts": self.get_formatters(),
        }

        # public 폴더 파일들
        public_files = {
            "public/manifest.json": self.get_manifest_json(),
            "public/robots.txt": self.get_robots_txt(),
        }

        all_files = {
            **files,
            **src_files,
            **component_files,
            **hook_files,
            **service_files,
            **type_files,
            **util_files,
            **public_files,
        }

        self._create_files(all_files, "frontend")

    def create_backend_files(self):
        """백엔드 파일들 생성"""

        files = {
            "requirements.txt": self.get_requirements_txt(),
            "requirements-dev.txt": self.get_requirements_dev_txt(),
            "pyproject.toml": self.get_pyproject_toml(),
            ".env.example": self.get_backend_env_example(),
            ".env.local": self.get_backend_env_local(),
            ".env.production": self.get_backend_env_production(),
            "Dockerfile": self.get_backend_dockerfile(),
            "Dockerfile.dev": self.get_backend_dockerfile_dev(),
            "alembic.ini": self.get_alembic_ini(),
            "pytest.ini": self.get_pytest_ini(),
            "mypy.ini": self.get_mypy_ini(),
        }

        # app 폴더 파일들
        app_files = {
            "app/__init__.py": "# AI 채팅 서비스 백엔드 애플리케이션",
            "app/main.py": self.get_main_py(),
            "app/config.py": self.get_config_py(),
            "app/dependencies.py": self.get_dependencies_py(),
            "app/exceptions.py": self.get_exceptions_py(),
            "app/middleware.py": self.get_middleware_py(),
        }

        # core 파일들
        core_files = {
            "app/core/__init__.py": "",
            "app/core/security.py": self.get_security_py(),
            "app/core/database.py": self.get_database_py(),
            "app/core/redis.py": self.get_redis_py(),
            "app/core/logging.py": self.get_logging_py(),
            "app/core/celery_app.py": self.get_celery_app_py(),
            "app/core/vector_db.py": self.get_vector_db_py(),
        }

        # models 파일들
        model_files = {
            "app/models/__init__.py": "",
            "app/models/base.py": self.get_base_model(),
            "app/models/user.py": self.get_user_model(),
            "app/models/chat.py": self.get_chat_model(),
            "app/models/message.py": self.get_message_model(),
        }

        # schemas 파일들
        schema_files = {
            "app/schemas/__init__.py": "",
            "app/schemas/common.py": self.get_common_schema(),
            "app/schemas/user.py": self.get_user_schema(),
            "app/schemas/chat.py": self.get_chat_schema(),
            "app/schemas/auth.py": self.get_auth_schema(),
        }

        # API 파일들
        api_files = {
            "app/api/__init__.py": "",
            "app/api/deps.py": self.get_api_deps(),
            "app/api/auth.py": self.get_auth_api(),
            "app/api/chat.py": self.get_chat_api(),
            "app/api/websocket.py": self.get_websocket_api(),
            "app/api/health.py": self.get_health_api(),
        }

        # 서비스 파일들
        service_files = {
            "app/services/__init__.py": "",
            "app/services/auth_service.py": self.get_auth_service_py(),
            "app/services/chat_service.py": self.get_chat_service_py(),
            "app/services/ai_service.py": self.get_ai_service_py(),
            "app/services/multimodal_service.py": self.get_multimodal_service_py(),
        }

        # AI 파일들
        ai_files = {
            "app/ai/__init__.py": "",
            "app/ai/models/__init__.py": "",
            "app/ai/models/openai_client.py": self.get_openai_client(),
            "app/ai/processors/__init__.py": "",
            "app/ai/processors/text_processor.py": self.get_text_processor(),
            "app/ai/processors/multimodal_processor.py": self.get_multimodal_processor(),
            "app/ai/agents/__init__.py": "",
            "app/ai/agents/chat_agent.py": self.get_chat_agent(),
        }

        # 스크립트 파일들
        script_files = {
            "scripts/init_db.py": self.get_init_db_script(),
            "scripts/seed_data.py": self.get_seed_data_script(),
        }

        all_files = {
            **files,
            **app_files,
            **core_files,
            **model_files,
            **schema_files,
            **api_files,
            **service_files,
            **ai_files,
            **script_files,
        }

        self._create_files(all_files, "backend")

    def create_infrastructure_files(self):
        """인프라 관련 파일들 생성"""

        files = {
            "infrastructure/docker/nginx/nginx.conf": self.get_nginx_docker_conf(),
            "infrastructure/docker/postgres/init.sql": self.get_postgres_init_sql(),
            "infrastructure/docker/redis/redis.conf": self.get_redis_conf(),
            "infrastructure/kubernetes/namespace.yaml": self.get_k8s_namespace(),
            "infrastructure/kubernetes/frontend/deployment.yaml": self.get_frontend_k8s_deployment(),
            "infrastructure/kubernetes/backend/deployment.yaml": self.get_backend_k8s_deployment(),
            "infrastructure/terraform/main.tf": self.get_terraform_main(),
            "infrastructure/terraform/variables.tf": self.get_terraform_variables(),
        }

        self._create_files(files, "")

    def create_documentation_files(self):
        """문서 파일들 생성"""

        files = {
            "docs/README.md": self.get_docs_readme(),
            "docs/CONTRIBUTING.md": self.get_contributing(),
            "docs/CHANGELOG.md": self.get_changelog(),
            "docs/api/auth.md": self.get_auth_api_doc(),
            "docs/api/chat.md": self.get_chat_api_doc(),
            "docs/architecture/overview.md": self.get_architecture_overview(),
            "docs/deployment/local-development.md": self.get_local_dev_guide(),
        }

        self._create_files(files, "")

    def create_scripts_and_configs(self):
        """스크립트 및 설정 파일들 생성"""

        files = {
            "scripts/setup/install-dependencies.sh": self.get_install_dependencies_script(),
            "scripts/deployment/deploy-dev.sh": self.get_deploy_dev_script(),
            ".github/workflows/ci.yml": self.get_github_ci(),
            ".github/workflows/cd.yml": self.get_github_cd(),
            "config/environments/development.yml": self.get_dev_config(),
            "config/logging/development.yml": self.get_logging_config(),
        }

        self._create_files(files, "")

    def _create_files(self, files: Dict[str, str], base_dir: str = ""):
        """파일들을 생성하는 헬퍼 메서드"""

        for file_path, content in files.items():
            if base_dir:
                full_path = self.base_path / base_dir / file_path
            else:
                full_path = self.base_path / file_path

            # 디렉토리가 없으면 생성
            full_path.parent.mkdir(parents=True, exist_ok=True)

            # 파일 생성
            with open(full_path, "w", encoding="utf-8") as f:
                f.write(content)

    def generate_project(self):
        """전체 프로젝트 생성 실행"""

        print(f"🏗️  '{self.project_name}' 프로젝트 구조 생성을 시작합니다...")

        # 1. 디렉토리 구조 생성
        self.create_directory_structure()

        # 2. 루트 파일들 생성
        print("📄 루트 설정 파일들을 생성하는 중...")
        self.create_root_files()

        # 3. 프런트엔드 파일들 생성
        print("⚛️  프런트엔드 파일들을 생성하는 중...")
        self.create_frontend_files()

        # 4. 백엔드 파일들 생성
        print("🐍 백엔드 파일들을 생성하는 중...")
        self.create_backend_files()

        # 5. 인프라 파일들 생성
        print("🏗️  인프라 설정 파일들을 생성하는 중...")
        self.create_infrastructure_files()

        # 6. 문서 파일들 생성
        print("📚 문서 파일들을 생성하는 중...")
        self.create_documentation_files()

        # 7. 스크립트 및 설정 파일들 생성
        print("⚙️  스크립트 및 설정 파일들을 생성하는 중...")
        self.create_scripts_and_configs()

        print(f"\n🎉 프로젝트 '{self.project_name}' 구조 생성이 완료되었습니다!")
        print(f"📁 프로젝트 경로: {self.base_path.absolute()}")
        print("\n다음 단계:")
        print(f"1. cd {self.project_name}")
        print("2. code . (VS Code로 열기)")
        print("3. make setup (의존성 설치)")
        print("4. make dev (개발 서버 시작)")

    # =================================================================
    # 파일 내용 템플릿 메서드들
    # =================================================================

    def get_main_readme(self) -> str:
        return f"""# {self.project_name.upper()}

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
{self.project_name}/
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
"""

    def get_gitignore(self) -> str:
        return """# 의존성
node_modules/
__pycache__/
*.pyc
*.pyo
*.pyd
.Python
pip-log.txt
pip-delete-this-directory.txt
.tox
.coverage
.coverage.*
.cache
.pytest_cache/
nosetests.xml
coverage.xml
*.cover
*.log
.git
.mypy_cache
.pytest_cache
.hypothesis

# 환경변수
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
.venv
env/
venv/
ENV/
env.bak/
venv.bak/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# 운영체제
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# 빌드 결과물
/dist/
/build/
*.egg-info/
.eggs/

# 로그
*.log
logs
*.pid
*.seed
*.pid.lock

# 임시 파일
/tmp/
/temp/

# 데이터베이스
*.db
*.sqlite3

# Docker
.dockerignore

# Terraform
*.tfstate
*.tfstate.*
.terraform/
.terraform.lock.hcl

# Kubernetes secrets
*-secret.yaml

# SSL 인증서
*.pem
*.key
*.crt

# 백업 파일
*.bak
*.backup
"""

    def get_env_example(self) -> str:
        return """# 데이터베이스 설정
DATABASE_URL=postgresql://user:password@localhost:5432/chatdb
REDIS_URL=redis://localhost:6379

# AI 서비스 API 키
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# JWT 보안
SECRET_KEY=your_super_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Weaviate 설정
WEAVIATE_URL=http://localhost:8080
WEAVIATE_API_KEY=your_weaviate_api_key

# 이메일 설정
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# 파일 업로드
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_DIR=./uploads

# 로깅
LOG_LEVEL=INFO
LOG_FILE=app.log

# CORS 설정
CORS_ORIGINS=["http://localhost:3000", "http://127.0.0.1:3000"]

# 모니터링
PROMETHEUS_PORT=9090
GRAFANA_PORT=3001
"""

    def get_docker_compose(self) -> str:
        return """version: '3.8'

services:
  # 프런트엔드
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://localhost:8000
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend
    networks:
      - chat-network

  # 백엔드
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/chatdb
      - REDIS_URL=redis://redis:6379
      - WEAVIATE_URL=http://weaviate:8080
    volumes:
      - ./backend:/app
    depends_on:
      - postgres
      - redis
      - weaviate
    networks:
      - chat-network

  # PostgreSQL 데이터베이스
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: chatdb
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infrastructure/docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - chat-network

  # Redis 캐시
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
      - ./infrastructure/docker/redis/redis.conf:/usr/local/etc/redis/redis.conf
    command: redis-server /usr/local/etc/redis/redis.conf
    networks:
      - chat-network

  # Weaviate Vector DB
  weaviate:
    image: semitechnologies/weaviate:1.21.2
    ports:
      - "8080:8080"
    environment:
      QUERY_DEFAULTS_LIMIT: 25
      AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED: 'true'
      PERSISTENCE_DATA_PATH: '/var/lib/weaviate'
      DEFAULT_VECTORIZER_MODULE: 'none'
      ENABLE_MODULES: 'text2vec-openai,generative-openai'
      CLUSTER_HOSTNAME: 'node1'
    volumes:
      - weaviate_data:/var/lib/weaviate
    networks:
      - chat-network

  # Celery Worker
  celery-worker:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    command: celery -A app.core.celery_app worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/chatdb
      - REDIS_URL=redis://redis:6379
    volumes:
      - ./backend:/app
    depends_on:
      - postgres
      - redis
    networks:
      - chat-network

  # Celery Flower (모니터링)
  flower:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    command: celery -A app.core.celery_app flower
    ports:
      - "5555:5555"
    environment:
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
    networks:
      - chat-network

volumes:
  postgres_data:
  redis_data:
  weaviate_data:

networks:
  chat-network:
    driver: bridge
"""

    def get_makefile(self) -> str:
        return """# AI 채팅 서비스 Makefile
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

# 전체 의존성 설치
setup: setup-fe setup-be
	@echo "✅ 전체 의존성 설치 완료"

# 프런트엔드 의존성 설치
setup-fe:
	@echo "📦 프런트엔드 의존성 설치 중..."
	cd frontend && pnpm install

# 백엔드 의존성 설치
setup-be:
	@echo "🐍 백엔드 의존성 설치 중..."
	cd backend && pip install -r requirements-dev.txt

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

# 코드 포맷팅
format:
	@echo "🎨 코드 포맷팅 중..."
	cd frontend && pnpm format
	cd backend && black . && isort .

# 코드 린팅
lint:
	@echo "🔍 코드 린팅 중..."
	cd frontend && pnpm lint
	cd backend && flake8 . && mypy .

# VS Code 워크스페이스 열기
code:
	@echo "💻 VS Code로 프로젝트 열기..."
	code .
"""

    def get_frontend_package_json(self) -> str:
        return """{
  "name": "ai-chat-frontend",
  "private": true,
  "version": "1.0.0",
  "description": "AI 채팅 서비스 프런트엔드",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \\"src/**/*.{ts,tsx,css,md}\\""
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "zustand": "^4.4.6",
    "@tanstack/react-query": "^5.8.4",
    "socket.io-client": "^4.7.4",
    "axios": "^1.6.2",
    "tailwindcss": "^3.3.6",
    "lucide-react": "^0.294.0",
    "react-hot-toast": "^2.4.1",
    "react-hook-form": "^7.48.2",
    "@hookform/resolvers": "^3.3.2",
    "zod": "^3.22.4",
    "framer-motion": "^10.16.5",
    "date-fns": "^2.30.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.37",
    "@types/react-dom": "^18.2.15",
    "@typescript-eslint/eslint-plugin": "^6.10.0",
    "@typescript-eslint/parser": "^6.10.0",
    "@vitejs/plugin-react": "^4.1.1",
    "eslint": "^8.53.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.4",
    "prettier": "^3.1.0",
    "typescript": "^5.2.2",
    "vite": "^5.0.0",
    "vitest": "^1.0.0",
    "@vitest/ui": "^1.0.0",
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^6.1.5",
    "@testing-library/user-event": "^14.5.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32"
  }
}"""

    def get_main_tsx(self) -> str:
        return """import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// React Query 설정
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Toast 알림 설정
import { Toaster } from 'react-hot-toast'

// Query Client 생성
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5분
      cacheTime: 1000 * 60 * 10, // 10분
      refetchOnWindowFocus: false,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>,
)
"""

    def get_app_tsx(self) -> str:
        return """import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Chat from './pages/Chat'
import Login from './pages/Login'
import Register from './pages/Register'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
"""

    def get_main_py(self) -> str:
        return '''"""
AI 에이전트 기반 고객 지원 채팅 서비스 - 메인 애플리케이션
FastAPI 백엔드 서버의 엔트리 포인트
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import time
import logging

# 앱 설정 및 의존성
from app.config import settings
from app.core.logging import setup_logging
from app.middleware import (
    RequestLoggingMiddleware,
    ErrorHandlingMiddleware,
    RateLimitMiddleware
)

# API 라우터들
from app.api import auth, chat, websocket, health, admin, files

# 설정 초기화
setup_logging()
logger = logging.getLogger(__name__)

# FastAPI 앱 생성
app = FastAPI(
    title="AI 채팅 서비스 API",
    description="AI 에이전트 기반 고객 지원 채팅 서비스",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# 미들웨어 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(ErrorHandlingMiddleware)
app.add_middleware(RateLimitMiddleware)

# 정적 파일 서빙 (업로드된 파일들)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# API 라우터 등록
app.include_router(health.router, prefix="/health", tags=["헬스체크"])
app.include_router(auth.router, prefix="/api/auth", tags=["인증"])
app.include_router(chat.router, prefix="/api/chat", tags=["채팅"])
app.include_router(files.router, prefix="/api/files", tags=["파일"])
app.include_router(admin.router, prefix="/api/admin", tags=["관리자"])
app.include_router(websocket.router, prefix="/ws", tags=["웹소켓"])

@app.on_event("startup")
async def startup_event():
    """애플리케이션 시작 시 실행"""
    logger.info("🚀 AI 채팅 서비스가 시작되었습니다")
    logger.info("📊 환경: %s", settings.ENVIRONMENT)
    logger.info("🐛 디버그 모드: %s", settings.DEBUG)

@app.on_event("shutdown")
async def shutdown_event():
    """애플리케이션 종료 시 실행"""
    logger.info("⛔ AI 채팅 서비스가 종료되었습니다")

@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "AI 채팅 서비스 API에 오신 것을 환영합니다! 🤖",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """전역 예외 처리"""
    logger.error(f"예상치 못한 오류 발생: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "내부 서버 오류가 발생했습니다",
            "message": "잠시 후 다시 시도해 주세요",
            "request_id": getattr(request.state, "request_id", None)
        }
    )

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        workers=1 if settings.DEBUG else 4,
        log_level="info"
    )
'''

    def get_requirements_txt(self) -> str:
        return """# FastAPI 및 웹 프레임워크
fastapi==0.115.0
uvicorn[standard]==0.30.0
gunicorn==22.0.0
pydantic[email]==2.8.0
pydantic-settings==2.4.0

# 데이터베이스
sqlalchemy==2.0.32
asyncpg==0.29.0
alembic==1.13.2
redis==5.0.8

# AI 및 ML
openai==1.40.0
anthropic==0.34.0
weaviate-client==4.7.0
sentence-transformers==3.0.1
langchain==0.2.14
langchain-openai==0.1.23

# 비동기 작업
celery==5.4.0
flower==2.0.1

# 인증 및 보안
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.9

# HTTP 클라이언트
httpx==0.27.0
aiohttp==3.10.1

# 파일 처리
pillow==10.4.0
python-magic==0.4.27
moviepy==1.0.3

# 데이터 검증 및 변환
validators==0.33.0
python-dateutil==2.9.0

# 로깅 및 모니터링
structlog==24.4.0
prometheus-client==0.20.0

# 이메일
fastapi-mail==1.4.1

# 환경 설정
python-dotenv==1.0.1

# 개발 도구 (선택적)
rich==13.7.1
typer==0.12.4
"""

    def get_requirements_dev_txt(self) -> str:
        return """# 개발용 의존성 (requirements.txt 포함)
-r requirements.txt

# 테스팅
pytest==8.3.2
pytest-asyncio==0.23.8
pytest-cov==5.0.0
pytest-mock==3.14.0
httpx==0.27.0
factory-boy==3.3.0

# 코드 품질
black==24.8.0
isort==5.13.2
flake8==7.1.1
mypy==1.11.1
pre-commit==3.8.0

# 보안 검사
bandit==1.7.9
safety==3.2.4

# 문서화
mkdocs==1.6.0
mkdocs-material==9.5.32

# 디버깅
ipdb==0.13.13
ipython==8.26.0

# 개발 도구
watchdog==4.0.1
"""

    def get_websocket_hook(self) -> str:
        return """import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'

interface UseWebSocketOptions {
  url?: string
  autoConnect?: boolean
  onConnect?: () => void
  onDisconnect?: () => void
  onError?: (error: Error) => void
}

export const useWebSocket = (userId: string, options: UseWebSocketOptions = {}) => {
  const {
    url = import.meta.env.VITE_WS_URL || 'ws://localhost:8000',
    autoConnect = true,
    onConnect,
    onDisconnect,
    onError
  } = options

  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected')
  const [messages, setMessages] = useState<any[]>([])
  const socketRef = useRef<Socket | null>(null)

  const connect = () => {
    if (socketRef.current?.connected) return

    setConnectionStatus('connecting')
    
    socketRef.current = io(url, {
      auth: {
        userId,
        token: localStorage.getItem('accessToken')
      },
      transports: ['websocket']
    })

    // 연결 이벤트
    socketRef.current.on('connect', () => {
      setIsConnected(true)
      setConnectionStatus('connected')
      onConnect?.()
      toast.success('채팅 서버에 연결되었습니다')
    })

    // 연결 해제 이벤트
    socketRef.current.on('disconnect', () => {
      setIsConnected(false)
      setConnectionStatus('disconnected')
      onDisconnect?.()
      toast.error('채팅 서버 연결이 끊어졌습니다')
    })

    // 에러 이벤트
    socketRef.current.on('connect_error', (error) => {
      setConnectionStatus('disconnected')
      onError?.(error)
      toast.error('채팅 서버 연결에 실패했습니다')
    })

    // 메시지 수신
    socketRef.current.on('message', (message) => {
      setMessages(prev => [...prev, message])
    })

    // AI 응답 수신
    socketRef.current.on('ai_response', (response) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'ai',
        content: response.content,
        timestamp: new Date().toISOString()
      }])
    })
  }

  const disconnect = () => {
    socketRef.current?.disconnect()
  }

  const sendMessage = (message: any) => {
    if (!socketRef.current?.connected) {
      toast.error('채팅 서버에 연결되지 않았습니다')
      return
    }

    socketRef.current.emit('send_message', message)
    
    // 사용자 메시지를 즉시 화면에 표시
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      content: message.content,
      timestamp: new Date().toISOString()
    }])
  }

  useEffect(() => {
    if (autoConnect && userId) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [userId, autoConnect])

  return {
    isConnected,
    connectionStatus,
    messages,
    connect,
    disconnect,
    sendMessage,
    clearMessages: () => setMessages([])
  }
}
"""

    def get_openai_client(self) -> str:
        return '''"""
OpenAI API 클라이언트
GPT 모델과의 통신을 담당하는 모듈
"""

import asyncio
import logging
from typing import List, Dict, Any, Optional, AsyncGenerator
from openai import AsyncOpenAI
from app.config import settings

logger = logging.getLogger(__name__)

class OpenAIClient:
    """OpenAI API 클라이언트"""
    
    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.OPENAI_API_KEY,
            timeout=60.0,
            max_retries=3
        )
        self.default_model = "gpt-4o"
        self.embedding_model = "text-embedding-3-large"
    
    async def create_chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        stream: bool = False
    ) -> Dict[str, Any]:
        """
        채팅 완성 생성
        
        Args:
            messages: 대화 메시지 리스트
            model: 사용할 모델명
            temperature: 창의성 정도 (0-1)
            max_tokens: 최대 토큰 수
            stream: 스트리밍 여부
        
        Returns:
            AI 응답 딕셔너리
        """
        try:
            logger.info("OpenAI 채팅 완성 요청: 모델=%s", model or self.default_model)
            
            response = await self.client.chat.completions.create(
                model=model or self.default_model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                stream=stream
            )
            
            if stream:
                return response
            
            # 응답 처리
            result = {
                "content": response.choices[0].message.content,
                "model": response.model,
                "usage": {
                    "prompt_tokens": response.usage.prompt_tokens,
                    "completion_tokens": response.usage.completion_tokens,
                    "total_tokens": response.usage.total_tokens
                },
                "finish_reason": response.choices[0].finish_reason
            }
            
            logger.info("OpenAI 응답 완료: 토큰 사용량=%s", result['usage']['total_tokens'])
            return result
            
        except Exception as e:
            logger.error("OpenAI API 오류: %s", str(e))
            raise
    
    async def create_streaming_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.7
    ) -> AsyncGenerator[str, None]:
        """
        스트리밍 채팅 완성 생성
        
        Args:
            messages: 대화 메시지 리스트
            model: 사용할 모델명
            temperature: 창의성 정도
            
        Yields:
            스트리밍 텍스트 청크
        """
        try:
            logger.info("OpenAI 스트리밍 요청 시작: 모델=%s", model or self.default_model)
            
            stream = await self.client.chat.completions.create(
                model=model or self.default_model,
                messages=messages,
                temperature=temperature,
                stream=True
            )
            
            async for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
                    
        except Exception as e:
            logger.error("OpenAI 스트리밍 오류: %s", str(e))
            raise
    
    async def create_embeddings(
        self,
        texts: List[str],
        model: Optional[str] = None
    ) -> List[List[float]]:
        """
        텍스트 임베딩 생성
        
        Args:
            texts: 임베딩할 텍스트 리스트
            model: 임베딩 모델명
            
        Returns:
            임베딩 벡터 리스트
        """
        try:
            logger.info("임베딩 생성 요청: %d개 텍스트", len(texts))
            
            response = await self.client.embeddings.create(
                model=model or self.embedding_model,
                input=texts
            )
            
            embeddings = [data.embedding for data in response.data]
            logger.info("임베딩 생성 완료: %d개 벡터", len(embeddings))
            
            return embeddings
            
        except Exception as e:
            logger.error("임베딩 생성 오류: %s", str(e))
            raise
    
    async def analyze_image(
        self,
        image_url: str,
        prompt: str = "이 이미지에 대해 설명해주세요.",
        model: str = "gpt-4o"
    ) -> Dict[str, Any]:
        """
        이미지 분석
        
        Args:
            image_url: 이미지 URL
            prompt: 분석 요청 프롬프트
            model: 사용할 비전 모델
            
        Returns:
            이미지 분석 결과
        """
        try:
            logger.info("이미지 분석 요청: %s", image_url)
            
            messages = [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": image_url}}
                    ]
                }
            ]
            
            response = await self.client.chat.completions.create(
                model=model,
                messages=messages,
                max_tokens=500
            )
            
            result = {
                "analysis": response.choices[0].message.content,
                "model": response.model,
                "usage": {
                    "prompt_tokens": response.usage.prompt_tokens,
                    "completion_tokens": response.usage.completion_tokens,
                    "total_tokens": response.usage.total_tokens
                }
            }
            
            logger.info("이미지 분석 완료")
            return result
            
        except Exception as e:
            logger.error("이미지 분석 오류: %s", str(e))
            raise
    
    async def transcribe_audio(
        self,
        audio_file_path: str,
        model: str = "whisper-1"
    ) -> Dict[str, Any]:
        """
        오디오 파일 전사 (Speech-to-Text)
        
        Args:
            audio_file_path: 오디오 파일 경로
            model: 사용할 Whisper 모델
            
        Returns:
            전사 결과
        """
        try:
            logger.info("오디오 전사 요청: %s", audio_file_path)
            
            with open(audio_file_path, "rb") as audio_file:
                response = await self.client.audio.transcriptions.create(
                    model=model,
                    file=audio_file,
                    language="ko"  # 한국어 설정
                )
            
            result = {
                "text": response.text,
                "language": "ko",
                "model": model
            }
            
            logger.info("오디오 전사 완료")
            return result
            
        except Exception as e:
            logger.error("오디오 전사 오류: %s", str(e))
            raise

# 전역 OpenAI 클라이언트 인스턴스
openai_client = OpenAIClient()
'''

    def get_multimodal_processor(self) -> str:
        return '''"""
멀티모달 AI 처리기
텍스트, 이미지, 오디오를 통합 처리하는 모듈
"""

import asyncio
import logging
from typing import Dict, Any, Optional, List, Union
from pathlib import Path
import magic
from PIL import Image
import io

from app.ai.models.openai_client import openai_client
from app.ai.processors.text_processor import TextProcessor
from app.ai.processors.image_processor import ImageProcessor
from app.ai.processors.audio_processor import AudioProcessor
from app.core.vector_db import vector_db_client

logger = logging.getLogger(__name__)

class MultimodalProcessor:
    """멀티모달 입력을 통합 처리하는 클래스"""
    
    def __init__(self):
        self.text_processor = TextProcessor()
        self.image_processor = ImageProcessor()
        self.audio_processor = AudioProcessor()
        
        # 지원 파일 형식
        self.supported_image_types = {
            'image/jpeg', 'image/png', 'image/gif', 'image/webp'
        }
        self.supported_audio_types = {
            'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/m4a'
        }
    
    async def process_multimodal_input(
        self,
        content: Union[str, bytes],
        content_type: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        멀티모달 입력을 통합 처리
        
        Args:
            content: 입력 콘텐츠 (텍스트 또는 바이트)
            content_type: 콘텐츠 타입 (text, image/*, audio/*)
            context: 추가 컨텍스트 정보
            
        Returns:
            처리 결과 딕셔너리
        """
        try:
            logger.info("멀티모달 입력 처리 시작: 타입=%s", content_type)
            
            # 콘텐츠 타입별 처리
            if content_type.startswith('text'):
                result = await self._process_text_content(content, context)
            elif content_type in self.supported_image_types:
                result = await self._process_image_content(content, content_type, context)
            elif content_type in self.supported_audio_types:
                result = await self._process_audio_content(content, content_type, context)
            else:
                raise ValueError("지원하지 않는 콘텐츠 타입: %s" % content_type)
            
            # 공통 메타데이터 추가
            result.update({
                'content_type': content_type,
                'processed_at': asyncio.get_event_loop().time(),
                'processor': 'multimodal'
            })
            
            logger.info("멀티모달 처리 완료: 타입=%s", content_type)
            return result
            
        except Exception as e:
            logger.error("멀티모달 처리 오류: %s", str(e))
            raise
    
    async def _process_text_content(
        self,
        text: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """텍스트 콘텐츠 처리"""
        
        # 1. 텍스트 전처리
        processed_text = await self.text_processor.preprocess_text(text)
        
        # 2. 의도 분석
        intent = await self.text_processor.analyze_intent(processed_text)
        
        # 3. 임베딩 생성
        embedding = await self.text_processor.generate_embedding(processed_text)
        
        # 4. 관련 지식 검색 (RAG)
        relevant_docs = await vector_db_client.search_similar_documents(
            embedding, limit=5
        )
        
        # 5. AI 응답 생성
        response = await self._generate_ai_response(
            processed_text, intent, relevant_docs, context
        )
        
        return {
            'type': 'text',
            'original_text': text,
            'processed_text': processed_text,
            'intent': intent,
            'embedding': embedding,
            'relevant_docs': relevant_docs,
            'ai_response': response
        }
    
    async def _process_image_content(
        self,
        image_data: bytes,
        content_type: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """이미지 콘텐츠 처리"""
        
        # 1. 이미지 검증 및 전처리
        processed_image = await self.image_processor.preprocess_image(image_data)
        
        # 2. 이미지 분석 (OCR, 객체 인식 등)
        analysis = await self.image_processor.analyze_image(processed_image)
        
        # 3. 이미지에서 텍스트 추출 (있는 경우)
        extracted_text = analysis.get('extracted_text', '')
        
        # 4. 이미지 설명 생성
        image_url = await self._upload_temp_image(image_data, content_type)
        description = await openai_client.analyze_image(
            image_url,
            "이 이미지를 자세히 분석하고 설명해주세요. 텍스트가 있다면 그것도 포함해주세요."
        )
        
        # 5. 통합 응답 생성
        combined_text = f"{description['analysis']} {extracted_text}".strip()
        if combined_text:
            ai_response = await self._generate_contextual_response(
                combined_text, "image_analysis", context
            )
        else:
            ai_response = "이미지를 처리했지만 추가 정보를 추출할 수 없었습니다."
        
        return {
            'type': 'image',
            'content_type': content_type,
            'image_analysis': analysis,
            'extracted_text': extracted_text,
            'description': description['analysis'],
            'ai_response': ai_response
        }
    
    async def _process_audio_content(
        self,
        audio_data: bytes,
        content_type: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """오디오 콘텐츠 처리"""
        
        # 1. 오디오 파일 임시 저장
        temp_file_path = await self._save_temp_audio(audio_data, content_type)
        
        try:
            # 2. 음성을 텍스트로 변환 (STT)
            transcription = await openai_client.transcribe_audio(temp_file_path)
            
            # 3. 변환된 텍스트 처리
            if transcription['text']:
                text_result = await self._process_text_content(
                    transcription['text'], context
                )
                
                return {
                    'type': 'audio',
                    'content_type': content_type,
                    'transcription': transcription,
                    'text_processing': text_result,
                    'ai_response': text_result['ai_response']
                }
            else:
                return {
                    'type': 'audio',
                    'content_type': content_type,
                    'transcription': transcription,
                    'ai_response': "음성을 인식할 수 없었습니다. 다시 시도해 주세요."
                }
                
        finally:
            # 임시 파일 정리
            Path(temp_file_path).unlink(missing_ok=True)
    
    async def _generate_ai_response(
        self,
        text: str,
        intent: Dict[str, Any],
        relevant_docs: List[Dict[str, Any]],
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """AI 응답 생성"""
        
        # 컨텍스트 구성
        system_prompt = self._build_system_prompt(intent, relevant_docs, context)
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": text}
        ]
        
        # 이전 대화 기록이 있다면 추가
        if context and 'chat_history' in context:
            for msg in context['chat_history'][-5:]:  # 최근 5개 메시지만
                messages.insert(-1, {
                    "role": msg['role'],
                    "content": msg['content']
                })
        
        # AI 응답 생성
        response = await openai_client.create_chat_completion(
            messages=messages,
            temperature=0.7,
            max_tokens=1000
        )
        
        return response['content']
    
    async def _generate_contextual_response(
        self,
        text: str,
        input_type: str,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """컨텍스트 기반 응답 생성"""
        
        system_prompt = f"""
        당신은 친절하고 도움이 되는 AI 어시스턴트입니다.
        사용자가 {input_type}을 통해 입력한 내용에 대해 적절하고 유용한 응답을 제공하세요.
        
        응답 가이드라인:
        1. 한국어로 자연스럽게 응답하세요
        2. 사용자의 의도를 파악하고 그에 맞는 도움을 제공하세요
        3. 추가 질문이나 도움이 필요한지 물어보세요
        4. 친근하고 전문적인 톤을 유지하세요
        """
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": text}
        ]
        
        response = await openai_client.create_chat_completion(
            messages=messages,
            temperature=0.8,
            max_tokens=500
        )
        
        return response['content']
    
    def _build_system_prompt(
        self,
        intent: Dict[str, Any],
        relevant_docs: List[Dict[str, Any]],
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """시스템 프롬프트 구성"""
        
        base_prompt = """
        당신은 전문적이고 친절한 고객 지원 AI 어시스턴트입니다.
        사용자의 질문에 정확하고 도움이 되는 답변을 제공하세요.
        """
        
        # 의도 정보 추가
        if intent and intent.get('category'):
            base_prompt += f"\\n\\n사용자의 의도: {intent['category']}"
            if intent.get('confidence', 0) > 0.8:
                base_prompt += " (높은 신뢰도)"
        
        # 관련 문서 정보 추가
        if relevant_docs:
            base_prompt += "\\n\\n관련 정보:"
            for doc in relevant_docs[:3]:  # 상위 3개만 사용
                base_prompt += f"\\n- {doc.get('content', '')[:200]}..."
        
        # 추가 컨텍스트 정보
        if context:
            user_info = context.get('user_info', {})
            if user_info.get('name'):
                base_prompt += f"\\n\\n사용자명: {user_info['name']}"
        
        base_prompt += """
        
        응답 가이드라인:
        1. 한국어로 자연스럽게 응답하세요
        2. 정확하고 구체적인 정보를 제공하세요
        3. 필요시 단계별 설명을 포함하세요
        4. 추가 도움이 필요한지 확인하세요
        """
        
        return base_prompt
    
    async def _upload_temp_image(self, image_data: bytes, content_type: str) -> str:
        """임시 이미지 업로드 및 URL 반환"""
        # 실제 구현에서는 임시 스토리지에 업로드하고 URL을 반환
        # 여기서는 예시용으로 로컬 경로를 반환
        import tempfile
        import base64
        
        # Base64 인코딩된 데이터 URL 반환 (개발용)
        encoded = base64.b64encode(image_data).decode('utf-8')
        return f"data:{content_type};base64,{encoded}"
    
    async def _save_temp_audio(self, audio_data: bytes, content_type: str) -> str:
        """임시 오디오 파일 저장"""
        import tempfile
        
        # 파일 확장자 결정
        extension_map = {
            'audio/mpeg': '.mp3',
            'audio/wav': '.wav',
            'audio/ogg': '.ogg',
            'audio/m4a': '.m4a'
        }
        
        extension = extension_map.get(content_type, '.mp3')
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=extension) as temp_file:
            temp_file.write(audio_data)
            return temp_file.name

# 전역 멀티모달 프로세서 인스턴스
multimodal_processor = MultimodalProcessor()
'''

    # 추가 메서드들은 길이 제한으로 인해 주요 부분만 포함
    def get_docker_compose_prod(self) -> str:
        return """# 프로덕션용 Docker Compose 설정
version: '3.8'
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./infrastructure/docker/nginx/nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - frontend
      - backend
  # ... (다른 서비스들)
"""

    def get_pnpm_workspace(self) -> str:
        return """packages:
  - 'frontend'
  - 'backend'
  - 'docs'
"""

    def get_root_package_json(self) -> str:
        return """{
  "name": "ai-chat-service-monorepo",
  "private": true,
  "workspaces": ["frontend", "docs"],
  "scripts": {
    "dev": "make dev",
    "build": "make build",
    "test": "make test"
  }
}"""

    # 나머지 메서드들도 필요에 따라 추가...
    # (길이 제한으로 인해 핵심적인 부분만 포함)

    def get_vite_config(self) -> str:
        return """import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8000',
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true,
      },
    },
  },
})"""

    def get_config_py(self) -> str:
        return '''"""애플리케이션 설정"""
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    """애플리케이션 설정 클래스"""
    
    # 기본 설정
    PROJECT_NAME: str = "AI 채팅 서비스"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"
    
    # 데이터베이스
    DATABASE_URL: str
    REDIS_URL: str
    
    # AI 서비스
    OPENAI_API_KEY: str
    WEAVIATE_URL: str = "http://localhost:8080"
    
    # 보안
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]
    
    class Config:
        env_file = ".env"

settings = Settings()'''

    # 기타 필요한 메서드들은 실제 프로젝트에서 구현하거나 확장 가능
    def get_index_html(self) -> str:
        return """<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/favicon.ico" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI 채팅 서비스</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>"""


def main():
    """메인 실행 함수"""
    import sys

    # 프로젝트명 받기
    project_name = sys.argv[1] if len(sys.argv) > 1 else "ai-chat-service"

    # 프로젝트 생성기 실행
    generator = ProjectStructureGenerator(project_name)
    generator.generate_project()


if __name__ == "__main__":
    main()
