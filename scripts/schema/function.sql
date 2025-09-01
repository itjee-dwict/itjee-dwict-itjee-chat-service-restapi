

-- 할당량 검증 함수
DROP FUNCTION IF EXISTS check_usage_quota(UUID, VARCHAR, INTEGER);

CREATE OR REPLACE FUNCTION check_usage_quota(p_user_id UUID, p_quota_type VARCHAR, p_amount INTEGER DEFAULT 1)
RETURNS BOOLEAN AS $$
DECLARE
    v_quota usage_quotas%ROWTYPE;
    v_available INTEGER;
BEGIN
    -- 현재 할당량 조회
    SELECT * INTO v_quota 
    FROM usage_quotas 
    WHERE user_id = p_user_id 
      AND quota_type = p_quota_type 
      AND quota_reset_at > CURRENT_TIMESTAMP;
    
    IF NOT FOUND THEN
        -- 할당량 레코드가 없으면 무제한으로 간주
        RETURN TRUE;
    END IF;
    
    v_available := v_quota.quota_limit - v_quota.quota_used;
    
    -- 사용 가능한 할당량 확인
    IF v_available >= p_amount THEN
        -- 할당량 사용량 업데이트
        UPDATE usage_quotas 
        SET quota_used = quota_used + p_amount,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_quota.id;
        
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION check_usage_quota(UUID, VARCHAR, INTEGER) IS '사용자의 할당량을 확인하고 차감하는 함수';

-- 할당량 리셋 함수
DROP FUNCTION IF EXISTS reset_expired_quotas();

CREATE OR REPLACE FUNCTION reset_expired_quotas()
RETURNS INTEGER AS $$
DECLARE
    v_reset_count INTEGER := 0;
    v_quota RECORD;
BEGIN
    -- 만료된 할당량 찾기 및 리셋
    FOR v_quota IN 
        SELECT * FROM usage_quotas 
        WHERE quota_reset_at <= CURRENT_TIMESTAMP
    LOOP
        -- 다음 리셋 시간 계산
        UPDATE usage_quotas 
        SET quota_used = 0,
            quota_reset_at = CASE 
                WHEN quota_period = 'daily' THEN CURRENT_TIMESTAMP + INTERVAL '1 day'
                WHEN quota_period = 'monthly' THEN CURRENT_TIMESTAMP + INTERVAL '1 month'
                WHEN quota_period = 'yearly' THEN CURRENT_TIMESTAMP + INTERVAL '1 year'
                ELSE quota_reset_at + INTERVAL '1 day'
            END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_quota.id;
        
        v_reset_count := v_reset_count + 1;
    END LOOP;
    
    RETURN v_reset_count;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION reset_expired_quotas() IS '만료된 할당량을 자동으로 리셋하는 함수 (크론잡에서 주기적 호출)';


-- 파일 정리 함수
DROP FUNCTION IF EXISTS cleanup_expired_files();

CREATE OR REPLACE FUNCTION cleanup_expired_files()
RETURNS INTEGER AS $$
DECLARE
    v_cleanup_count INTEGER := 0;
    v_file RECORD;
BEGIN
    -- 만료된 임시 파일 삭제
    FOR v_file IN 
        SELECT * FROM files 
        WHERE is_temporary = TRUE 
          AND expires_at <= CURRENT_TIMESTAMP
          AND upload_status = 'completed'
    LOOP
        -- 파일 상태를 삭제로 변경
        UPDATE files 
        SET upload_status = 'deleted',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_file.id;
        
        v_cleanup_count := v_cleanup_count + 1;
    END LOOP;
    
    RETURN v_cleanup_count;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION cleanup_expired_files() IS '만료된 임시 파일을 정리하는 함수';


-- ====================================
-- 권한 검사 함수
-- ====================================

-- 사용자 권한 확인 함수
DROP FUNCTION IF EXISTS check_user_permission(UUID, VARCHAR, VARCHAR);

CREATE OR REPLACE FUNCTION check_user_permission(
    p_user_id UUID,
    p_resource VARCHAR,
    p_action VARCHAR
) RETURNS BOOLEAN AS $$
DECLARE
    v_has_permission BOOLEAN := FALSE;
BEGIN
    -- 1. 직접 권한 확인 (deny가 우선)
    SELECT CASE 
        WHEN EXISTS (
            SELECT 1 FROM user_permissions up 
            JOIN permissions p ON up.permission_id = p.id
            WHERE up.user_id = p_user_id 
              AND p.resource = p_resource 
              AND p.action = p_action
              AND up.permission_type = 'deny'
              AND (up.expires_at IS NULL OR up.expires_at > CURRENT_TIMESTAMP)
        ) THEN FALSE
        WHEN EXISTS (
            SELECT 1 FROM user_permissions up 
            JOIN permissions p ON up.permission_id = p.id
            WHERE up.user_id = p_user_id 
              AND p.resource = p_resource 
              AND p.action = p_action
              AND up.permission_type = 'grant'
              AND (up.expires_at IS NULL OR up.expires_at > CURRENT_TIMESTAMP)
        ) THEN TRUE
        ELSE NULL
    END INTO v_has_permission;
    
    -- 직접 권한이 있으면 그것을 우선 적용
    IF v_has_permission IS NOT NULL THEN
        RETURN v_has_permission;
    END IF;
    
    -- 2. 역할 기반 권한 확인
    SELECT EXISTS (
        SELECT 1 
        FROM user_roles ur
        JOIN role_permissions rp ON ur.role_id = rp.role_id
        JOIN permissions p ON rp.permission_id = p.id
        WHERE ur.user_id = p_user_id
          AND ur.is_active = TRUE
          AND (ur.expires_at IS NULL OR ur.expires_at > CURRENT_TIMESTAMP)
          AND p.resource = p_resource
          AND p.action = p_action
          AND p.is_active = TRUE
    ) INTO v_has_permission;
    
    RETURN v_has_permission;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION check_user_permission(UUID, VARCHAR, VARCHAR) IS '사용자의 특정 리소스 액션 권한 확인';


-- 사용자 역할 목록 조회 함수
DROP FUNCTION IF EXISTS get_user_roles(UUID);

CREATE OR REPLACE FUNCTION get_user_roles(p_user_id UUID)
RETURNS TABLE(role_name VARCHAR, role_display_name VARCHAR, expires_at TIMESTAMP WITH TIME ZONE) AS $$
BEGIN
    RETURN QUERY
    SELECT r.name, r.display_name, ur.expires_at
    FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = p_user_id
      AND ur.is_active = TRUE
      AND (ur.expires_at IS NULL OR ur.expires_at > CURRENT_TIMESTAMP)
      AND r.is_active = TRUE
    ORDER BY r.level DESC;
END;
$$ LANGUAGE plpgsql;