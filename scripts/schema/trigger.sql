-- ====================================
-- 트리거 설정
-- ====================================

-- 트리거 함수 생성
DROP FUNCTION IF EXISTS update_column__updated_at();

CREATE OR REPLACE FUNCTION update_column__updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION update_column__updated_at() IS 'updated_at 컬럼을 현재 시간으로 자동 업데이트하는 트리거 함수';


-- 안전한 트리거 생성 스크립트
DO $$
DECLARE
    table_record RECORD;
    trigger_sql TEXT;
    success_count INTEGER := 0;
    error_count INTEGER := 0;
BEGIN
    RAISE NOTICE 'Starting trigger creation process...';
    
    FOR table_record IN
        SELECT t.table_name
        FROM information_schema.tables t
        INNER JOIN information_schema.columns c 
            ON t.table_name = c.table_name 
            AND t.table_schema = c.table_schema
        WHERE t.table_schema = 'public'
          AND t.table_type = 'BASE TABLE'
          AND c.column_name = 'updated_at'
        ORDER BY t.table_name
    LOOP
        BEGIN
            -- 기존 트리거 확인 및 삭제
            IF EXISTS (
                SELECT 1 FROM information_schema.triggers 
                WHERE trigger_schema = 'public' 
                AND event_object_table = table_record.table_name
                AND trigger_name = format('tr_%s__updated_at', table_record.table_name)
            ) THEN
                EXECUTE format('DROP TRIGGER tr_%s__updated_at ON %I', 
                              table_record.table_name, 
                              table_record.table_name);
                RAISE NOTICE 'Dropped existing trigger for: %', table_record.table_name;
            END IF;
            
            -- 새 트리거 생성
            trigger_sql := format(
                'CREATE TRIGGER tr_%s__updated_at 
                    BEFORE UPDATE ON %I
                    FOR EACH ROW EXECUTE FUNCTION update_column__updated_at()',
                table_record.table_name,
                table_record.table_name
            );
            
            EXECUTE trigger_sql;
            success_count := success_count + 1;
            RAISE NOTICE '✓ Created trigger for: %', table_record.table_name;
            
        EXCEPTION
            WHEN OTHERS THEN
                error_count := error_count + 1;
                RAISE WARNING '✗ Failed to create trigger for %: %', 
                             table_record.table_name, SQLERRM;
        END;
    END LOOP;
    
    RAISE NOTICE 'Process completed! Success: %, Errors: %', success_count, error_count;
END $$;


-- 대화 통계 업데이트 함수
DROP FUNCTION IF EXISTS update_conversation_stats();

CREATE OR REPLACE FUNCTION update_conversation_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- 새 메시지 추가시
        UPDATE conversations 
        SET message_count = message_count + 1,
            last_message_at = NEW.created_at,
            total_tokens_used = total_tokens_used + COALESCE(NEW.token_count, 0),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.conversation_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        -- 메시지 삭제시
        UPDATE conversations 
        SET message_count = GREATEST(message_count - 1, 0),
            total_tokens_used = GREATEST(total_tokens_used - COALESCE(OLD.token_count, 0), 0),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = OLD.conversation_id;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- 메시지 수정시 토큰 수 업데이트
        UPDATE conversations 
        SET total_tokens_used = total_tokens_used - COALESCE(OLD.token_count, 0) + COALESCE(NEW.token_count, 0),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.conversation_id;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION update_conversation_stats() IS '대화의 메시지 수 및 토큰 사용량 통계를 자동 업데이트하는 함수';

DROP TRIGGER IF EXISTS tr_update_conversation_stats;

CREATE TRIGGER tr_update_conversation_stats
    AFTER INSERT OR UPDATE OR DELETE ON messages
    FOR EACH ROW EXECUTE FUNCTION update_conversation_stats();
	
	
-- 사용자 활동 로깅 함수
DROP FUNCTION IF EXISTS log_user_activity();

CREATE OR REPLACE FUNCTION log_user_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.last_login IS DISTINCT FROM NEW.last_login THEN
        -- 로그인 활동 로깅
        INSERT INTO user_interaction_events (user_id, event_type, event_category, event_data, created_at)
        VALUES (NEW.id, 'login', 'authentication', '{"login_time": "' || NEW.last_login || '"}', CURRENT_TIMESTAMP);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION log_user_activity() IS '사용자 로그인 등 주요 활동을 자동으로 로깅하는 함수';

DROP TRIGGER IF EXISTS tr_log_user_activity;

CREATE TRIGGER tr_log_user_activity
    AFTER UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION log_user_activity();
	

-- 에러 집계 함수
DROP FUNCTION IF EXISTS aggregate_similar_errors();

CREATE OR REPLACE FUNCTION aggregate_similar_errors()
RETURNS TRIGGER AS $$
DECLARE
    v_existing_id UUID;
BEGIN
    -- 동일한 에러 해시가 있는지 확인
    SELECT id INTO v_existing_id
    FROM error_tracking
    WHERE error_hash = NEW.error_hash
      AND resolved_at IS NULL
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '24 hours'
    LIMIT 1;
    
    IF FOUND THEN
        -- 기존 에러 레코드 업데이트
        UPDATE error_tracking
        SET occurrence_count = occurrence_count + 1,
            last_seen_at = CURRENT_TIMESTAMP
        WHERE id = v_existing_id;
        
        -- 새 레코드 삽입 방지
        RETURN NULL;
    ELSE
        -- 새 에러이므로 정상 삽입
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE 'plpgsql';

COMMENT ON FUNCTION aggregate_similar_errors() IS '동일한 에러를 그룹화하여 중복 저장을 방지하는 함수';

DROP TRIGGER IF EXISTS tr_aggregate_similar_errors;

CREATE TRIGGER tr_aggregate_similar_errors
    BEFORE INSERT ON error_tracking
    FOR EACH ROW EXECUTE FUNCTION aggregate_similar_errors();