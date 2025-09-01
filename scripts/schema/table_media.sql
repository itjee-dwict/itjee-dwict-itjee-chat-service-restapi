-- ====================================
-- 📎 미디어 & 파일 도메인
-- ====================================

-- 업로드된 파일 메타데이터 및 경로
DROP TABLE IF EXISTS files CASCADE;

CREATE TABLE files 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_id 			UUID REFERENCES messages(id) ON DELETE CASCADE,
    original_filename 	VARCHAR(255) NOT NULL,
    file_name 			VARCHAR(255) NOT NULL,
    file_path 			TEXT NOT NULL,
    file_size 			BIGINT NOT NULL,
    file_type 			VARCHAR(100) NOT NULL,
    mime_type 			VARCHAR(100) NOT NULL,
    file_hash 			VARCHAR(64),
    status 				VARCHAR(20) DEFAULT 'uploading' CHECK (status IN ('uploading', 'completed', 'failed', 'deleted')),
    storage 			VARCHAR(50) DEFAULT 'local',
    extra_data 			JSONB DEFAULT '{}',
    is_temporary 		BOOLEAN DEFAULT FALSE,
    expires_at 			TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE files IS '업로드된 파일의 메타데이터 및 저장 정보';
COMMENT ON COLUMN files.id IS '파일 업로드 고유 식별자';
COMMENT ON COLUMN files.created_at IS '최초등록일시';
COMMENT ON COLUMN files.created_by IS '최초등록자ID';
COMMENT ON COLUMN files.updated_at IS '최종수정일시';
COMMENT ON COLUMN files.updated_by IS '최종수정자ID';
COMMENT ON COLUMN files.user_id IS '파일 업로드한 사용자 ID';
COMMENT ON COLUMN files.message_id IS '파일이 첨부된 메시지 ID';
COMMENT ON COLUMN files.original_filename IS '원본 파일명';
COMMENT ON COLUMN files.file_name IS '저장소에서의 파일명 (UUID 등)';
COMMENT ON COLUMN files.file_path IS '파일 저장 경로 (상대경로 또는 URL)';
COMMENT ON COLUMN files.file_size IS '파일 크기 (바이트)';
COMMENT ON COLUMN files.file_type IS '파일 확장자';
COMMENT ON COLUMN files.mime_type IS 'MIME 타입';
COMMENT ON COLUMN files.file_hash IS '파일 무결성 검증용 해시값 (SHA-256)';
COMMENT ON COLUMN files.status IS '업로드 상태 (진행중/완료/실패/삭제)';
COMMENT ON COLUMN files.storage IS '저장소 제공자 (local/s3/gcs 등)';
COMMENT ON COLUMN files.extra_data IS '저장소별 추가 메타데이터 (JSON)';
COMMENT ON COLUMN files.is_temporary IS '임시 파일 여부 (자동 삭제 대상)';
COMMENT ON COLUMN files.expires_at IS '파일 만료 일시 (임시 파일용)';


-- 파일 처리 작업 큐 및 상태
DROP TABLE IF EXISTS media_processing_jobs CASCADE;

CREATE TABLE media_processing_jobs 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    file_id 			UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    job_type 			VARCHAR(50) NOT NULL,
    status 				VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    priority 			INTEGER DEFAULT 5,
    paramters 			JSONB DEFAULT '{}',
    output 				JSONB DEFAULT '{}',
    error_message 		TEXT,
    started_at 			TIMESTAMP WITH TIME ZONE,
    completed_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE media_processing_jobs IS '파일 처리 작업 큐 및 진행 상태 관리';
COMMENT ON COLUMN media_processing_jobs.id IS '처리 작업 고유 식별자';
COMMENT ON COLUMN media_processing_jobs.created_at IS '최초등록일시';
COMMENT ON COLUMN media_processing_jobs.created_by IS '최초등록자ID';
COMMENT ON COLUMN media_processing_jobs.updated_at IS '최종수정일시';
COMMENT ON COLUMN media_processing_jobs.updated_by IS '최종수정자ID';
COMMENT ON COLUMN media_processing_jobs.file_id IS '처리 대상 파일 ID';
COMMENT ON COLUMN media_processing_jobs.job_type IS '작업 유형 (OCR/음성인식/이미지분석/압축 등)';
COMMENT ON COLUMN media_processing_jobs.status IS '작업 상태 (대기/진행중/완료/실패/취소)';
COMMENT ON COLUMN media_processing_jobs.priority IS '작업 우선순위 (1-10, 높을수록 우선)';
COMMENT ON COLUMN media_processing_jobs.paramters IS '작업 입력 파라미터 (JSON)';
COMMENT ON COLUMN media_processing_jobs.output IS '작업 결과 데이터 (JSON)';
COMMENT ON COLUMN media_processing_jobs.error_message IS '작업 실패시 오류 메시지';
COMMENT ON COLUMN media_processing_jobs.started_at IS '작업 시작 일시';
COMMENT ON COLUMN media_processing_jobs.completed_at IS '작업 완료 일시';


-- 문서 벡터 임베딩 데이터 -> 설치 못함
DROP TABLE IF EXISTS document_embeddings CASCADE;

CREATE TABLE document_embeddings 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    file_id 			UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,	
    chunk_index 		INTEGER NOT NULL,
    chunk_text 			TEXT NOT NULL,
    chunk_extra_data 	JSONB DEFAULT '{}',
    embedding_vector 	vector(1536),
    embedding_model 	VARCHAR(50) NOT NULL,
	
    UNIQUE(file_id, chunk_index)
);

COMMENT ON TABLE document_embeddings IS '문서 벡터 임베딩 및 의미 검색용 데이터';
COMMENT ON COLUMN document_embeddings.id IS '임베딩 레코드 고유 식별자';
COMMENT ON COLUMN document_embeddings.created_at IS '최초등록일시';
COMMENT ON COLUMN document_embeddings.created_by IS '최초등록자ID';
COMMENT ON COLUMN document_embeddings.updated_at IS '최종수정일시';
COMMENT ON COLUMN document_embeddings.updated_by IS '최종수정자ID';
COMMENT ON COLUMN document_embeddings.file_upload_id IS '원본 문서 파일 ID';
COMMENT ON COLUMN document_embeddings.chunk_index IS '문서 내 청크 순서 번호';
COMMENT ON COLUMN document_embeddings.chunk_text IS '임베딩된 텍스트 청크 내용';
COMMENT ON COLUMN document_embeddings.chunk_extra_data IS '청크 메타데이터 (페이지번호, 섹션 등)';
COMMENT ON COLUMN document_embeddings.embedding_vector IS '벡터 임베딩 값 (차원은 모델에 따라 조정)';
COMMENT ON COLUMN document_embeddings.embedding_model IS '임베딩 생성에 사용된 모델명';


-- 이미지 분석 결과 저장
DROP TABLE IF EXISTS image_analysis CASCADE;

CREATE TABLE image_analysis 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    file_id				UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    analysis_type 		VARCHAR(50) NOT NULL,
    model_used 			VARCHAR(50) NOT NULL,
    confidence_score 	DECIMAL(5,4),
    analysis_results 	JSONB NOT NULL,
    bounding_boxes 		JSONB DEFAULT '[]',
    extracted_text 		TEXT,
    detected_objects 	JSONB DEFAULT '[]'
);

COMMENT ON TABLE image_analysis IS '이미지 AI 분석 결과 및 추출된 정보';
COMMENT ON COLUMN image_analysis.id IS '이미지 분석 결과 고유 식별자';
COMMENT ON COLUMN image_analysis.created_at IS '최초등록일시';
COMMENT ON COLUMN image_analysis.created_by IS '최초등록자ID';
COMMENT ON COLUMN image_analysis.updated_at IS '최종수정일시';
COMMENT ON COLUMN image_analysis.updated_by IS '최종수정자ID';
COMMENT ON COLUMN image_analysis.file_id IS '분석 대상 이미지 파일 ID';
COMMENT ON COLUMN image_analysis.analysis_type IS '분석 유형 (객체감지/OCR/분류/얼굴인식 등)';
COMMENT ON COLUMN image_analysis.model_used IS '분석에 사용된 AI 모델명';
COMMENT ON COLUMN image_analysis.confidence_score IS '분석 결과 신뢰도 (0.0-1.0)';
COMMENT ON COLUMN image_analysis.analysis_results IS '전체 분석 결과 데이터 (JSON)';
COMMENT ON COLUMN image_analysis.bounding_boxes IS '객체 위치 좌표 배열 (JSON)';
COMMENT ON COLUMN image_analysis.extracted_text IS 'OCR로 추출된 텍스트';
COMMENT ON COLUMN image_analysis.detected_objects IS '감지된 객체 목록 (JSON)';