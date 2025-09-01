-- 사용자 도메인 인덱스

--users
CREATE INDEX ix_users__email 					ON users(email);
CREATE INDEX ix_users__username					ON users(username);
CREATE INDEX ix_users__status 					ON users(status);
CREATE INDEX ix_users__created_at 				ON users(created_at);

--user_profiles
CREATE INDEX ix_user_profiles__user_id	ON user_profiles(user_id);

--user_preferences
CREATE INDEX ix_user_preferences__user_id	ON user_preferences(user_id);

--sessions
CREATE INDEX ix_sessions__user_id 				ON sessions(user_id);
CREATE INDEX ix_sessions__token 				ON sessions(token);
CREATE INDEX ix_sessions__expires_at 			ON sessions(expires_at);

--roles
CREATE INDEX ix_roles__name    					ON roles(name);
CREATE INDEX ix_roles__level       		 		ON roles(level);
CREATE INDEX ix_roles__active       			ON roles(is_active);

--permissions
CREATE INDEX ix_permissions__resource_action    ON permissions(resource, action);
CREATE INDEX ix_permissions__category           ON permissions(category);
CREATE INDEX ix_permissions__is_active          ON permissions(is_active);

--user_roles
CREATE INDEX ix_user_roles__user_id     		ON user_roles(user_id);
CREATE INDEX ix_user_roles__role_id     		ON user_roles(role_id);
CREATE INDEX ix_user_roles__is_active   		ON user_roles(is_active);
CREATE INDEX ix_user_roles__expires_at  		ON user_roles(expires_at);

--role_permissions
CREATE INDEX ix_role_permissions__role_id       ON role_permissions(role_id);
CREATE INDEX ix_role_permissions__permission_id ON role_permissions(permission_id);

--user_permissions
CREATE INDEX ix_user_permissions__user_id       ON user_permissions(user_id);
CREATE INDEX ix_user_permissions__expires_at    ON user_permissions(expires_at);

-- 대화 도메인 인덱스
CREATE INDEX ix_conversations__user_id 			ON conversations(user_id);
CREATE INDEX ix_conversations__created_at 		ON conversations(created_at);
CREATE INDEX ix_conversations__message_at 		ON conversations(message_at);
CREATE INDEX ix_conversations__type 			ON conversations(conversation_type);

CREATE INDEX ix_messages__conversation_id 		ON messages(conversation_id);
CREATE INDEX ix_messages__user_id 				ON messages(user_id);
CREATE INDEX ix_messages__created_at 			ON messages(created_at);
CREATE INDEX ix_messages__parent_id 			ON messages(parent_message_id);
CREATE INDEX ix_messages__type 					ON messages(message_type);


-- AI 모델 도메인 인덱스
CREATE INDEX ix_ai_responses__message_id 		ON ai_responses(message_id);
CREATE INDEX ix_ai_responses__model_id 			ON ai_responses(model_id);
CREATE INDEX ix_ai_responses__created_at 		ON ai_responses(created_at);

-- 파일 도메인 인덱스
CREATE INDEX ix_files__user_id 					ON files(user_id);
CREATE INDEX ix_files__message_id 				ON files(message_id);
CREATE INDEX ix_files__created_at 				ON files(created_at);
CREATE INDEX ix_files__status 					ON files(status);

CREATE INDEX ix_media_processing_jobs__file_id 	ON media_processing_jobs(file_id);
CREATE INDEX ix_media_processing_jobs__status 	ON media_processing_jobs(status);
CREATE INDEX ix_media_processing_jobs__type 	ON media_processing_jobs(job_type);


-- 벡터 검색 인덱스 (pgvector 확장 필요) -> 생성안됨
CREATE INDEX ix_document_embeddings_vector 		ON document_embeddings 
USING ivfflat (embedding_vector vector_cosine_ops) WITH (lists = 100);
CREATE INDEX ix_document_embeddings_file_id 	ON document_embeddings(file_upload_id);


-- 분석 도메인 인덱스
CREATE INDEX ix_usage_metrics__user_date 		ON usage_metrics(user_id, metric_date);
CREATE INDEX ix_usage_metrics__metric_date		ON usage_metrics(metric_date);

CREATE INDEX ix_user_events__user_id 			ON user_interaction_events(user_id);
CREATE INDEX ix_user_events__created_at 		ON user_interaction_events(created_at);
CREATE INDEX ix_user_events__type 				ON user_interaction_events(event_type);
CREATE INDEX ix_user_events__session_id 		ON user_interaction_events(session_id);

CREATE INDEX ix_conversation_analytics__conversation_id ON conversation_analytics(conversation_id);
CREATE INDEX ix_conversation_analytics__created_at 		ON conversation_analytics(created_at);

CREATE INDEX ix_model_performance__model_hour 		ON model_performance_logs(model_id, metric_hour);
CREATE INDEX ix_model_performance__created_at 		ON model_performance_logs(created_at);


-- 구독 도메인 인덱스
CREATE INDEX ix_subscription_users__user_id 		ON subscription_users(user_id);
CREATE INDEX ix_subscription_users__status 			ON subscription_users(status);
CREATE INDEX ix_subscription_users__period_close 	ON subscription_users(current_period_close);

CREATE INDEX ix_usage_quotas__user_type 			ON usage_quotas(user_id, quota_type);
CREATE INDEX ix_usage_quotas__reset_at 				ON usage_quotas(quota_reset_at);

CREATE INDEX ix_billing_transactions__user_id 		ON billing_transactions(user_id);
CREATE INDEX ix_billing_transactions__status 		ON billing_transactions(status);
CREATE INDEX ix_billing_transactions__created_at 	ON billing_transactions(created_at);


-- 보안 도메인 인덱스
CREATE INDEX ix_api_keys__owner_id 				ON api_keys(owner_id);
CREATE INDEX ix_api_keys__prefix 				ON api_keys(key_prefix);
CREATE INDEX ix_api_keys__active 				ON api_keys(is_active);

CREATE INDEX ix_rate_limits__user_id 			ON rate_limits(user_id);
CREATE INDEX ix_rate_limits__api_key_id 		ON rate_limits(api_key_id);
CREATE INDEX ix_rate_limits__ip 				ON rate_limits(ip_address);
CREATE INDEX ix_rate_limits__window_close 		ON rate_limits(window_close);

CREATE INDEX ix_audit_logs__user_id 			ON audit_logs(user_id);
CREATE INDEX ix_audit_logs__created_at 			ON audit_logs(created_at);
CREATE INDEX ix_audit_logs__action 				ON audit_logs(action);
CREATE INDEX ix_audit_logs__resource 			ON audit_logs(resource_type, resource_id);

CREATE INDEX ix_content_moderation__content_id 	ON content_moderation_logs(content_id);
CREATE INDEX ix_content_moderation__user_id 	ON content_moderation_logs(user_id);
CREATE INDEX ix_content_moderation__created_at 	ON content_moderation_logs(created_at);


-- 시스템 운영 인덱스
CREATE INDEX ix_feature_flags__flag_name 		ON feature_flags(flag_name);
CREATE INDEX ix_feature_flags__environment 		ON feature_flags(environment);

CREATE INDEX ix_system_configs__key 			ON system_configurations(config_key);
CREATE INDEX ix_system_configs__environment		ON system_configurations(environment);

CREATE INDEX ix_background_jobs__status 		ON background_jobs(status);
CREATE INDEX ix_background_jobs__type 			ON background_jobs(job_type);
CREATE INDEX ix_background_jobs__scheduled_at 	ON background_jobs(scheduled_at);
CREATE INDEX ix_background_jobs__priority 		ON background_jobs(priority DESC);

CREATE INDEX ix_error_tracking__hash 			ON error_tracking(error_hash);
CREATE INDEX ix_error_tracking__created_at 		ON error_tracking(created_at);
CREATE INDEX ix_error_tracking__severity 		ON error_tracking(severity);
CREATE INDEX ix_error_tracking__resolved 		ON error_tracking(resolved_at);


-- 고급 기능 인덱스
CREATE INDEX ix_conversation_exports__user_id 		ON conversation_exports(user_id);
CREATE INDEX ix_conversation_exports__status 		ON conversation_exports(export_status);
CREATE INDEX ix_conversation_exports__created_at 	ON conversation_exports(created_at);

CREATE INDEX ix_shared_conversations__token 			ON shared_conversations(share_token);
CREATE INDEX ix_shared_conversations__conversation_id 	ON shared_conversations(conversation_id);
CREATE INDEX ix_shared_conversations__owner_id	 		ON shared_conversations(owner_id);
CREATE INDEX ix_shared_conversations__expires_at 		ON shared_conversations(expires_at);

CREATE INDEX ix_conversation_bookmarks__user_id 		ON conversation_bookmarks(user_id);
CREATE INDEX ix_conversation_bookmarks__conversation_id ON conversation_bookmarks(conversation_id);
CREATE INDEX ix_conversation_bookmarks__created_at 		ON conversation_bookmarks(created_at);

CREATE INDEX ix_ai_workflows__owner_id 					ON ai_agent_workflows(owner_id);
CREATE INDEX ix_ai_workflows__active 					ON ai_agent_workflows(is_active);

CREATE INDEX ix_integration_webhooks__owner_id 		ON integration_webhooks(owner_id);
CREATE INDEX ix_integration_webhooks__active 		ON integration_webhooks(is_active);

-- 전문 검색 인덱스 (PostgreSQL full-text search)
CREATE INDEX ix_messages_content__fts 				ON messages USING gin(to_tsvector('english', content));
CREATE INDEX ix_conversations__title_fts 			ON conversations USING gin(to_tsvector('english', title));

-- 복합 인덱스 (자주 함께 조회되는 컬럼들)
CREATE INDEX ix_messages_conversation_created 	ON messages(conversation_id, created_at);
CREATE INDEX ix_messages_user_type 				ON messages(user_id, message_type);
CREATE INDEX ix_conversations_user_updated 		ON conversations(user_id, updated_at);
CREATE INDEX ix_usage_metrics_user_date_tokens 	ON usage_metrics(user_id, metric_date, tokens_consumed);