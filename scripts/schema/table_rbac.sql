-- ====================================
-- 표준 RBAC 테이블 구조
-- ====================================

-- 역할 정의 테이블
DROP TABLE IF EXISTS roles CASCADE;

CREATE TABLE roles 
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,

    name       		VARCHAR(50) UNIQUE NOT NULL,
    description     TEXT,
    level           INTEGER DEFAULT 0, -- 역할 계층 (숫자가 높을수록 상위 역할)
    is_system       BOOLEAN DEFAULT FALSE, -- 시스템 기본 역할 여부
    is_active       BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE roles IS '시스템 역할 정의 및 계층 구조';
COMMENT ON COLUMN roles.id IS '역할 고유 식별자';
COMMENT ON COLUMN roles.created_at IS '최초 등록일시';
COMMENT ON COLUMN roles.created_by IS '최초 등록자ID';
COMMENT ON COLUMN roles.updated_at IS '최종 수정일시';
COMMENT ON COLUMN roles.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN roles.name IS '역할명';
COMMENT ON COLUMN roles.description IS '역할 설명 및 책임 범위';
COMMENT ON COLUMN roles.level IS '역할 계층 레벨 (0=일반사용자, 100=시스템관리자)';
COMMENT ON COLUMN roles.is_system IS '시스템 기본 역할 여부 (삭제 불가)';
COMMENT ON COLUMN roles.is_active IS '활성화 여부';


-- 권한 정의 테이블  
DROP TABLE IF EXISTS permissions CASCADE;

CREATE TABLE permissions 
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	
    name            VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT,
    resource        VARCHAR(50) NOT NULL, -- 권한이 적용되는 리소스
    action          VARCHAR(50) NOT NULL, -- 수행 가능한 액션
    category        VARCHAR(50), -- 권한 카테고리 (ui, api, data 등)
    is_system       BOOLEAN DEFAULT FALSE,
    is_active       BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE permissions IS '시스템 권한 정의 및 분류';
COMMENT ON COLUMN permissions.id IS '권한 고유 식별자';
COMMENT ON COLUMN permissions.created_at IS '최초 등록일시';
COMMENT ON COLUMN permissions.created_by IS '최초 등록자ID';
COMMENT ON COLUMN permissions.updated_at IS '최종 수정일시';
COMMENT ON COLUMN permissions.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN permissions.name IS '권한 내부 식별명';
COMMENT ON COLUMN permissions.description IS '권한 설명';
COMMENT ON COLUMN permissions.resource IS '권한 대상 리소스 (users, conversations, files 등)';
COMMENT ON COLUMN permissions.action IS '허용 액션 (create, read, update, delete, execute)';
COMMENT ON COLUMN permissions.category IS '권한 분류 (ui/api/data/system)';
COMMENT ON COLUMN permissions.is_system IS '시스템 기본 역할 여부 (삭제 불가)';
COMMENT ON COLUMN permissions.is_active IS '활성화 여부';


-- 사용자-역할 매핑 테이블 (다대다)
DROP TABLE IF EXISTS user_roles CASCADE;

CREATE TABLE user_roles 
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by     UUID REFERENCES users(id) ON DELETE SET NULL,
    assigned_at     TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at      TIMESTAMP WITH TIME ZONE, -- 임시 역할 부여용
    is_active       BOOLEAN DEFAULT TRUE,

    UNIQUE(user_id, role_id)
);

COMMENT ON TABLE user_roles IS '사용자별 역할 할당 및 관리';
COMMENT ON COLUMN user_roles.id IS '권한 고유 식별자';
COMMENT ON COLUMN user_roles.created_at IS '최초 등록일시';
COMMENT ON COLUMN user_roles.created_by IS '최초 등록자ID';
COMMENT ON COLUMN user_roles.updated_at IS '최종 수정일시';
COMMENT ON COLUMN user_roles.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN user_roles.user_id IS '사용자 ID';
COMMENT ON COLUMN user_roles.role_id IS '역할 ID';
COMMENT ON COLUMN user_roles.assigned_by IS '역할을 할당한 관리자 ID';
COMMENT ON COLUMN user_roles.assigned_at IS '역할을 할당한 일시';
COMMENT ON COLUMN user_roles.expires_at IS '역할 만료 일시 (임시 권한용)';
COMMENT ON COLUMN user_roles.is_active IS '활성화여부';


-- 역할-권한 매핑 테이블 (다대다)
DROP TABLE IF EXISTS role_permissions CASCADE;

CREATE TABLE role_permissions 
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,

    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_by      UUID REFERENCES users(id) ON DELETE SET NULL,
    granted_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(role_id, permission_id)
);

COMMENT ON TABLE role_permissions IS '역할별 권한 매핑 및 부여 이력';
COMMENT ON COLUMN role_permissions.id IS '고유 식별자';
COMMENT ON COLUMN role_permissions.created_at IS '최초 등록일시';
COMMENT ON COLUMN role_permissions.created_by IS '최초 등록자ID';
COMMENT ON COLUMN role_permissions.updated_at IS '최종 수정일시';
COMMENT ON COLUMN role_permissions.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN role_permissions.role_id IS '역할 ID';
COMMENT ON COLUMN role_permissions.role_id IS '권한 ID';
COMMENT ON COLUMN role_permissions.granted_by IS '권한을 부여한 관리자 ID';
COMMENT ON COLUMN role_permissions.granted_at IS '권한을 부여한 일시';


-- 사용자별 직접 권한 (예외적 권한 부여용)
DROP TABLE IF EXISTS user_permissions CASCADE;

CREATE TABLE user_permissions 
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,

    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    permission_type VARCHAR(10) DEFAULT 'grant' CHECK (permission_type IN ('grant', 'deny')),
    granted_by      UUID REFERENCES users(id) ON DELETE SET NULL,
    granted_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason          TEXT, -- 직접 권한 부여 사유
    expires_at      TIMESTAMP WITH TIME ZONE, -- 임시 권한용

    UNIQUE(user_id, permission_id)
);

COMMENT ON TABLE user_permissions IS '사용자별 직접 권한 부여 (예외 상황용)';
COMMENT ON COLUMN user_permissions.id IS '고유 식별자';
COMMENT ON COLUMN user_permissions.created_at IS '최초 등록일시';
COMMENT ON COLUMN user_permissions.created_by IS '최초 등록자ID';
COMMENT ON COLUMN user_permissions.updated_at IS '최종 수정일시';
COMMENT ON COLUMN user_permissions.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN user_permissions.user_id IS '사용자 ID';
COMMENT ON COLUMN user_permissions.permission_id IS '권한 ID';
COMMENT ON COLUMN user_permissions.permission_type IS '권한 유형 (허용/거부)';
COMMENT ON COLUMN user_permissions.granted_by IS '권한을 부여한 관리자 ID';
COMMENT ON COLUMN user_permissions.granted_at IS '권한을 부여한 일시';
COMMENT ON COLUMN user_permissions.reason IS '직접 권한 부여/거부 사유';
COMMENT ON COLUMN user_permissions.expires_at IS '해지일시';