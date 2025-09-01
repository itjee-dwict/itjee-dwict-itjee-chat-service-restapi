-- ====================================
-- 마지막 설정
-- ====================================

-- 테이블 통계 업데이트
ANALYZE;

-- 성공 메시지
DO $$
BEGIN
    RAISE NOTICE 'AI 채팅 애플리케이션 데이터베이스 스키마가 성공적으로 생성되었습니다.';
    RAISE NOTICE '총 테이블 수: %', (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE');
    RAISE NOTICE '총 인덱스 수: %', (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public');
    RAISE NOTICE '총 함수 수: %', (SELECT count(*) FROM information_schema.routines WHERE routine_schema = 'public');
    RAISE NOTICE '총 뷰 수: %', (SELECT count(*) FROM information_schema.views WHERE table_schema = 'public');
END $$;