---
applyTo: '**/*.ts, **/*.tsx, **/*.js, **/*.jsx, **/*.py, **/*.sh, **/*.json, **/*.md'
---
Coding standards, domain knowledge, and preferences that AI should follow.

# 구성 가이드라인
- 모든 소스 파일에 주석, 설명 및 로깅을 한국어로 작성합니다.
- 한국어를 사용할 때는 UTF-8 인코딩을 사용합니다.
- 라우터, 서비스, 컴포넌트, 유틸리티 등과 같은 파일 이름은 영어로 작성합니다.
- 기능별로 파일을 분리하고, 각 파일의 이름은 해당 기능을 명확하게 나타내야 합니다.
- 예를 들어, `userService.ts`, `authRouter.ts`, `dataUtils.js` 등과 같이 작성합니다.

# 프로젝트 구조
## 백엔드 구조
- 프로젝트 구조는 기능별로 나누어 구성합니다.
- 각 기능은 독립적인 모듈로 개발되어야 하며, 서로 간의 의존성을 최소화해야 합니다.
- 공통적으로 사용되는 유틸리티 함수나 라이브러리는 별도의 모듈로 분리하여 관리합니다.
- 예를 들어, `user`, `auth`, `product`, `order` 등의 디렉토리를 생성하고, 각 디렉토리 내에 관련된 파일들을 배치합니다.
- API 엔드포인트는 RESTful 또는 GraphQL 규칙을 따릅니다.


## 프론트엔드 구조
- 프로젝트 구조는 기능별로 나누어 구성합니다.
- 각 기능은 독립적인 모듈로 개발되어야 하며, 서로 간의 의존성을 최소화해야 합니다.
- 공통적으로 사용되는 유틸리티 함수나 라이브러리는 별도의 모듈로 분리하여 관리합니다.
- 예를 들어, `user`, `auth`, `product`, `order` 등의 디렉토리를 생성하고, 각 디렉토리 내에 관련된 파일들을 배치합니다.


# 규칙 정의
## 파이썬 코드 규칙
- Import block is un-sorted or un-formatted
- import 순서는 Ruff 규칙에 따를 것 (I001)
- `Multi-line docstring summary should start at the first line` Ruff 규칙에 따를 것 (D212)
- `Optional` 형식은 사용하지 않고 `X | None` 형식을 사용할 것
- `datetime.utcnow()`와 같은 naive datetime 객체는 사용하지 않을 것. 
- `datetime.now(timezone.utc)`와 같은 timezone-aware datetime 객체를 사용하지 않을 것.
- `datetime.now(datetime.UTC)`또는 `datetime.now(UTC)`를 사용할 것 (Python 3.11+ / Ruff 규칙 준수)
- 함수 및 메서드의 매개변수와 반환 값에 타입 힌트를 사용할 것
- 모델, 클래스 단위로 파일을 분리할 것
- schema 클래스는 Request, Response를 붙여서 작성할 것
- except는 구체적인 예외 클래스를 사용하여 처리할 것 (예: `except ValueError:`)
- 최대한 `Catching too general exception Exception` 오류 메시지가 보이지 않도록 처리해줘.
- 불필요한 else 문은 제거할 것
- 불필요한 pass 문은 제거할 것
- 불필요한 return 문은 제거할 것
- 로깅은 % 포매팅을 사용하고 그 외는 f-string을 사용할 것
- `Import outside toplevel`은 사용하지 않을 것. (예: 함수 내부에서 import하는 것) 최상위로 이동할 것
- 코드는 단락 아래 한줄 띄우기

## 네이밍 규칙
- 함수 및 변수 이름은 snake_case를 사용할 것
- 클래스 이름은 PascalCase를 사용할 것
- 상수 이름은 UPPER_SNAKE_CASE를 사용할 것
- 파일 및 디렉토리 이름은 kebab-case를 사용할 것
- 데이터베이스 테이블 및 컬럼 이름은 snake_case를 사용할 것
- API 라우터 함수명은 snake_case + `_endpoint` 접미사를 사용하여 명확하게 구분합니다. 예: `get_user_endpoint`, `create_order_endpoint`.

## SQL 규칙
- 데이터베이스 스키마 정보는 `/scripts/schema` 폴더의 `table_*.sql` 파일을 참고할 것
- SQLAlchemy ORM 모델에서 컬럼 정의 시 `Column` 대신 `mapped_column`을 사용할 것
- SQLAlchemy ORM 모델에서 숫자 타입 컬럼은 `Integer` 대신 `Numeric`을 사용할 것
- SQLAlchemy ORM 모델에서 외래키 설정 시 `ForeignKey`에 `ondelete="CASCADE"` 옵션을 사용할 것
- SQLAlchemy ORM 모델에서 관계 설정 시 `relationship`에 `foreign_keys` 옵션을 명시할 것
- SQLAlchemy ORM 모델에서 관계 설정 시 `back_populates` 옵션을 사용할 것
- 텍스트로 SQL을 작성할 때는 항상 `text()` 함수로 감쌀 것
- SQL 쿼리문에서 SQL 명령어(예약어)는 대문자로 작성할 것 (예: `SELECT`, `FROM`, `WHERE`)
- SQL 쿼리문에서 테이블 및 컬럼 이름은 소문자로 작성
- SQL 쿼리문에서 들여쓰기는 4칸 스페이스로 할 것
- SQL 쿼리문에서 SQL 명령어(예약어)는 줄바꿈을 할 것
- SQL 쿼리문에서 AND, OR 조건은 각 조건마다 줄바꿈을 할 것
- SQL 쿼리문에서 JOIN 절은 JOIN 키워드 기준으로 줄바꿈을 할 것
- SQL 쿼리문에서 서브쿼리는 괄호로 감싸고, 괄호 안쪽은 한 칸 들여쓰기를 할 것
- SQL 쿼리문에서 서브쿼리의 SELECT, FROM, WHERE 절은 괄호 안쪽에서 줄바꿈을 할 것
- SELECT 구문 예제:
    `
    """
    SELECT 
        content, created_at 
    FROM 
        messages 
    WHERE 
        conversation_id = :cid 
    AND title = :title
    ORDER BY 
        created_at DESC 
    LIMIT 1
    """
    `
- INSERT 구문 예제:
    `
    """
    INSERT INTO conversations 
    (
        created_at, user_id, title
    ) 
    VALUES 
    (
        now(), now(), :user_id, :title
    ) 
    RETURNING id
    """
    `
- UPDATE 구문 예제:
    `
    """
    UPDATE 
        conversations
    SET 
        updated_at = now(),
        title = :title
    WHERE id = :id
    """
    `

## 통신 및 레이어별 구현 가이드
<!-- - GraphQL + SSE/WebSocket + HTTP/3 조합으로 구현할 것
- REST API는 사용하지 않을 것
- API 계층: GraphQL (데이터 유연성) + gRPC (고성능 작업)
- 실시간 계층: SSE (알림) + WebSocket (상호작용)
- 전송 계층: HTTP/3 (가능한 모든 곳에서)
- 인증 계층: OAuth2 + JWT (표준화된 보안)
- 데이터 계층: PostgreSQL + Redis (신뢰성과 속도)
- 캐싱 계층: CDN + Redis (빠른 응답)
- 로깅 계층: ELK 스택 (중앙 집중식 로깅)
- 모니터링 계층: Prometheus + Grafana (실시간 모니터링)
- CI/CD 계층: GitHub Actions + Docker + Kubernetes (자동화된 배포)
- 보안 계층: SSL/TLS + WAF (데이터 보호)
- 백업 계층: 정기 백업 + 재해 복구 (데이터 안전성)
- 문서화 계층: Swagger + GraphQL Playground (명확한 API 문서화)
- 테스트 계층: Jest + PyTest (철저한 테스트)
- 버전 관리 계층: Git + GitFlow (효율적인 협업)
- 협업 계층: Slack + Jira (원활한 커뮤니케이션)
- 프로젝트 관리 계층: Agile + Scrum (유연한 개발 프로세스)
- 코드 스타일 계층: Prettier + ESLint + Pylint (일관된 코드 스타일) -->

## 주석 규칙
1. 한 줄 주석 (#)
    - 코드 라인 위에 작성
    - 코드 라인과 한 칸 띄우기
    - 코드 라인과 동일한 들여쓰기 수준으로 작성
    - 주석 기호(#) 뒤에 한 칸 띄우기
    - 문장 끝에 마침표(.) 붙이기
    - 예시:
      ```python
      # 사용자 ID로 사용자 정보를 조회합니다.
      user = get_user_by_id(user_id)
      ```
2. Docstring (함수/클래스 설명)
    - PEP 257 표준을 따르며, """ 또는 '''를 사용합니다.
    - 함수/클래스 정의 바로 아래에 작성
    - 첫 줄은 함수/클래스의 간단한 설명으로 시작하며, 마침표(.)로 끝납니다.
    - 두 번째 줄은 빈 줄로 둡니다.
    - 세 번째 줄부터는 자세한 설명을 작성합니다.
    - 예시:
      ```python
      def calculate_sum(a, b):
          """
          두 숫자의 합을 계산합니다.

          이 함수는 두 개의 숫자를 입력받아 그 합을 반환합니다.
          """
          return a + b
      ```
3. 클래스 Docstring
    - 클래스 정의 바로 아래에 작성
    - 첫 줄은 클래스의 간단한 설명으로 시작하며, 마침표(.)로 끝납니다.
    - 두 번째 줄은 빈 줄로 둡니다.
    - 세 번째 줄부터는 클래스의 목적, 사용법, 주요 속성 및 메서드에 대한 설명을 작성합니다.
    - 예시:
      ```python
      class UserProfile:
          """
          사용자 프로필 정보를 관리하는 클래스.

          이 클래스는 사용자 이름, 이메일, 나이 등의 프로필 정보를 저장하고 관리합니다.
          주요 메서드로는 프로필 업데이트, 정보 조회 등이 있습니다.
          """
          def __init__(self, name, email):
              self.name = name
              self.email = email
      ```
4. 모듈 레벨 Docstring
    - 파일 맨 위에 작성
    - 첫 줄은 모듈의 간단한 설명으로 시작하며, 마침표(.)로 끝납니다.
    - 두 번째 줄은 빈 줄로 둡니다.
    - 세 번째 줄부터는 모듈의 목적, 주요 기능 및 사용법에 대한 설명을 작성합니다.
    - 예시:
      ```python
      """
      ResNet 모델 구현

      이 모듈은 ResNet-18, ResNet-34, ResNet-50 등의 
      잔차 신경망 아키텍처를 구현합니다.

      Author: 홍길동
      Date: 2025-08-25
      Version: 1.0
      """
      from database import db_connection
      ```
5. 타입 힌트와 함께 사용
    - 함수 매개변수와 반환 값에 타입 힌트를 사용할 때도 주석은 동일한 규칙을 따릅니다.
    - 예시:
      ```python
      def fetch_user(user_id: int) -> dict:
          """
          사용자 ID로 사용자 정보를 조회합니다.

          Args:
              user_id (int): 조회할 사용자의 ID.

          Returns:
              dict: 사용자 정보가 담긴 딕셔너리.
          """
          # 데이터베이스에서 사용자 정보를 가져옵니다.
          user = db.get_user(user_id)
          return user
6. 주요 권장사항:
    - PEP 257 표준을 따르세요
    - Google Style 또는 NumPy Style docstring 형식 사용
    - 모델 아키텍처, 파라미터, 입출력 형태를 명확히 기술
    - 수식이나 논문 참조가 있다면 포함
    - 예제 코드 제공 시 Examples: 섹션 활용

