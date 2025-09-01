# 백엔드 & 프론트엔드 린트 설정 완료

## 🚀 설정된 린트 도구들

### 백엔드 (Python)
- **Black**: 코드 포매팅
- **isort**: Import 정렬
- **Flake8**: 코드 스타일 검사
- **MyPy**: 타입 검사
- **Pytest**: 테스트 실행

### 프론트엔드 (TypeScript/React)
- **TypeScript**: 타입 검사
- **Prettier**: 코드 포매팅
- **Vite**: 빠른 개발 서버

## 📋 사용 방법

### 백엔드 린트 실행

```bash
# 백엔드 디렉토리에서
cd backend

# 모든 린트 검사 실행
python scripts/lint.py

# 코드 자동 포매팅
python scripts/format.py

# 개별 도구 실행
black app/                    # 코드 포매팅
isort app/                    # Import 정렬
flake8 app/                   # 스타일 검사
mypy app/                     # 타입 검사
pytest app/tests/             # 테스트 실행
```

### 프론트엔드 린트 실행

```bash
# 프론트엔드 디렉토리에서
cd frontend

# 타입 검사
npm run type-check

# 코드 포매팅
npm run format

# 포매팅 검사
npm run format:check

# 모든 품질 검사
npm run quality

# 자동 수정
npm run quality:fix
```

### 통합 명령어 (루트 디렉토리에서)

```bash
# 전체 린트 검사
make lint

# 전체 코드 자동 수정
make fix

# 개별 실행
make lint-fe     # 프론트엔드만
make lint-be     # 백엔드만
make fix-fe      # 프론트엔드 자동 수정
make fix-be      # 백엔드 자동 수정
```

## ⚙️ 주요 설정 파일들

### 백엔드
- `pyproject.toml`: Python 프로젝트 설정 및 린트 도구 설정
- `.pre-commit-config.yaml`: Pre-commit 훅 설정
- `.flake8`: Flake8 상세 설정
- `scripts/lint.py`: 린트 검사 스크립트
- `scripts/format.py`: 코드 포매팅 스크립트

### 프론트엔드
- `tsconfig.json`: TypeScript 설정
- `.prettierrc.json`: Prettier 포매팅 설정
- `.prettierignore`: Prettier 제외 파일
- `.eslintrc.json`: ESLint 기본 설정
- `.vscode/settings.json`: VS Code 통합 설정

## 🔧 개발 워크플로우

1. **개발 전**: `make setup`으로 의존성 설치
2. **개발 중**: VS Code에서 자동 포매팅 적용
3. **커밋 전**: `make lint`로 코드 품질 검사
4. **문제 발생 시**: `make fix`로 자동 수정

## 📝 권장사항

- **커밋 전에 항상** 린트 검사 실행
- **VS Code 확장팩** 설치: Prettier, ESLint, Python
- **저장 시 자동 포매팅** 활성화
- **타입 검사** 통과 후 빌드 진행

## 🎯 성능 최적화 적용

- **린트 도구 캐싱** 활용
- **점진적 타입 검사** 설정
- **빠른 피드백** 위한 pre-commit 훅
- **병렬 실행** 가능한 검사들 분리

이제 코드 품질이 일관되게 유지되며, 최신 트렌드에 맞는 린팅 환경이 구축되었습니다! 🎉
