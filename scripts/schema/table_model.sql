-- ====================================
-- 🤖 AI 모델 도메인
-- ====================================

-- 사용 가능한 AI 모델 정보 및 설정
DROP TABLE IF EXISTS ai_models CASCADE;

CREATE TABLE ai_models 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    name				VARCHAR(100) UNIQUE NOT NULL,
    provider 			VARCHAR(50) NOT NULL,
    version 			VARCHAR(50),
    model_type 			VARCHAR(20) CHECK (model_type IN ('text', 'multimodal', 'code', 'embedding')),
    max_tokens 			INTEGER NOT NULL,
    max_context_length 	INTEGER,
    is_streaming 		BOOLEAN DEFAULT FALSE,
    is_function_calling BOOLEAN DEFAULT FALSE,
    is_vision 			BOOLEAN DEFAULT FALSE,
    input_cost 			DECIMAL(10,6),
    output_cost 		DECIMAL(10,6),
    capabilities 		JSONB DEFAULT '{}',
    rate_limits 		JSONB DEFAULT '{}',
    is_active 			BOOLEAN DEFAULT TRUE    
);

COMMENT ON TABLE ai_models IS '사용 가능한 AI 모델 정보 및 성능 특성';
COMMENT ON COLUMN ai_models.id IS 'AI 모델 고유 식별자';
COMMENT ON COLUMN ai_models.created_at IS '최초등록일시';
COMMENT ON COLUMN ai_models.created_by IS '최초등록자ID';
COMMENT ON COLUMN ai_models.updated_at IS '최종수정일시';
COMMENT ON COLUMN ai_models.updated_by IS '최종수정자ID';
COMMENT ON COLUMN ai_models.model_name IS '모델 내부 식별명 (API에서 사용)';
COMMENT ON COLUMN ai_models.disp_name IS '사용자에게 표시되는 모델명';
COMMENT ON COLUMN ai_models.provider IS '모델 제공업체 (OpenAI, Anthropic, Google 등)';
COMMENT ON COLUMN ai_models.model_version IS '모델 버전 정보';
COMMENT ON COLUMN ai_models.model_type IS '모델 유형 (텍스트/멀티모달/코드/임베딩)';
COMMENT ON COLUMN ai_models.max_tokens IS '최대 출력 토큰 수';
COMMENT ON COLUMN ai_models.max_context_length IS '최대 컨텍스트 길이 (입력+출력)';
COMMENT ON COLUMN ai_models.is_streaming IS '스트리밍 응답 지원 여부';
COMMENT ON COLUMN ai_models.is_function_calling IS '함수 호출 기능 지원 여부';
COMMENT ON COLUMN ai_models.is_vision IS '이미지 분석 기능 지원 여부';
COMMENT ON COLUMN ai_models.input_cost IS '입력 토큰 1K당 비용 (USD)';
COMMENT ON COLUMN ai_models.output_cost IS '출력 토큰 1K당 비용 (USD)';
COMMENT ON COLUMN ai_models.capabilities IS '모델별 세부 기능 목록 (JSON)';
COMMENT ON COLUMN ai_models.rate_limits IS '모델별 사용량 제한 정보 (JSON)';
COMMENT ON COLUMN ai_models.is_active IS '모델 활성화 상태';


-- 모델별 파라미터 및 프롬프트 설정
DROP TABLE IF EXISTS model_configurations CASCADE;

CREATE TABLE model_configurations (
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    model_id 			UUID NOT NULL REFERENCES ai_models(id) ON DELETE CASCADE,
    user_id 			UUID REFERENCES users(id) ON DELETE CASCADE,
    configuration_name 	VARCHAR(100),
    temperature 		DECIMAL(3,2) DEFAULT 0.7,
    top_p 				DECIMAL(3,2) DEFAULT 1.0,
    frequency_penalty 	DECIMAL(3,2) DEFAULT 0.0,
    presence_penalty 	DECIMAL(3,2) DEFAULT 0.0,
    max_tokens 			INTEGER,
    stop_sequences 		TEXT[],
    custom_parameters 	JSONB DEFAULT '{}',
    is_default 			BOOLEAN DEFAULT FALSE
);

COMMENT ON TABLE model_configurations IS 'AI 모델별 세부 파라미터 설정 프리셋';
COMMENT ON COLUMN model_configurations.id IS '설정 고유 식별자';
COMMENT ON COLUMN model_configurations.created_at IS '최초등록일시';
COMMENT ON COLUMN model_configurations.created_by IS '최초등록자ID';
COMMENT ON COLUMN model_configurations.updated_at IS '최종수정일시';
COMMENT ON COLUMN model_configurations.updated_by IS '최종수정자ID';
COMMENT ON COLUMN model_configurations.model_id IS '대상 AI 모델 ID';
COMMENT ON COLUMN model_configurations.user_id IS '설정 소유자 (NULL이면 전역 설정)';
COMMENT ON COLUMN model_configurations.configuration_name IS '설정 프리셋 이름';
COMMENT ON COLUMN model_configurations.temperature IS '응답 창의성/무작위성 (0.0-1.0)';
COMMENT ON COLUMN model_configurations.top_p IS '누적 확률 샘플링 임계값 (0.0-1.0)';
COMMENT ON COLUMN model_configurations.frequency_penalty IS '빈도 기반 반복 억제 (-2.0~2.0)';
COMMENT ON COLUMN model_configurations.presence_penalty IS '존재 기반 반복 억제 (-2.0~2.0)';
COMMENT ON COLUMN model_configurations.max_tokens IS '이 설정에서의 최대 토큰 수';
COMMENT ON COLUMN model_configurations.stop_sequences IS '응답 중단 키워드 배열';
COMMENT ON COLUMN model_configurations.custom_parameters IS '모델별 추가 파라미터 (JSON)';
COMMENT ON COLUMN model_configurations.is_default IS '기본 설정 여부';


-- AI 응답 결과 및 메타데이터 저장
DROP TABLE IF EXISTS ai_responses CASCADE;

CREATE TABLE ai_responses 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    message_id 			UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    model_id 			UUID NOT NULL REFERENCES ai_models(id),
    prompt_tokens 		INTEGER NOT NULL,
    completion_tokens 	INTEGER NOT NULL,
    total_tokens 		INTEGER NOT NULL,
    response_time 		INTEGER NOT NULL,
    finish_reason 		VARCHAR(50),
    model_config 		JSONB,
    raw_response 		JSONB,
    error_code 			VARCHAR(50),
    error_message 		TEXT
);

COMMENT ON TABLE ai_responses IS 'AI 모델 호출 결과 및 성능 메트릭';
COMMENT ON COLUMN ai_responses.id IS 'AI 응답 레코드 고유 식별자';
COMMENT ON COLUMN ai_responses.created_at IS '최초등록일시';
COMMENT ON COLUMN ai_responses.created_by IS '최초등록자ID';
COMMENT ON COLUMN ai_responses.updated_at IS '최종수정일시';
COMMENT ON COLUMN ai_responses.updated_by IS '최종수정자ID';
COMMENT ON COLUMN ai_responses.message_id IS '관련 메시지 ID';
COMMENT ON COLUMN ai_responses.model_id IS '사용된 AI 모델 ID';
COMMENT ON COLUMN ai_responses.prompt_tokens IS '입력 프롬프트 토큰 수';
COMMENT ON COLUMN ai_responses.completion_tokens IS '생성된 응답 토큰 수';
COMMENT ON COLUMN ai_responses.total_tokens IS '총 사용 토큰 수 (입력+출력)';
COMMENT ON COLUMN ai_responses.response_time IS '응답 생성 소요 시간 (밀리초)';
COMMENT ON COLUMN ai_responses.finish_reason IS '응답 완료 사유 (완료/길이제한/중단 등)';
COMMENT ON COLUMN ai_responses.model_config IS '사용된 모델 설정값 스냅샷';
COMMENT ON COLUMN ai_responses.raw_response IS '원본 API 응답 데이터 (JSON)';
COMMENT ON COLUMN ai_responses.error_code IS '오류 발생시 에러 코드';
COMMENT ON COLUMN ai_responses.error_message IS '오류 발생시 에러 메시지';


-- 시스템 프롬프트 및 템플릿 관리
DROP TABLE IF EXISTS prompt_templates CASCADE;

CREATE TABLE prompt_templates 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    name 				VARCHAR(100) UNIQUE NOT NULL,
    description 		TEXT,
    category 			VARCHAR(50),
    contents 			TEXT NOT NULL,
    variables 			JSONB DEFAULT '[]',
    default_values 		JSONB DEFAULT '{}',
    is_system_template 	BOOLEAN DEFAULT FALSE,
    usage_count 		INTEGER DEFAULT 0,
    version 			INTEGER DEFAULT 1,
    is_active 			BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE prompt_templates IS '재사용 가능한 프롬프트 템플릿 라이브러리';
COMMENT ON COLUMN prompt_templates.id IS '프롬프트 템플릿 고유 식별자';
COMMENT ON COLUMN prompt_templates.created_at IS '최초등록일시';
COMMENT ON COLUMN prompt_templates.created_by IS '최초등록자ID';
COMMENT ON COLUMN prompt_templates.updated_at IS '최종수정일시';
COMMENT ON COLUMN prompt_templates.updated_by IS '최종수정자ID';
COMMENT ON COLUMN prompt_templates.name IS '템플릿 고유 이름';
COMMENT ON COLUMN prompt_templates.description IS '템플릿 설명 및 사용 목적';
COMMENT ON COLUMN prompt_templates.category IS '템플릿 카테고리 (시스템/사용자/전문분야)';
COMMENT ON COLUMN prompt_templates.contents IS '프롬프트 템플릿 본문 (변수 포함)';
COMMENT ON COLUMN prompt_templates.variables IS '템플릿 변수 정의 배열 (JSON)';
COMMENT ON COLUMN prompt_templates.default_values IS '변수 기본값 매핑 (JSON)';
COMMENT ON COLUMN prompt_templates.is_system_template IS '시스템 기본 템플릿 여부';
COMMENT ON COLUMN prompt_templates.usage_count IS '템플릿 사용 횟수';
COMMENT ON COLUMN prompt_templates.version IS '템플릿 버전 번호';
COMMENT ON COLUMN prompt_templates.is_active IS '템플릿 활성 상태';