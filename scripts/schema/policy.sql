-- ====================================
-- 권한 및 보안 설정
-- ====================================

-- 애플리케이션 사용자 롤 생성
CREATE ROLE app_user;
CREATE ROLE app_admin;
CREATE ROLE app_readonly;

-- 기본 권한 부여 (app_user)
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO app_user;

-- 관리자 권한 (app_admin)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO app_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO app_admin;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO app_admin;

-- 읽기 전용 권한 (app_readonly)
GRANT SELECT ON ALL TABLES IN SCHEMA public TO app_readonly;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO app_readonly;

-- 민감한 테이블에 대한 행 레벨 보안 (RLS) 활성화
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- 사용자는 자신의 데이터만 접근 가능하도록 정책 설정
CREATE POLICY user_own_data ON users FOR ALL TO app_user USING (id = current_setting('app.current_user_id')::UUID);
CREATE POLICY user_profile_own_data ON user_profiles FOR ALL TO app_user USING (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY conversation_own_data ON conversations FOR ALL TO app_user USING (user_id = current_setting('app.current_user_id')::UUID);
CREATE POLICY message_own_conversation ON messages FOR ALL TO app_user USING (
    conversation_id IN (
        SELECT id FROM conversations WHERE user_id = current_setting('app.current_user_id')::UUID
    )
);
CREATE POLICY file_upload_own_data ON files FOR ALL TO app_user USING (user_id = current_setting('app.current_user_id')::UUID);