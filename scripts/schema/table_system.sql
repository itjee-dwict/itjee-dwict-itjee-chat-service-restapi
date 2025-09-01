-- ====================================
-- 🔄 시스템 운영 도메인
-- ====================================

-- 기능 플래그 및 A/B 테스팅
DROP TABLE IF EXISTS feature_flags CASCADE;

CREATE TABLE feature_flags 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    flag_name 			VARCHAR(100) UNIQUE NOT NULL,
    description 		TEXT,
    flag_type 			VARCHAR(20) DEFAULT 'boolean' CHECK (flag_type IN ('boolean', 'string', 'number', 'json')),
    default_value 		JSONB,
    is_enabled 			BOOLEAN DEFAULT FALSE,
    rollout_percentage 	INTEGER DEFAULT 0 CHECK (rollout_percentage >= 0 AND rollout_percentage <= 100),
    target_users 		JSONB DEFAULT '{}',
    environment 		VARCHAR(20) DEFAULT 'production'
);

COMMENT ON TABLE feature_flags IS '기능 플래그 및 A/B 테스팅 설정 관리';
COMMENT ON COLUMN feature_flags.id IS '기능 플래그 고유 식별자';
COMMENT ON COLUMN feature_flags.created_at IS '최초등록일시';
COMMENT ON COLUMN feature_flags.created_by IS '최초등록자ID';
COMMENT ON COLUMN feature_flags.updated_at IS '최종수정일시';
COMMENT ON COLUMN feature_flags.updated_by IS '최종수정자ID';
COMMENT ON COLUMN feature_flags.flag_name IS '플래그 이름 (코드에서 참조용)';
COMMENT ON COLUMN feature_flags.description IS '플래그 설명 및 목적';
COMMENT ON COLUMN feature_flags.flag_type IS '플래그 값 유형';
COMMENT ON COLUMN feature_flags.default_value IS '기본값 (JSON 형태)';
COMMENT ON COLUMN feature_flags.is_enabled IS '플래그 전역 활성화 여부';
COMMENT ON COLUMN feature_flags.rollout_percentage IS '점진적 배포 비율 (0-100%)';
COMMENT ON COLUMN feature_flags.target_users IS '특정 사용자 타겟팅 설정 (JSON)';
COMMENT ON COLUMN feature_flags.environment IS '적용 환경 (dev/staging/production)';


-- 시스템 전역 설정값
DROP TABLE IF EXISTS system_configurations CASCADE;

CREATE TABLE system_configurations 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    config_key 			VARCHAR(100) UNIQUE NOT NULL,
    config_value 		JSONB NOT NULL,
    config_type 		VARCHAR(20) DEFAULT 'string',
    description 		TEXT,
    is_sensitive 		BOOLEAN DEFAULT FALSE,
    environment 		VARCHAR(20) DEFAULT 'production'
);

COMMENT ON TABLE system_configurations IS '시스템 전역 설정값 및 환경변수 관리';
COMMENT ON COLUMN system_configurations.id IS '설정 레코드 고유 식별자';
COMMENT ON COLUMN system_configurations.created_at IS '최초등록일시';
COMMENT ON COLUMN system_configurations.created_by IS '최초등록자ID';
COMMENT ON COLUMN system_configurations.updated_at IS '최종수정일시';
COMMENT ON COLUMN system_configurations.updated_by IS '최종수정자ID';
COMMENT ON COLUMN system_configurations.config_key IS '설정 키 (고유 식별자)';
COMMENT ON COLUMN system_configurations.config_value IS '설정값 (JSON 형태로 저장)';
COMMENT ON COLUMN system_configurations.config_type IS '설정값 데이터 타입';
COMMENT ON COLUMN system_configurations.description IS '설정 설명 및 용도';
COMMENT ON COLUMN system_configurations.is_sensitive IS '민감정보 여부 (로그 마스킹)';
COMMENT ON COLUMN system_configurations.environment IS '적용 환경';


-- 백그라운드 작업 큐 관리
DROP TABLE IF EXISTS background_jobs CASCADE;

CREATE TABLE background_jobs 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    job_type 			VARCHAR(50) NOT NULL,
    status 				VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
    priority 			INTEGER DEFAULT 5,
    payload 			JSONB NOT NULL,
    result 				JSONB,
    error_message 		TEXT,
    retry_count 		INTEGER DEFAULT 0,
    max_retries 		INTEGER DEFAULT 3,
    scheduled_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at 			TIMESTAMP WITH TIME ZONE,
    completed_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE background_jobs IS '백그라운드 작업 큐 및 작업 상태 관리';
COMMENT ON COLUMN background_jobs.id IS '백그라운드 작업 고유 식별자';
COMMENT ON COLUMN background_jobs.created_at IS '최초등록일시';
COMMENT ON COLUMN background_jobs.created_by IS '최초등록자ID';
COMMENT ON COLUMN background_jobs.updated_at IS '최종수정일시';
COMMENT ON COLUMN background_jobs.updated_by IS '최종수정자ID';
COMMENT ON COLUMN background_jobs.job_type IS '작업 유형 (email/export/cleanup/analytics 등)';
COMMENT ON COLUMN background_jobs.status IS '작업 상태';
COMMENT ON COLUMN background_jobs.priority IS '작업 우선순위 (1-10, 높을수록 우선)';
COMMENT ON COLUMN background_jobs.payload IS '작업 입력 데이터 (JSON)';
COMMENT ON COLUMN background_jobs.result IS '작업 결과 데이터 (JSON)';
COMMENT ON COLUMN background_jobs.error_message IS '작업 실패시 오류 메시지';
COMMENT ON COLUMN background_jobs.retry_count IS '현재 재시도 횟수';
COMMENT ON COLUMN background_jobs.max_retries IS '최대 재시도 횟수';
COMMENT ON COLUMN background_jobs.scheduled_at IS '작업 예약 일시';
COMMENT ON COLUMN background_jobs.started_at IS '작업 시작 일시';
COMMENT ON COLUMN background_jobs.completed_at IS '작업 완료 일시';


-- 알림 템플릿 및 채널 설정
DROP TABLE IF EXISTS notification_templates CASCADE;

CREATE TABLE notification_templates 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    template_name 		VARCHAR(100) UNIQUE NOT NULL,
    template_type 		VARCHAR(50) NOT NULL,
    subject 			TEXT,
    content				TEXT NOT NULL,
    variables 			JSONB DEFAULT '[]',
    channels 			TEXT[] NOT NULL,
    is_active 			BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE notification_templates IS '다양한 채널용 알림 템플릿 관리';
COMMENT ON COLUMN notification_templates.id IS '알림 템플릿 고유 식별자';
COMMENT ON COLUMN notification_templates.created_at IS '최초등록일시';
COMMENT ON COLUMN notification_templates.created_by IS '최초등록자ID';
COMMENT ON COLUMN notification_templates.updated_at IS '최종수정일시';
COMMENT ON COLUMN notification_templates.updated_by IS '최종수정자ID';
COMMENT ON COLUMN notification_templates.template_name IS '템플릿 고유 이름';
COMMENT ON COLUMN notification_templates.template_type IS '알림 유형 (welcome/password_reset/billing 등)';
COMMENT ON COLUMN notification_templates.subject IS '제목 템플릿 (이메일용)';
COMMENT ON COLUMN notification_templates.content IS '본문 템플릿 (변수 치환 지원)';
COMMENT ON COLUMN notification_templates.variables IS '템플릿 변수 정의 배열 (JSON)';
COMMENT ON COLUMN notification_templates.channels IS '전송 채널 배열 (email/sms/push/in_app)';
COMMENT ON COLUMN notification_templates.is_active IS '템플릿 활성 상태';


-- 에러 발생 및 추적 로그
DROP TABLE IF EXISTS error_tracking CASCADE;

CREATE TABLE error_tracking 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    error_hash 			VARCHAR(64) NOT NULL,
    error_type 			VARCHAR(100) NOT NULL,
    error_message 		TEXT NOT NULL,
    stack_trace 		TEXT,
    user_id 			UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id 			UUID REFERENCES sessions(id) ON DELETE SET NULL,
    request_url 		TEXT,
    request_method 		VARCHAR(10),
    request_headers 	JSONB,
    request_body 		JSONB,
    environment 		VARCHAR(20) DEFAULT 'production',
    severity 			VARCHAR(20) DEFAULT 'error' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    occurrence_count 	INTEGER DEFAULT 1,
    first_seen_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_seen_at 		TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE error_tracking IS '시스템 에러 추적 및 그룹화 관리';
COMMENT ON COLUMN error_tracking.id IS '에러 추적 레코드 고유 식별자';
COMMENT ON COLUMN error_tracking.created_at IS '최초등록일시';
COMMENT ON COLUMN error_tracking.created_by IS '최초등록자ID';
COMMENT ON COLUMN error_tracking.updated_at IS '최종수정일시';
COMMENT ON COLUMN error_tracking.updated_by IS '최종수정자ID';
COMMENT ON COLUMN error_tracking.error_hash IS '동일 에러 그룹화용 해시값';
COMMENT ON COLUMN error_tracking.error_type IS '에러 유형 (Exception 클래스명 등)';
COMMENT ON COLUMN error_tracking.error_message IS '에러 메시지';
COMMENT ON COLUMN error_tracking.stack_trace IS '에러 스택 트레이스';
COMMENT ON COLUMN error_tracking.user_id IS '에러 발생 사용자 ID';
COMMENT ON COLUMN error_tracking.session_id IS '에러 발생 세션 ID';
COMMENT ON COLUMN error_tracking.request_url IS '에러 발생 요청 URL';
COMMENT ON COLUMN error_tracking.request_method IS 'HTTP 메서드';
COMMENT ON COLUMN error_tracking.request_headers IS '요청 헤더 정보 (JSON)';
COMMENT ON COLUMN error_tracking.request_body IS '요청 본문 데이터 (JSON)';
COMMENT ON COLUMN error_tracking.environment IS '에러 발생 환경';
COMMENT ON COLUMN error_tracking.severity IS '에러 심각도';
COMMENT ON COLUMN error_tracking.occurrence_count IS '동일 에러 발생 횟수';
COMMENT ON COLUMN error_tracking.first_seen_at IS '에러 최초 발생 일시';
COMMENT ON COLUMN error_tracking.last_seen_at IS '에러 최근 발생 일시';
COMMENT ON COLUMN error_tracking.resolved_at IS '에러 해결 완료 일시';