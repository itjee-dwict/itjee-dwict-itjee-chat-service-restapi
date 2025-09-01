-- ====================================
-- 📊 분석 & 모니터링 도메인
-- ====================================

-- 사용자별 사용량 통계
DROP TABLE IF EXISTS usage_metrics CASCADE;

CREATE TABLE usage_metrics 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    metric_date 		DATE NOT NULL,
    conversations 		INTEGER DEFAULT 0,
    messages	 		INTEGER DEFAULT 0,
    tokens_consumed 	INTEGER DEFAULT 0,
    files_uploaded 		INTEGER DEFAULT 0,
    api_calls		 	INTEGER DEFAULT 0,
    total_cost 			DECIMAL(10,4) DEFAULT 0,
    used_models 		TEXT[],
    session_duration 	INTEGER DEFAULT 0,
	
    UNIQUE(user_id, metric_date)
);

COMMENT ON TABLE usage_metrics IS '사용자별 일일 사용량 통계 및 비용 집계';
COMMENT ON COLUMN usage_metrics.id IS '사용량 메트릭 고유 식별자';
COMMENT ON COLUMN usage_metrics.created_at IS '최초등록일시';
COMMENT ON COLUMN usage_metrics.created_by IS '최초등록자ID';
COMMENT ON COLUMN usage_metrics.updated_at IS '최종수정일시';
COMMENT ON COLUMN usage_metrics.updated_by IS '최종수정자ID';
COMMENT ON COLUMN usage_metrics.user_id IS '대상 사용자 ID';
COMMENT ON COLUMN usage_metrics.metric_date IS '집계 기준 날짜';
COMMENT ON COLUMN usage_metrics.conversations IS '하루 생성된 대화 수';
COMMENT ON COLUMN usage_metrics.messages IS '하루 발송된 메시지 수';
COMMENT ON COLUMN usage_metrics.tokens_consumed IS '하루 소비된 총 토큰 수';
COMMENT ON COLUMN usage_metrics.files_uploaded IS '하루 업로드된 파일 수';
COMMENT ON COLUMN usage_metrics.api_calls IS '하루 API 호출 횟수';
COMMENT ON COLUMN usage_metrics.total_cost IS '하루 총 사용 비용 (USD)';
COMMENT ON COLUMN usage_metrics.used_models IS '사용한 고유 AI 모델 목록';
COMMENT ON COLUMN usage_metrics.session_duration IS '총 접속 시간 (분)';


-- 대화 품질 및 성능 지표
DROP TABLE IF EXISTS conversation_analytics CASCADE;

CREATE TABLE conversation_analytics 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    conversation_id 	UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    avg_response_time 	DECIMAL(10,2),
    total_messages 		INTEGER DEFAULT 0,
    user_score 			DECIMAL(3,2),
    conversation_length	INTEGER,
    topic_categories 	TEXT[],
    complexity_score 	DECIMAL(3,2),
    engagement_score 	DECIMAL(3,2)
);

COMMENT ON TABLE conversation_analytics IS '개별 대화의 품질 및 성능 분석 결과';
COMMENT ON COLUMN conversation_analytics.id IS '대화 분석 결과 고유 식별자';
COMMENT ON COLUMN conversation_analytics.created_at IS '최초등록일시';
COMMENT ON COLUMN conversation_analytics.created_by IS '최초등록자ID';
COMMENT ON COLUMN conversation_analytics.updated_at IS '최종수정일시';
COMMENT ON COLUMN conversation_analytics.updated_by IS '최종수정자ID';
COMMENT ON COLUMN conversation_analytics.conversation_id IS '분석 대상 대화 ID';
COMMENT ON COLUMN conversation_analytics.avg_response_time IS '평균 AI 응답 시간 (밀리초)';
COMMENT ON COLUMN conversation_analytics.total_messages IS '대화 내 총 메시지 수';
COMMENT ON COLUMN conversation_analytics.user_score IS '사용자 만족도 점수 (1.0-5.0)';
COMMENT ON COLUMN conversation_analytics.conversation_length IS '대화 진행 시간 (분)';
COMMENT ON COLUMN conversation_analytics.topic_categories IS '대화 주제 카테고리 배열';
COMMENT ON COLUMN conversation_analytics.complexity_score IS '대화 복잡도 점수 (1.0-5.0)';
COMMENT ON COLUMN conversation_analytics.engagement_score IS '사용자 참여도 점수 (1.0-5.0)';


-- AI 모델 성능 추적
DROP TABLE IF EXISTS model_performance_logs CASCADE;

CREATE TABLE model_performance_logs 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    model_id 			UUID NOT NULL REFERENCES ai_models(id),
    metric_hour 		TIMESTAMP WITH TIME ZONE NOT NULL,
    total_requests 		INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests 	INTEGER DEFAULT 0,
    avg_response_time 	DECIMAL(10,2),
    avg_tokens 			DECIMAL(10,2),
    total_cost 			DECIMAL(10,4) DEFAULT 0,
    error_rate 			DECIMAL(5,4) DEFAULT 0,
	
    UNIQUE(model_id, metric_hour)
);

COMMENT ON TABLE model_performance_logs IS 'AI 모델별 시간당 성능 및 사용량 로그';
COMMENT ON COLUMN model_performance_logs.id IS '성능 로그 고유 식별자';
COMMENT ON COLUMN model_performance_logs.created_at IS '최초등록일시';
COMMENT ON COLUMN model_performance_logs.created_by IS '최초등록자ID';
COMMENT ON COLUMN model_performance_logs.updated_at IS '최종수정일시';
COMMENT ON COLUMN model_performance_logs.updated_by IS '최종수정자ID';
COMMENT ON COLUMN model_performance_logs.model_id IS '모니터링 대상 AI 모델 ID';
COMMENT ON COLUMN model_performance_logs.metric_hour IS '집계 기준 시간 (시간별 집계)';
COMMENT ON COLUMN model_performance_logs.total_requests IS '총 요청 횟수';
COMMENT ON COLUMN model_performance_logs.successful_requests IS '성공한 요청 횟수';
COMMENT ON COLUMN model_performance_logs.failed_requests IS '실패한 요청 횟수';
COMMENT ON COLUMN model_performance_logs.avg_response_time IS '평균 응답 시간 (밀리초)';
COMMENT ON COLUMN model_performance_logs.avg_tokens IS '요청당 평균 토큰 수';
COMMENT ON COLUMN model_performance_logs.total_cost IS '시간당 총 비용 (USD)';
COMMENT ON COLUMN model_performance_logs.error_rate IS '오류율 (0.0-1.0)';


-- 사용자 행동 이벤트 로깅
DROP TABLE IF EXISTS user_interaction_events CASCADE;

CREATE TABLE user_interaction_events 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id 			UUID REFERENCES sessions(id) ON DELETE SET NULL,
    event_type 			VARCHAR(50) NOT NULL,
    event_category 		VARCHAR(50),
    event_data 			JSONB DEFAULT '{}',
    page_url 			TEXT,
    referrer_url 		TEXT,
    user_agent			TEXT,
    ip_address 			INET
);

COMMENT ON TABLE user_interaction_events IS '사용자 행동 분석을 위한 이벤트 로깅';
COMMENT ON COLUMN user_interaction_events.id IS '이벤트 고유 식별자';
COMMENT ON COLUMN user_interaction_events.created_at IS '최초등록일시';
COMMENT ON COLUMN user_interaction_events.created_by IS '최초등록자ID';
COMMENT ON COLUMN user_interaction_events.updated_at IS '최종수정일시';
COMMENT ON COLUMN user_interaction_events.updated_by IS '최종수정자ID';
COMMENT ON COLUMN user_interaction_events.user_id IS '이벤트 발생 사용자 ID';
COMMENT ON COLUMN user_interaction_events.session_id IS '세션 ID';
COMMENT ON COLUMN user_interaction_events.event_type IS '이벤트 유형 (click/scroll/message_send 등)';
COMMENT ON COLUMN user_interaction_events.event_category IS '이벤트 카테고리 (ui/api/system 등)';
COMMENT ON COLUMN user_interaction_events.event_data IS '이벤트 상세 데이터 (JSON)';
COMMENT ON COLUMN user_interaction_events.page_url IS '이벤트 발생 페이지 URL';
COMMENT ON COLUMN user_interaction_events.referrer_url IS '이전 페이지 URL';
COMMENT ON COLUMN user_interaction_events.user_agent IS '브라우저 User-Agent';
COMMENT ON COLUMN user_interaction_events.ip_address IS '접속 IP 주소';