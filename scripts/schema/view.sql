-- ====================================
-- 뷰 생성 (자주 사용되는 조회 패턴)
-- ====================================

-- 사용자 대시보드 뷰
CREATE VIEW v_user_dashboard_stats AS
SELECT 
    u.id as user_id,
    u.username,
    u.email,
    up.full_name,
    COUNT(DISTINCT c.id) as total_conversations,
    COUNT(DISTINCT m.id) as total_messages,
    COALESCE(SUM(m.token_count), 0) as total_tokens_used,
    MAX(c.message_at) as last_activity,
    us.status,
    sp.plan_name
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN conversations c ON u.id = c.user_id
LEFT JOIN messages m ON c.id = m.conversation_id
LEFT JOIN subscription_users us ON u.id = us.user_id AND us.status = 'active'
LEFT JOIN subscription_plans sp ON us.plan_id = sp.id
WHERE u.status = 'active'
GROUP BY u.id, u.username, u.email, up.full_name, us.status, sp.plan_name;

COMMENT ON VIEW v_user_dashboard_stats IS '사용자 대시보드에 표시할 기본 통계 정보';


-- 대화 상세 뷰 (메시지 포함)
CREATE VIEW v_conversation_details AS
SELECT 
    c.id as conversation_id,
    c.title,
    c.conversation_type,
    c.ai_model,
    c.message_count,
    c.total_used,
    c.created_at,
    c.message_at,
    u.username as user_name,
    up.full_name as full_name,
    COUNT(cb.id) as bookmark_count,
    c.is_pinned,
    c.is_archived,
    c.is_shared
FROM conversations c
JOIN users u ON c.user_id = u.id
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN conversation_bookmarks cb ON c.id = cb.conversation_id
GROUP BY c.id, c.title, c.conversation_type, c.ai_model, c.message_count, 
         c.total_used, c.created_at, c.message_at, 
         u.username, up.full_name, c.is_pinned, c.is_archived, c.is_shared;

COMMENT ON VIEW v_conversation_details IS '대화 상세 정보 및 관련 통계';


-- AI 모델 성능 요약 뷰
CREATE VIEW v_ai_model_performance_summary AS
SELECT 
    am.id as model_id,
    am.model_name as model_name,
    am.disp_name,
    am.provider,
    COUNT(ar.id) as total_requests,
    AVG(ar.response_time) as avg_response_time_ms,
    AVG(ar.total_tokens) as avg_tokens_per_request,
    SUM(ar.total_tokens * am.input_cost / 1000.0) as estimated_total_cost,
    COUNT(DISTINCT DATE(ar.created_at)) as active_days
FROM ai_models am
LEFT JOIN ai_responses ar ON am.id = ar.model_id
WHERE am.is_active = TRUE
  AND ar.created_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'
GROUP BY am.id, am.model_name, am.disp_name, am.provider, am.input_cost;

COMMENT ON VIEW v_ai_model_performance_summary IS '최근 30일간 AI 모델별 성능 요약';


-- ====================================
-- 뷰 생성 (편의 기능)
-- ====================================

-- 사용자 권한 요약 뷰
CREATE VIEW v_user_permissions_summary AS
SELECT 
    u.id as user_id,
    u.username,
    r.role_name as role_name,
    r.disp_name as disp_name,
    r.level as role_level,
    p.name as permission_name,
    p.resource,
    p.action,
    'role' as permission_source
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id  
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE ur.is_active = TRUE 
  AND (ur.expires_at IS NULL OR ur.expires_at > CURRENT_TIMESTAMP)
  AND r.is_active = TRUE 
  AND p.is_active = TRUE
UNION ALL
SELECT 
    u.id as user_id,
    u.username,
    NULL as role_name,
    NULL as disp_name,
    NULL as role_level,
    p.name as permission_name,
    p.resource,
    p.action,
    CONCAT('direct_', up.permission_type) as permission_source
FROM users u
JOIN user_permissions up ON u.id = up.user_id
JOIN permissions p ON up.permission_id = p.id
WHERE up.expires_at IS NULL OR up.expires_at > CURRENT_TIMESTAMP;

COMMENT ON VIEW v_user_permissions_summary IS '사용자별 모든 권한 요약 (역할 기반 + 직접 권한)';