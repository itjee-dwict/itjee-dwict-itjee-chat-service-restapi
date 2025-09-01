-- ====================================
-- 💬 대화 도메인
-- ====================================

-- 채팅방/대화 세션 메타데이터
DROP TABLE IF EXISTS conversations CASCADE;

CREATE TABLE conversations 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),    
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title 				VARCHAR(255),
    description 		TEXT,
    conversation_type 	VARCHAR(20) DEFAULT 'chat' CHECK (conversation_type IN ('chat', 'assistant', 'document_qa', 'code_review')),
    ai_model 			VARCHAR(50) NOT NULL,
    system_prompt 		TEXT,
    settings 			JSONB DEFAULT '{}',
    is_pinned 			BOOLEAN DEFAULT FALSE,
    is_archived 		BOOLEAN DEFAULT FALSE,
    is_shared 			BOOLEAN DEFAULT FALSE,
    message_count 		INTEGER DEFAULT 0,
    total_used 			INTEGER DEFAULT 0,
    message_at 			TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE conversations IS '대화방/채팅 세션의 메타데이터 및 설정 정보';
COMMENT ON COLUMN conversations.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN conversations.created_at IS '최초 등록일시';
COMMENT ON COLUMN conversations.created_by IS '최초 등록자ID';
COMMENT ON COLUMN conversations.updated_at IS '최종 수정일시';
COMMENT ON COLUMN conversations.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN conversations.user_id IS '대화 소유자 사용자 ID';
COMMENT ON COLUMN conversations.title IS '대화방 제목 (사용자 지정 또는 자동 생성)';
COMMENT ON COLUMN conversations.description IS '대화방 설명 또는 요약';
COMMENT ON COLUMN conversations.conversation_type IS '대화 유형 (일반채팅/어시스턴트/문서QA/코드리뷰)';
COMMENT ON COLUMN conversations.ai_model IS '사용 중인 AI 모델명';
COMMENT ON COLUMN conversations.system_prompt IS '시스템 프롬프트 (AI 역할 정의)';
COMMENT ON COLUMN conversations.settings IS '대화별 AI 설정 (온도, 토큰 등)';
COMMENT ON COLUMN conversations.is_pinned IS '상단 고정 여부';
COMMENT ON COLUMN conversations.is_archived IS '아카이브 상태 여부';
COMMENT ON COLUMN conversations.is_shared IS '공유 가능 상태 여부';
COMMENT ON COLUMN conversations.message_count IS '총 메시지 개수 (캐시)';
COMMENT ON COLUMN conversations.total_used IS '누적 사용 토큰 수 (캐시)';
COMMENT ON COLUMN conversations.message_at IS '마지막 메시지 발송 일시';


-- 실제 메시지 내용 및 메타데이터
DROP TABLE IF EXISTS messages CASCADE;

CREATE TABLE messages 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),    
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id 			UUID REFERENCES users(id) ON DELETE SET NULL,
    parent_message_id 	UUID REFERENCES messages(id) ON DELETE SET NULL,
    message_type 		VARCHAR(20) NOT NULL CHECK (message_type IN ('user', 'assistant', 'system', 'function_call', 'function_response')),
    content 			TEXT NOT NULL,
    content_type 		VARCHAR(20) DEFAULT 'text' CHECK (content_type IN ('text', 'markdown', 'html', 'code')),
    extra_data 			JSONB DEFAULT '{}',
    token_count 		INTEGER DEFAULT 0,
    model_used 			VARCHAR(50),
    processing_time 	INTEGER,
    confidence_score 	DECIMAL(3,2),
    is_edited 			BOOLEAN DEFAULT FALSE,
    edit_history 		JSONB DEFAULT '[]'
);

COMMENT ON TABLE messages IS '대화 내 개별 메시지 데이터 및 메타정보';
COMMENT ON COLUMN messages.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN messages.created_at IS '최초 등록일시';
COMMENT ON COLUMN messages.created_by IS '최초 등록자ID';
COMMENT ON COLUMN messages.updated_at IS '최종 수정일시';
COMMENT ON COLUMN messages.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN messages.conversation_id IS '메시지가 속한 대화 ID';
COMMENT ON COLUMN messages.user_id IS '메시지 작성자 ID (AI 메시지는 NULL)';
COMMENT ON COLUMN messages.parent_message_id IS '답글 대상 메시지 ID (스레드 구조)';
COMMENT ON COLUMN messages.message_type IS '메시지 유형 (사용자/AI/시스템/함수호출/함수응답)';
COMMENT ON COLUMN messages.content IS '메시지 본문 내용';
COMMENT ON COLUMN messages.content_type IS '내용 형식 (텍스트/마크다운/HTML/코드)';
COMMENT ON COLUMN messages.extra_data IS '추가 메타데이터 (함수 호출 정보 등)';
COMMENT ON COLUMN messages.token_count IS '메시지의 토큰 수';
COMMENT ON COLUMN messages.model_used IS '응답 생성에 사용된 AI 모델명';
COMMENT ON COLUMN messages.processing_time IS 'AI 응답 생성 소요 시간 (밀리초)';
COMMENT ON COLUMN messages.confidence_score IS 'AI 응답 신뢰도 점수 (0.0-1.0)';
COMMENT ON COLUMN messages.is_edited IS '메시지 편집 여부';
COMMENT ON COLUMN messages.edit_history IS '편집 이력 (이전 버전들)';


-- 메시지 스레드 및 부모-자식 관계
DROP TABLE IF EXISTS message_threads CASCADE;

CREATE TABLE message_threads 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    root_message_id 	UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    thread_title 		VARCHAR(255),
    thread_depth 		INTEGER DEFAULT 0
);

COMMENT ON TABLE message_threads IS '메시지 스레드 구조 및 계층 관계 관리';
COMMENT ON COLUMN message_threads.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN message_threads.created_at IS '최초 등록일시';
COMMENT ON COLUMN message_threads.created_by IS '최초 등록자ID';
COMMENT ON COLUMN message_threads.updated_at IS '최종 수정일시';
COMMENT ON COLUMN message_threads.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN message_threads.conversation_id IS '스레드가 속한 대화 ID';
COMMENT ON COLUMN message_threads.root_message_id IS '스레드 시작 메시지 ID';
COMMENT ON COLUMN message_threads.thread_title IS '스레드 제목 (선택사항)';
COMMENT ON COLUMN message_threads.thread_depth IS '스레드 깊이 (중첩 레벨)';


-- 다중 사용자 대화 참여자 관리
DROP TABLE IF EXISTS conversation_participants CASCADE;

CREATE TABLE conversation_participants 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
    updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role 				VARCHAR(20) DEFAULT 'participant' CHECK (role IN ('owner', 'admin', 'participant', 'viewer')),
    permissions 		JSONB DEFAULT '{}',
    joined_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    closed_at 			TIMESTAMP WITH TIME ZONE,
    UNIQUE(conversation_id, user_id)
);

COMMENT ON TABLE conversation_participants IS '그룹 대화 참여자 및 권한 관리';
COMMENT ON COLUMN conversation_participants.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN conversation_participants.created_at IS '최초 등록일시';
COMMENT ON COLUMN conversation_participants.created_by IS '최초 등록자ID';
COMMENT ON COLUMN conversation_participants.updated_at IS '최종 수정일시';
COMMENT ON COLUMN conversation_participants.updated_by IS '최종 수정자ID';
COMMENT ON COLUMN conversation_participants.conversation_id IS '대화 ID';
COMMENT ON COLUMN conversation_participants.user_id IS '참여자 사용자 ID';
COMMENT ON COLUMN conversation_participants.role IS '참여자 역할 (소유자/관리자/참여자/뷰어)';
COMMENT ON COLUMN conversation_participants.permissions IS '세부 권한 설정 (메시지 작성, 파일 업로드 등)';
COMMENT ON COLUMN conversation_participants.joined_at IS '대화 참여 일시';
COMMENT ON COLUMN conversation_participants.closed_at IS '대화 퇴장 일시';


-- 재사용 가능한 대화 템플릿
DROP TABLE IF EXISTS conversation_templates CASCADE;

CREATE TABLE conversation_templates 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_id 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_id 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    name 				VARCHAR(100) NOT NULL,
    description 		TEXT,
    category 			VARCHAR(50),
    system_prompt 		TEXT,
    initial_messages 	JSONB DEFAULT '[]',
    default_settings 	JSONB DEFAULT '{}',
    is_public 			BOOLEAN DEFAULT FALSE,
    usage_count 		INTEGER DEFAULT 0,
    tags 				TEXT[]
);

COMMENT ON TABLE conversation_templates IS '재사용 가능한 대화 템플릿 및 프리셋';
COMMENT ON COLUMN conversation_templates.id IS '템플릿 고유 식별자';
COMMENT ON COLUMN conversation_templates.created_at IS '최초 작성일시';
COMMENT ON COLUMN conversation_templates.created_id IS '최초 작성자ID';
COMMENT ON COLUMN conversation_templates.updated_at IS '최종 수정일시';
COMMENT ON COLUMN conversation_templates.updated_id IS '최종 수정자ID';
COMMENT ON COLUMN conversation_templates.name IS '템플릿 이름';
COMMENT ON COLUMN conversation_templates.description IS '템플릿 설명 및 사용법';
COMMENT ON COLUMN conversation_templates.category IS '템플릿 카테고리 (업무/학습/창작 등)';
COMMENT ON COLUMN conversation_templates.system_prompt IS '템플릿의 시스템 프롬프트';
COMMENT ON COLUMN conversation_templates.initial_messages IS '초기 메시지 배열 (JSON)';
COMMENT ON COLUMN conversation_templates.default_settings IS '기본 AI 설정값 (JSON)';
COMMENT ON COLUMN conversation_templates.is_public IS '공개 템플릿 여부';
COMMENT ON COLUMN conversation_templates.usage_count IS '템플릿 사용 횟수';
COMMENT ON COLUMN conversation_templates.tags IS '검색용 태그 배열';