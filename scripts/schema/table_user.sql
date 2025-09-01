-- ====================================
-- 👤 사용자 도메인
-- ====================================

-- 사용자 기본 정보 및 인증
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users 
(
    id 				UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	
    username 		VARCHAR(50) UNIQUE NOT NULL,
    password 		VARCHAR(255) NOT NULL,
	email 			VARCHAR(255) UNIQUE NOT NULL,    
    phone 			VARCHAR(20),
	is_verified 	BOOLEAN DEFAULT FALSE,
    status 			VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),    
    last_login 		TIMESTAMP WITH TIME ZONE,
    deleted_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE users IS '사용자 기본 정보 및 인증 데이터를 저장하는 테이블';
COMMENT ON COLUMN users.id IS '사용자 고유 식별자 (UUID)';
COMMENT ON COLUMN users.created_at IS '최초 등록일시';
COMMENT ON COLUMN users.created_by IS '최초 등록자ID';
COMMENT ON COLUMN users.updated_at IS '최종 수정일시';
COMMENT ON COLUMN users.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN users.username IS '사용자 고유 닉네임 (공개 표시명)';
COMMENT ON COLUMN users.password IS '암호화된 비밀번호 해시값';
COMMENT ON COLUMN users.email IS '사용자 이메일 주소 (로그인 ID로 사용)';
COMMENT ON COLUMN users.phone IS '사용자 휴대폰 번호 (선택사항)';
COMMENT ON COLUMN users.is_verified IS '이메일 인증 완료 여부';
COMMENT ON COLUMN users.status IS '사용자 계정 상태 (활성/정지/삭제)';
COMMENT ON COLUMN users.last_login IS '마지막 로그인 일시';
COMMENT ON COLUMN users.deleted_at IS '계정 삭제 일시 (소프트 삭제)';


-- 사용자 프로필 및 개인화 설정
DROP TABLE IF EXISTS user_profiles CASCADE;

CREATE TABLE user_profiles 
(
	id 				UUID PRIMARY KEY DEFAULT gen_random_uuid(),    
    created_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 		UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 		TIMESTAMP WITH TIME ZONE,
    updated_by 		UUID REFERENCES users(id) ON DELETE CASCADE,	
	
	user_id 		UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	full_name 		VARCHAR(100),
    profile_image 	TEXT,
    bio 			TEXT,
    timezone 		VARCHAR(50) DEFAULT 'UTC',
    language 		VARCHAR(10) DEFAULT 'en',
    country_code 	VARCHAR(3),
    birth_date 		DATE,
    occupation 		VARCHAR(100)    
);

COMMENT ON TABLE user_profiles IS '사용자 상세 프로필 및 개인화 정보';
COMMENT ON COLUMN user_profiles.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN user_profiles.created_at IS '최초 등록일시';
COMMENT ON COLUMN user_profiles.created_by IS '최초 등록자ID';
COMMENT ON COLUMN user_profiles.updated_at IS '최종 수정일시';
COMMENT ON COLUMN user_profiles.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN user_profiles.user_id IS '사용자 ID (users 테이블 참조)';
COMMENT ON COLUMN user_profiles.full_name IS '이름 (실명 또는 별명)';
COMMENT ON COLUMN user_profiles.profile_image IS '프로필 이미지 URL';
COMMENT ON COLUMN user_profiles.bio IS '사용자 자기소개 텍스트';
COMMENT ON COLUMN user_profiles.timezone IS '사용자 시간대 설정 (예: Asia/Seoul)';
COMMENT ON COLUMN user_profiles.language IS '선호 언어 코드 (ISO 639-1)';
COMMENT ON COLUMN user_profiles.country_code IS '국가 코드 (ISO 3166-1 alpha-3)';
COMMENT ON COLUMN user_profiles.birth_date IS '생년월일 (개인정보 보호 주의)';
COMMENT ON COLUMN user_profiles.occupation IS '직업 또는 직무';


-- UI/UX 설정 및 AI 모델 선호도
DROP TABLE IF EXISTS user_preferences CASCADE;

CREATE TABLE user_preferences 
(
	id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),    
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,	
	
    user_id 			UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    theme 				VARCHAR(20) DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'auto')),
    font_size 			VARCHAR(10) DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large')),
    base_model 			VARCHAR(50),
    max_tokens 			INTEGER DEFAULT 4000,
    temperature 		DECIMAL(3,2) DEFAULT 0.7,
    is_notifications 	BOOLEAN DEFAULT TRUE,
    enable_sound 		BOOLEAN DEFAULT TRUE,
    is_auto_save 		BOOLEAN DEFAULT TRUE,
    privacy_settings 	JSONB DEFAULT '{}',
	ui_settings 		JSONB DEFAULT '{}'
);

COMMENT ON TABLE user_preferences IS '사용자 개인화 설정 및 AI 모델 선호도';
COMMENT ON COLUMN user_preferences.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN user_preferences.created_at IS '최초 등록일시';
COMMENT ON COLUMN user_preferences.created_by IS '최초 등록자ID';
COMMENT ON COLUMN user_preferences.updated_at IS '최종 수정일시';
COMMENT ON COLUMN user_preferences.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN user_preferences.user_id IS '설정 소유자 사용자 ID';
COMMENT ON COLUMN user_preferences.theme IS 'UI 테마 설정 (라이트/다크/자동)';
COMMENT ON COLUMN user_preferences.font_size IS '채팅 폰트 크기 설정';
COMMENT ON COLUMN user_preferences.base_model IS '기본 사용 AI 모델명';
COMMENT ON COLUMN user_preferences.max_tokens IS '요청당 최대 토큰 수 제한';
COMMENT ON COLUMN user_preferences.temperature IS 'AI 응답 창의성 수준 (0.0-1.0)';
COMMENT ON COLUMN user_preferences.is_notifications IS '알림 수신 활성화 여부';
COMMENT ON COLUMN user_preferences.enable_sound IS '알림음 활성화 여부';
COMMENT ON COLUMN user_preferences.is_auto_save IS '대화 자동 저장 여부';
COMMENT ON COLUMN user_preferences.privacy_settings IS '개인정보 보호 설정 (JSON)';
COMMENT ON COLUMN user_preferences.ui_settings IS 'UI 커스터마이징 설정 (JSON)';


-- 로그인 세션 및 디바이스 관리
CREATE TABLE sessions 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),    
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token 				VARCHAR(255) UNIQUE NOT NULL,
    device_id 			VARCHAR(255),
    device_type 		VARCHAR(50),
    device_name 		VARCHAR(100),
    ip_address 			INET,
    user_agent 			TEXT,
    is_active 			BOOLEAN DEFAULT TRUE,
    expires_at 			TIMESTAMP WITH TIME ZONE NOT NULL,
    last_active		 	TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE sessions IS '사용자 로그인 세션 및 디바이스 정보 관리';
COMMENT ON COLUMN sessions.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN sessions.created_at IS '최초 등록일시';
COMMENT ON COLUMN sessions.created_by IS '최초 등록자ID';
COMMENT ON COLUMN sessions.updated_at IS '최종 수정일시';
COMMENT ON COLUMN sessions.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN sessions.user_id IS '세션 소유자 사용자 ID';
COMMENT ON COLUMN sessions.token IS '세션 인증 토큰 (JWT 또는 랜덤 토큰)';
COMMENT ON COLUMN sessions.device_id IS '디바이스 고유 식별자 (브라우저 핑거프린트 등)';
COMMENT ON COLUMN sessions.device_type IS '디바이스 유형 (web/mobile/desktop)';
COMMENT ON COLUMN sessions.device_name IS '디바이스 이름 (브라우저명, 기기명 등)';
COMMENT ON COLUMN sessions.ip_address IS '접속 IP 주소';
COMMENT ON COLUMN sessions.user_agent IS '브라우저 User-Agent 정보';
COMMENT ON COLUMN sessions.is_active IS '세션 활성 상태';
COMMENT ON COLUMN sessions.expires_at IS '세션 만료 일시';
COMMENT ON COLUMN sessions.last_active IS '마지막 활동 일시';