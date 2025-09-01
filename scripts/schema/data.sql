-- ====================================
-- 초기 데이터 삽입
-- ====================================

-- 기본 AI 모델 데이터
INSERT INTO ai_models (created_id, model_name, disp_name, provider, model_type, max_tokens, max_context_length, is_streaming, is_function_calling, input_cost, output_cost) 
VALUES
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'gpt-4o', 'GPT-4o', 'openai', 'multimodal', 4000, 128000, true, true, 0.005, 0.015),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'gpt-4o-mini', 'GPT-4o Mini', 'openai', 'text', 4000, 128000, true, true, 0.00015, 0.0006),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'claude-3.5-sonnet', 'Claude 3.5 Sonnet', 'anthropic', 'text', 4000, 200000, true, true, 0.003, 0.015),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'gemini-1.5-pro', 'Gemini 1.5 Pro', 'google', 'multimodal', 8000, 2000000, true, true, 0.0035, 0.01);

-- 기본 구독 플랜
INSERT INTO subscription_plans (created_by, plan_name, disp_name, description, plan_type, price_monthly, token_limit_monthly, message_limit_daily, file_upload_limit, max_conversations, features, allowed_models) 
VALUES
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'free', 'Free Plan', '기본 무료 플랜', 'free', 0, 10000, 50, 10, 5, '{"basic_chat": true}', ARRAY['gpt-4o-mini']),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'pro', 'Pro Plan', '개인 사용자용 프로 플랜', 'paid', 20, 100000, 500, 100, 50, '{"priority_support": true, "advanced_features": true}', ARRAY['gpt-4o', 'gpt-4o-mini', 'claude-3.5-sonnet']),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'enterprise', 'Enterprise Plan', '기업용 플랜', 'enterprise', 100, 1000000, 2000, 1000, 200, '{"custom_models": true, "api_access": true, "sso": true}', ARRAY['gpt-4o', 'gpt-4o-mini', 'claude-3.5-sonnet', 'gemini-1.5-pro']);

-- 기본 시스템 설정
INSERT INTO system_configurations (created_by, config_key, config_value, config_type, description) 
VALUES
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'max_file_size_mb', '50', 'number', '최대 파일 업로드 크기 (MB)'),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'session_timeout_minutes', '1440', 'number', '세션 만료 시간 (분)'),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'rate_limit_per_hour', '1000', 'number', '시간당 기본 요청 제한'),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'default_ai_model', '"gpt-4o-mini"', 'string', '기본 AI 모델'),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'maintenance_mode', 'false', 'boolean', '점검 모드 활성화 여부');

-- 기본 프롬프트 템플릿
INSERT INTO prompt_templates (created_by, name, description, category, contents, is_system_template) 
VALUES
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'helpful_assistant', '도움이 되는 AI 어시스턴트', 'system', 'You are a helpful AI assistant. Please provide accurate, helpful, and informative responses to user questions.', true),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'code_reviewer', '코드 리뷰 전문 어시스턴트', 'system', 'You are a senior software engineer reviewing code. Focus on code quality, best practices, security, and performance improvements.', true),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'creative_writer', '창작 도우미', 'system', 'You are a creative writing assistant. Help users with storytelling, character development, and creative expression.', true);

-- 기본 알림 템플릿
INSERT INTO notification_templates (created_by, template_name, template_type, subject, content, channels) 
VALUES
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'welcome_email', 'email', 'Welcome to AI Chat!', 'Hello {{disp_name}}, welcome to our AI chat platform! Start your first conversation today.', ARRAY['email']),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'quota_warning', 'email', 'Usage Quota Warning', 'Hi {{disp_name}}, you have used {{usage_percentage}}% of your monthly quota.', ARRAY['email', 'in_app']),
('c4f54455-9ef4-4643-a5a8-9cabdfd3ac18', 'subscription_expires', 'email', 'Subscription Expiring Soon', 'Your subscription will expire on {{expiry_date}}. Please renew to continue using premium features.', ARRAY['email', 'in_app']);


-- 기본 역할 생성
INSERT INTO roles (name, display_name, description, level, is_system_role) VALUES
('super_admin', '슈퍼 관리자', '시스템 최고 관리자 권한', 100, true),
('admin', '관리자', '일반 관리자 권한', 80, true),
('moderator', '운영자', '컨텐츠 관리 및 사용자 지원', 60, true),
('premium_user', '프리미엄 사용자', '프리미엄 기능 이용 가능', 20, true),
('user', '일반 사용자', '기본 사용자 권한', 10, true),
('guest', '게스트', '제한적 접근 권한', 0, true);

-- 기본 권한 생성
INSERT INTO permissions (name, display_name, description, resource, action, category, is_system_permission) VALUES
-- 사용자 관리
('users.create', '사용자 생성', '새 사용자 계정 생성', 'users', 'create', 'api', true),
('users.read', '사용자 조회', '사용자 정보 조회', 'users', 'read', 'api', true),
('users.update', '사용자 수정', '사용자 정보 수정', 'users', 'update', 'api', true),
('users.delete', '사용자 삭제', '사용자 계정 삭제', 'users', 'delete', 'api', true),

-- 대화 관리
('conversations.create', '대화 생성', '새 대화 시작', 'conversations', 'create', 'api', true),
('conversations.read', '대화 조회', '대화 내용 조회', 'conversations', 'read', 'api', true),
('conversations.update', '대화 수정', '대화 설정 수정', 'conversations', 'update', 'api', true),
('conversations.delete', '대화 삭제', '대화 삭제', 'conversations', 'delete', 'api', true),
('conversations.share', '대화 공유', '대화 공유 링크 생성', 'conversations', 'share', 'api', true),

-- 파일 관리
('files.upload', '파일 업로드', '파일 업로드 권한', 'files', 'upload', 'api', true),
('files.read', '파일 조회', '파일 다운로드 및 조회', 'files', 'read', 'api', true),
('files.delete', '파일 삭제', '업로드된 파일 삭제', 'files', 'delete', 'api', true),

-- 관리자 기능
('admin.dashboard', '관리자 대시보드', '관리자 대시보드 접근', 'admin', 'read', 'ui', true),
('admin.users', '사용자 관리', '사용자 관리 페이지 접근', 'admin', 'manage', 'ui', true),
('admin.analytics', '분석 조회', '시스템 분석 데이터 조회', 'analytics', 'read', 'ui', true),
('admin.settings', '시스템 설정', '시스템 설정 관리', 'system', 'configure', 'ui', true);