-- ====================================
-- 🔐 보안 & 권한 도메인
-- ====================================

-- API 키 관리 및 권한 설정
DROP TABLE IF EXISTS api_keys CASCADE;

CREATE TABLE api_keys 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
    owner_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_name 			VARCHAR(100) NOT NULL,
    key_prefix 			VARCHAR(20) NOT NULL,
    key_hash 			VARCHAR(255) NOT NULL,
    permissions 		JSONB DEFAULT '{}',
    allowed_ips 		INET[],
    allowed_domains 	TEXT[],
    rate_limit 			INTEGER DEFAULT 1000,
    last_used 			TIMESTAMP WITH TIME ZONE,
    usage_count 		INTEGER DEFAULT 0,
    expires_at 			TIMESTAMP WITH TIME ZONE,
    is_active 			BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE api_keys IS 'API 키 관리 및 접근 권한 제어';
COMMENT ON COLUMN api_keys.id IS 'API 키 레코드 고유 식별자';
COMMENT ON COLUMN api_keys.created_at IS '최초등록일시';
COMMENT ON COLUMN api_keys.created_by IS '최초등록자ID';
COMMENT ON COLUMN api_keys.updated_at IS '최종수정일시';
COMMENT ON COLUMN api_keys.updated_by IS '최종수정자ID';
COMMENT ON COLUMN api_keys.owner_id IS 'API 키 소유자 사용자 ID';
COMMENT ON COLUMN api_keys.key_name IS 'API 키 별칭 (사용자 지정)';
COMMENT ON COLUMN api_keys.key_prefix IS 'API 키 접두사 (공개 표시용)';
COMMENT ON COLUMN api_keys.key_hash IS '암호화된 API 키 해시값';
COMMENT ON COLUMN api_keys.permissions IS 'API 권한 설정 (엔드포인트별)';
COMMENT ON COLUMN api_keys.allowed_ips IS '허용된 IP 주소 배열';
COMMENT ON COLUMN api_keys.allowed_domains IS '허용된 도메인 배열';
COMMENT ON COLUMN api_keys.rate_limit IS '시간당 요청 제한';
COMMENT ON COLUMN api_keys.last_used IS '마지막 사용 일시';
COMMENT ON COLUMN api_keys.usage_count IS '총 사용 횟수';
COMMENT ON COLUMN api_keys.expires_at IS 'API 키 만료 일시';
COMMENT ON COLUMN api_keys.is_active IS 'API 키 활성 상태';


-- 사용자별 요청 제한 관리
DROP TABLE IF EXISTS rate_limits CASCADE;

CREATE TABLE rate_limits 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
    user_id 			UUID REFERENCES users(id) ON DELETE CASCADE,
    api_key_id 			UUID REFERENCES api_keys(id) ON DELETE CASCADE,
    ip_address 			INET,
    limit_type 			VARCHAR(50) NOT NULL,
    time_window 		VARCHAR(20) NOT NULL,
    max_requests 		INTEGER NOT NULL,
    current_requests 	INTEGER DEFAULT 0,
    window_start 		TIMESTAMP WITH TIME ZONE NOT NULL,
    window_close 		TIMESTAMP WITH TIME ZONE NOT NULL
);

COMMENT ON TABLE rate_limits IS '사용자/IP별 요청 제한 및 실시간 추적';
COMMENT ON COLUMN rate_limits.id IS '요청 제한 레코드 고유 식별자';
COMMENT ON COLUMN rate_limits.created_at IS '최초등록일시';
COMMENT ON COLUMN rate_limits.created_by IS '최초등록자ID';
COMMENT ON COLUMN rate_limits.updated_at IS '최종수정일시';
COMMENT ON COLUMN rate_limits.updated_by IS '최종수정자ID';
COMMENT ON COLUMN rate_limits.user_id IS '제한 대상 사용자 ID';
COMMENT ON COLUMN rate_limits.api_key_id IS '제한 대상 API 키 ID';
COMMENT ON COLUMN rate_limits.ip_address IS '제한 대상 IP 주소';
COMMENT ON COLUMN rate_limits.limit_type IS '제한 유형 (requests/tokens/messages)';
COMMENT ON COLUMN rate_limits.time_window IS '제한 시간 창 (minute/hour/day)';
COMMENT ON COLUMN rate_limits.max_requests IS '시간 창당 최대 요청 수';
COMMENT ON COLUMN rate_limits.current_requests IS '현재 시간 창에서의 요청 수';
COMMENT ON COLUMN rate_limits.window_start IS '현재 시간 창 시작 시각';
COMMENT ON COLUMN rate_limits.window_close IS '현재 시간 창 종료 시각';


-- 시스템 감사 로그
DROP TABLE IF EXISTS audit_logs CASCADE;

CREATE TABLE audit_logs 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
    user_id 			UUID REFERENCES users(id) ON DELETE SET NULL,
    action 				VARCHAR(100) NOT NULL,
    resource_type 		VARCHAR(50),
    resource_id 		UUID,
    old_values 			JSONB,
    new_values 			JSONB,
    ip_address 			INET,
    user_agent 			TEXT,
    session_id 			UUID,
    result 				VARCHAR(20) CHECK (result IN ('success', 'failure', 'partial')),
    failure_reason 		TEXT
);

COMMENT ON TABLE audit_logs IS '시스템 감사를 위한 모든 중요 작업 로그';
COMMENT ON COLUMN audit_logs.id IS '감사 로그 고유 식별자';
COMMENT ON COLUMN audit_logs.created_at IS '최초등록일시';
COMMENT ON COLUMN audit_logs.created_by IS '최초등록자ID';
COMMENT ON COLUMN audit_logs.updated_at IS '최종수정일시';
COMMENT ON COLUMN audit_logs.updated_by IS '최종수정자ID';
COMMENT ON COLUMN audit_logs.user_id IS '작업 수행 사용자 ID';
COMMENT ON COLUMN audit_logs.action IS '수행된 작업 (create/update/delete/login 등)';
COMMENT ON COLUMN audit_logs.resource_type IS '작업 대상 리소스 유형';
COMMENT ON COLUMN audit_logs.resource_id IS '작업 대상 리소스 ID';
COMMENT ON COLUMN audit_logs.old_values IS '변경 전 값 (JSON)';
COMMENT ON COLUMN audit_logs.new_values IS '변경 후 값 (JSON)';
COMMENT ON COLUMN audit_logs.ip_address IS '작업 수행 IP 주소';
COMMENT ON COLUMN audit_logs.user_agent IS '작업 수행 브라우저 정보';
COMMENT ON COLUMN audit_logs.session_id IS '작업 수행 세션 ID';
COMMENT ON COLUMN audit_logs.result IS '작업 결과 (성공/실패/부분성공)';
COMMENT ON COLUMN audit_logs.failure_reason IS '작업 실패시 원인';


-- 컨텐츠 검열 및 필터링 결과
DROP TABLE IF EXISTS content_moderation_logs CASCADE;

CREATE TABLE content_moderation_logs 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
    content_type 		VARCHAR(20) CHECK (content_type IN ('message', 'file', 'image')),
    content_id 			UUID NOT NULL,
    user_id 			UUID REFERENCES users(id) ON DELETE SET NULL,
    moderation_provider VARCHAR(50),
    moderation_result 	JSONB NOT NULL,
    flagged_categories 	TEXT[],
    confidence_scores 	JSONB DEFAULT '{}',
    action_taken 		VARCHAR(50),
    reviewer_id 		UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE content_moderation_logs IS '컨텐츠 검열 및 자동 필터링 로그';
COMMENT ON COLUMN content_moderation_logs.id IS '검열 로그 고유 식별자';
COMMENT ON COLUMN content_moderation_logs.created_at IS '최초등록일시';
COMMENT ON COLUMN content_moderation_logs.created_by IS '최초등록자ID';
COMMENT ON COLUMN content_moderation_logs.updated_at IS '최종수정일시';
COMMENT ON COLUMN content_moderation_logs.updated_by IS '최종수정자ID';
COMMENT ON COLUMN content_moderation_logs.content_type IS '검열 대상 컨텐츠 유형';
COMMENT ON COLUMN content_moderation_logs.content_id IS '검열 대상 컨텐츠 ID';
COMMENT ON COLUMN content_moderation_logs.user_id IS '컨텐츠 작성자 사용자 ID';
COMMENT ON COLUMN content_moderation_logs.moderation_provider IS '검열 서비스 제공자 (OpenAI/Google/자체)';
COMMENT ON COLUMN content_moderation_logs.moderation_result IS '검열 결과 상세 데이터 (JSON)';
COMMENT ON COLUMN content_moderation_logs.flagged_categories IS '위반 카테고리 배열';
COMMENT ON COLUMN content_moderation_logs.confidence_scores IS '카테고리별 신뢰도 점수 (JSON)';
COMMENT ON COLUMN content_moderation_logs.action_taken IS '취해진 조치 (허용/차단/플래그/검토요청)';
COMMENT ON COLUMN content_moderation_logs.reviewer_id IS '수동 검토자 사용자 ID';
COMMENT ON COLUMN content_moderation_logs.reviewed_at IS '수동 검토 완료 일시';