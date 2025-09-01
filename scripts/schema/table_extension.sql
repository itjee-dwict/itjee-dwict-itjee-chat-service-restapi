-- ====================================
-- 🚀 고급 기능 도메인
-- ====================================

-- 대화 내보내기 요청 및 결과
DROP TABLE IF EXISTS conversation_exports CASCADE;

CREATE TABLE conversation_exports 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    export_format	 	VARCHAR(20) DEFAULT 'json' CHECK (export_format IN ('json', 'markdown', 'pdf', 'csv')),
    export_status 		VARCHAR(20) DEFAULT 'pending' CHECK (export_status IN ('pending', 'processing', 'completed', 'failed')),
    include_extra_data 	BOOLEAN DEFAULT TRUE,
    include_attachments BOOLEAN DEFAULT FALSE,
    file_path 			TEXT,
    file_size 			BIGINT,
    download_count 		INTEGER DEFAULT 0,
    expires_at 			TIMESTAMP WITH TIME ZONE,
    completed_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE conversation_exports IS '대화 내보내기 요청 및 생성된 파일 관리';
COMMENT ON COLUMN conversation_exports.id IS '내보내기 요청 고유 식별자';
COMMENT ON COLUMN conversation_exports.created_at IS '최초등록일시';
COMMENT ON COLUMN conversation_exports.created_by IS '최초등록자ID';
COMMENT ON COLUMN conversation_exports.updated_at IS '최종수정일시';
COMMENT ON COLUMN conversation_exports.updated_by IS '최종수정자ID';
COMMENT ON COLUMN conversation_exports.user_id IS '내보내기 요청 사용자 ID';
COMMENT ON COLUMN conversation_exports.conversation_id IS '내보내기 대상 대화 ID';
COMMENT ON COLUMN conversation_exports.export_format IS '내보내기 파일 형식';
COMMENT ON COLUMN conversation_exports.export_status IS '내보내기 진행 상태';
COMMENT ON COLUMN conversation_exports.include_extra_data IS '메타데이터 포함 여부';
COMMENT ON COLUMN conversation_exports.include_attachments IS '첨부파일 포함 여부';
COMMENT ON COLUMN conversation_exports.file_path IS '생성된 파일 경로';
COMMENT ON COLUMN conversation_exports.file_size IS '생성된 파일 크기 (바이트)';
COMMENT ON COLUMN conversation_exports.download_count IS '파일 다운로드 횟수';
COMMENT ON COLUMN conversation_exports.expires_at IS '파일 만료 일시';
COMMENT ON COLUMN conversation_exports.completed_at IS '내보내기 완료 일시';


-- 대화 공유 링크 및 권한
DROP TABLE IF EXISTS shared_conversations CASCADE;

CREATE TABLE shared_conversations 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    owner_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    share_token 		VARCHAR(255) UNIQUE NOT NULL,
    share_title 		VARCHAR(255),
    share_description 	TEXT,
    access_type 		VARCHAR(20) DEFAULT 'read' CHECK (access_type IN ('read', 'comment', 'fork')),
    password_protected 	BOOLEAN DEFAULT FALSE,
    password_hash 		VARCHAR(255),
    max_views 			INTEGER,
    current_views 		INTEGER DEFAULT 0,
    expires_at 			TIMESTAMP WITH TIME ZONE,
    is_public 			BOOLEAN DEFAULT FALSE,
    allowed_domains 	TEXT[],
    last_accessed_at 	TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE shared_conversations IS '대화 공유 링크 및 접근 권한 관리';
COMMENT ON COLUMN shared_conversations.id IS '공유 레코드 고유 식별자';
COMMENT ON COLUMN shared_conversations.created_at IS '최초등록일시';
COMMENT ON COLUMN shared_conversations.created_by IS '최초등록자ID';
COMMENT ON COLUMN shared_conversations.updated_at IS '최종수정일시';
COMMENT ON COLUMN shared_conversations.updated_by IS '최종수정자ID';
COMMENT ON COLUMN shared_conversations.conversation_id IS '공유 대상 대화 ID';
COMMENT ON COLUMN shared_conversations.owner_id IS '공유 생성자 사용자 ID';
COMMENT ON COLUMN shared_conversations.share_token IS '공유 링크 토큰 (URL에 사용)';
COMMENT ON COLUMN shared_conversations.share_title IS '공유 페이지 제목';
COMMENT ON COLUMN shared_conversations.share_description IS '공유 페이지 설명';
COMMENT ON COLUMN shared_conversations.access_type IS '접근 권한 (읽기/댓글/복사)';
COMMENT ON COLUMN shared_conversations.password_protected IS '비밀번호 보호 여부';
COMMENT ON COLUMN shared_conversations.password_hash IS '접근 비밀번호 해시값';
COMMENT ON COLUMN shared_conversations.max_views IS '최대 조회 가능 횟수';
COMMENT ON COLUMN shared_conversations.current_views IS '현재 조회 횟수';
COMMENT ON COLUMN shared_conversations.expires_at IS '공유 링크 만료 일시';
COMMENT ON COLUMN shared_conversations.is_public IS '검색엔진 노출 여부';
COMMENT ON COLUMN shared_conversations.allowed_domains IS '접근 허용 도메인 제한';
COMMENT ON COLUMN shared_conversations.last_accessed_at IS '마지막 접근 일시';


-- 사용자 북마크 및 즐겨찾기
DROP TABLE IF EXISTS conversation_bookmarks CASCADE;

CREATE TABLE conversation_bookmarks 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    message_id 			UUID REFERENCES messages(id) ON DELETE CASCADE,
    bookmark_type 		VARCHAR(20) DEFAULT 'conversation' CHECK (bookmark_type IN ('conversation', 'message', 'thread')),
    title 				VARCHAR(255),
    notes 				TEXT,
    tags 				TEXT[],
	
    UNIQUE(user_id, conversation_id, message_id)
);

COMMENT ON TABLE conversation_bookmarks IS '사용자 북마크 및 즐겨찾기 관리';
COMMENT ON COLUMN conversation_bookmarks.id IS '북마크 고유 식별자';
COMMENT ON COLUMN conversation_bookmarks.created_at IS '최초등록일시';
COMMENT ON COLUMN conversation_bookmarks.created_by IS '최초등록자ID';
COMMENT ON COLUMN conversation_bookmarks.updated_at IS '최종수정일시';
COMMENT ON COLUMN conversation_bookmarks.updated_by IS '최종수정자ID';
COMMENT ON COLUMN conversation_bookmarks.user_id IS '북마크 소유자 사용자 ID';
COMMENT ON COLUMN conversation_bookmarks.conversation_id IS '북마크된 대화 ID';
COMMENT ON COLUMN conversation_bookmarks.message_id IS '특정 메시지 북마크시 메시지 ID';
COMMENT ON COLUMN conversation_bookmarks.bookmark_type IS '북마크 유형 (전체대화/특정메시지/스레드)';
COMMENT ON COLUMN conversation_bookmarks.title IS '북마크 제목 (사용자 지정)';
COMMENT ON COLUMN conversation_bookmarks.notes IS '북마크 메모 및 설명';
COMMENT ON COLUMN conversation_bookmarks.tags IS '북마크 태그 배열';


-- AI 에이전트 워크플로우 정의
DROP TABLE IF EXISTS ai_agents CASCADE;

CREATE TABLE ai_agents 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    owner_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    agent_name 		    VARCHAR(100) NOT NULL,
    description 		TEXT,
    workflow_definition JSONB NOT NULL,
    trigger_conditions 	JSONB DEFAULT '{}',
    input_schema 		JSONB DEFAULT '{}',
    output_schema 		JSONB DEFAULT '{}',
    is_active 			BOOLEAN DEFAULT TRUE,
    version 			INTEGER DEFAULT 1,
    execution_count 	INTEGER DEFAULT 0
);

COMMENT ON TABLE ai_agents IS 'AI 에이전트 자동화 워크플로우 정의 및 관리';
COMMENT ON COLUMN ai_agents.id IS '워크플로우 고유 식별자';
COMMENT ON COLUMN ai_agents.created_at IS '최초등록일시';
COMMENT ON COLUMN ai_agents.created_by IS '최초등록자ID';
COMMENT ON COLUMN ai_agents.updated_at IS '최종수정일시';
COMMENT ON COLUMN ai_agents.updated_by IS '최종수정자ID';
COMMENT ON COLUMN ai_agents.owner_id IS '워크플로우 소유자 사용자 ID';
COMMENT ON COLUMN ai_agents.agent_name IS '워크플로우 이름';
COMMENT ON COLUMN ai_agents.description IS '워크플로우 설명 및 목적';
COMMENT ON COLUMN ai_agents.workflow_definition IS '워크플로우 단계 정의 (JSON)';
COMMENT ON COLUMN ai_agents.trigger_conditions IS '워크플로우 실행 조건 (JSON)';
COMMENT ON COLUMN ai_agents.input_schema IS '입력 데이터 스키마 정의 (JSON)';
COMMENT ON COLUMN ai_agents.output_schema IS '출력 데이터 스키마 정의 (JSON)';
COMMENT ON COLUMN ai_agents.is_active IS '워크플로우 활성 상태';
COMMENT ON COLUMN ai_agents.version IS '워크플로우 버전 번호';
COMMENT ON COLUMN ai_agents.execution_count IS '총 실행 횟수';


-- 외부 서비스 연동 웹훅
DROP TABLE IF EXISTS integration_webhooks CASCADE;

CREATE TABLE integration_webhooks 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    owner_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    webhook_name 		VARCHAR(100) NOT NULL,
    webhook_url 		TEXT NOT NULL,
    http_method 		VARCHAR(10) DEFAULT 'POST',
    headers 			JSONB DEFAULT '{}',
    authentication 		JSONB DEFAULT '{}',
    event_types 		TEXT[] NOT NULL,
    filter_conditions 	JSONB DEFAULT '{}',
    is_active 			BOOLEAN DEFAULT TRUE,
    retry_policy 		JSONB DEFAULT '{}',
    last_triggered_at 	TIMESTAMP WITH TIME ZONE,
    success_count 		INTEGER DEFAULT 0,
    failure_count 		INTEGER DEFAULT 0
);

COMMENT ON TABLE integration_webhooks IS '외부 서비스 연동을 위한 웹훅 설정 및 관리';
COMMENT ON COLUMN integration_webhooks.id IS '웹훅 고유 식별자';
COMMENT ON COLUMN integration_webhooks.created_at IS '최초등록일시';
COMMENT ON COLUMN integration_webhooks.created_by IS '최초등록자ID';
COMMENT ON COLUMN integration_webhooks.updated_at IS '최종수정일시';
COMMENT ON COLUMN integration_webhooks.updated_by IS '최종수정자ID';
COMMENT ON COLUMN integration_webhooks.owner_id IS '웹훅 소유자 사용자 ID';
COMMENT ON COLUMN integration_webhooks.webhook_name IS '웹훅 이름 (사용자 지정)';
COMMENT ON COLUMN integration_webhooks.webhook_url IS '웹훅 엔드포인트 URL';
COMMENT ON COLUMN integration_webhooks.http_method IS 'HTTP 메서드 (POST/PUT/PATCH)';
COMMENT ON COLUMN integration_webhooks.headers IS '전송할 HTTP 헤더 (JSON)';
COMMENT ON COLUMN integration_webhooks.authentication IS '인증 정보 (API키, Bearer토큰 등)';
COMMENT ON COLUMN integration_webhooks.event_types IS '구독할 이벤트 유형 배열';
COMMENT ON COLUMN integration_webhooks.filter_conditions IS '이벤트 필터링 조건 (JSON)';
COMMENT ON COLUMN integration_webhooks.is_active IS '웹훅 활성 상태';
COMMENT ON COLUMN integration_webhooks.retry_policy IS '실패시 재시도 정책 (JSON)';
COMMENT ON COLUMN integration_webhooks.last_triggered_at IS '마지막 실행 일시';
COMMENT ON COLUMN integration_webhooks.success_count IS '성공 실행 횟수';
COMMENT ON COLUMN integration_webhooks.failure_count IS '실패 실행 횟수';
