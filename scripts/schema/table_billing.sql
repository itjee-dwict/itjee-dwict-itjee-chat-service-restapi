-- ====================================
-- 💳 구독 & 결제 도메인
-- ====================================

-- 구독 플랜 정보 및 제한사항
DROP TABLE IF EXISTS subscription_plans CASCADE;

CREATE TABLE subscription_plans 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    name	 			VARCHAR(50) UNIQUE NOT NULL,
    description 		TEXT,
    plan_type 			VARCHAR(20) CHECK (plan_type IN ('free', 'paid', 'enterprise')),
    price_monthly 		DECIMAL(10,2),
    price_yearly 		DECIMAL(10,2),
    currency 			VARCHAR(3) DEFAULT 'USD',
    token_limit_monthly INTEGER,
    message_limit_daily INTEGER,
    file_upload_limit 	INTEGER,
    max_conversations 	INTEGER,
    features 			JSONB DEFAULT '{}',
    allowed_models 		TEXT[],
    is_active 			BOOLEAN DEFAULT TRUE
);

COMMENT ON TABLE subscription_plans IS '서비스 구독 플랜 및 제한사항 정의';
COMMENT ON COLUMN subscription_plans.id IS '구독 플랜 고유 식별자';
COMMENT ON COLUMN subscription_plans.created_at IS '최초등록일시';
COMMENT ON COLUMN subscription_plans.created_by IS '최초등록자ID';
COMMENT ON COLUMN subscription_plans.updated_at IS '최종수정일시';
COMMENT ON COLUMN subscription_plans.updated_by IS '최종수정자ID';
COMMENT ON COLUMN subscription_plans.name IS '플랜 내부 식별명';
COMMENT ON COLUMN subscription_plans.description IS '플랜 설명 및 혜택';
COMMENT ON COLUMN subscription_plans.plan_type IS '플랜 유형 (무료/유료/기업)';
COMMENT ON COLUMN subscription_plans.price_monthly IS '월 구독료';
COMMENT ON COLUMN subscription_plans.price_yearly IS '연 구독료';
COMMENT ON COLUMN subscription_plans.currency IS '결제 통화';
COMMENT ON COLUMN subscription_plans.token_limit_monthly IS '월 토큰 사용 한도';
COMMENT ON COLUMN subscription_plans.message_limit_daily IS '일 메시지 한도';
COMMENT ON COLUMN subscription_plans.file_upload_limit IS '파일 업로드 크기 한도 (MB)';
COMMENT ON COLUMN subscription_plans.max_conversations IS '최대 동시 대화 수';
COMMENT ON COLUMN subscription_plans.features IS '플랜별 기능 목록 (JSON)';
COMMENT ON COLUMN subscription_plans.allowed_models IS '사용 가능한 AI 모델 목록';
COMMENT ON COLUMN subscription_plans.is_active IS '플랜 활성 상태';


-- 사용자별 구독 상태 및 이력
DROP TABLE IF EXISTS subscription_users CASCADE;

CREATE TABLE subscription_users 
(
    id 							UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 					TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 					UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 					TIMESTAMP WITH TIME ZONE,
	updated_by 					UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 					UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id 					UUID NOT NULL REFERENCES subscription_plans(id),
    status 						VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'suspended')),
    billing_cycle 				VARCHAR(20) CHECK (billing_cycle IN ('monthly', 'yearly', 'lifetime')),
    current_period_start 		TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_close 		TIMESTAMP WITH TIME ZONE NOT NULL,
    cancel_at_period_end 		BOOLEAN DEFAULT FALSE,
    cancelled_at 				TIMESTAMP WITH TIME ZONE,
    external_subscription_id 	VARCHAR(255),
    payment_method_id 			VARCHAR(255)
);

COMMENT ON TABLE subscription_users IS '사용자별 구독 현황 및 결제 정보';
COMMENT ON COLUMN subscription_users.id IS '구독 레코드 고유 식별자';
COMMENT ON COLUMN subscription_users.created_at IS '최초등록일시';
COMMENT ON COLUMN subscription_users.created_by IS '최초등록자ID';
COMMENT ON COLUMN subscription_users.updated_at IS '최종수정일시';
COMMENT ON COLUMN subscription_users.updated_by IS '최종수정자ID';
COMMENT ON COLUMN subscription_users.user_id IS '구독자 사용자 ID';
COMMENT ON COLUMN subscription_users.plan_id IS '구독 중인 플랜 ID';
COMMENT ON COLUMN subscription_users.status IS '구독 상태 (활성/취소/만료/정지)';
COMMENT ON COLUMN subscription_users.billing_cycle IS '결제 주기 (월/년/평생)';
COMMENT ON COLUMN subscription_users.current_period_start IS '현재 결제 주기 시작일';
COMMENT ON COLUMN subscription_users.current_period_close IS '현재 결제 주기 종료일';
COMMENT ON COLUMN subscription_users.cancel_at_period_end IS '주기 종료시 취소 여부';
COMMENT ON COLUMN subscription_users.cancelled_at IS '구독 취소 일시';
COMMENT ON COLUMN subscription_users.external_subscription_id IS '외부 결제 서비스 구독 ID (Stripe 등)';
COMMENT ON COLUMN subscription_users.payment_method_id IS '등록된 결제수단 ID';


-- 사용량 할당량 및 소비 추적
DROP TABLE IF EXISTS usage_quotas CASCADE;

CREATE TABLE usage_quotas 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quota_type 			VARCHAR(50) NOT NULL,
    quota_period 		VARCHAR(20) NOT NULL,
    quota_limit 		INTEGER NOT NULL,
    quota_used 			INTEGER DEFAULT 0,
    quota_reset_at 		TIMESTAMP WITH TIME ZONE NOT NULL,
	
    UNIQUE(user_id, quota_type, quota_period)
);

COMMENT ON TABLE usage_quotas IS '사용자별 할당량 및 소비량 추적';
COMMENT ON COLUMN usage_quotas.id IS '할당량 레코드 고유 식별자';
COMMENT ON COLUMN usage_quotas.created_at IS '최초등록일시';
COMMENT ON COLUMN usage_quotas.created_by IS '최초등록자ID';
COMMENT ON COLUMN usage_quotas.updated_at IS '최종수정일시';
COMMENT ON COLUMN usage_quotas.updated_by IS '최종수정자ID';
COMMENT ON COLUMN usage_quotas.user_id IS '할당량 소유자 사용자 ID';
COMMENT ON COLUMN usage_quotas.quota_type IS '할당량 유형 (tokens/messages/files/api_calls)';
COMMENT ON COLUMN usage_quotas.quota_period IS '할당량 주기 (daily/monthly/yearly)';
COMMENT ON COLUMN usage_quotas.quota_limit IS '주기별 최대 할당량';
COMMENT ON COLUMN usage_quotas.quota_used IS '현재 주기에서 사용한 양';
COMMENT ON COLUMN usage_quotas.quota_reset_at IS '할당량 리셋 일시';


-- 결제 내역 및 청구 정보
DROP TABLE IF EXISTS billing_transactions CASCADE;

CREATE TABLE billing_transactions 
(
    id 					UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at 			TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	updated_at 			TIMESTAMP WITH TIME ZONE,
	updated_by 			UUID REFERENCES users(id) ON DELETE CASCADE,
	
    user_id 			UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subscription_id 	UUID REFERENCES subscription_users(id) ON DELETE SET NULL,
    transaction_type 	VARCHAR(20) CHECK (transaction_type IN ('payment', 'refund', 'chargeback', 'credit')),
    amount 				DECIMAL(10,2) NOT NULL,
    currency 			VARCHAR(3) DEFAULT 'USD',
    payment_method 		VARCHAR(50),
    external_transaction_id VARCHAR(255),
    status 				VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    invoice_url 		TEXT,
    description 		TEXT,
    extra_data 			JSONB DEFAULT '{}',
    processed_at 		TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE billing_transactions IS '결제 거래 내역 및 청구 정보';
COMMENT ON COLUMN billing_transactions.id IS '거래 고유 식별자';
COMMENT ON COLUMN billing_transactions.created_at IS '최초등록일시';
COMMENT ON COLUMN billing_transactions.created_by IS '최초등록자ID';
COMMENT ON COLUMN billing_transactions.updated_at IS '최종수정일시';
COMMENT ON COLUMN billing_transactions.updated_by IS '최종수정자ID';
COMMENT ON COLUMN billing_transactions.user_id IS '거래 사용자 ID';
COMMENT ON COLUMN billing_transactions.subscription_id IS '관련 구독 ID (해당시)';
COMMENT ON COLUMN billing_transactions.transaction_type IS '거래 유형 (결제/환불/차지백/크레딧)';
COMMENT ON COLUMN billing_transactions.amount IS '거래 금액';
COMMENT ON COLUMN billing_transactions.currency IS '거래 통화';
COMMENT ON COLUMN billing_transactions.payment_method IS '결제 수단 (카드/계좌이체/페이팔 등)';
COMMENT ON COLUMN billing_transactions.external_transaction_id IS '외부 결제 서비스 거래 ID';
COMMENT ON COLUMN billing_transactions.status IS '결제 상태 (대기/완료/실패/환불)';
COMMENT ON COLUMN billing_transactions.invoice_url IS '세금계산서/영수증 URL';
COMMENT ON COLUMN billing_transactions.description IS '거래 설명';
COMMENT ON COLUMN billing_transactions.extra_data IS '거래 추가 메타데이터 (JSON)';
COMMENT ON COLUMN billing_transactions.processed_at IS '거래 처리 완료 일시';