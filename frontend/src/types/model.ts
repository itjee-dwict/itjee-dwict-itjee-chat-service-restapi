// AI 모델 타입 정의 (백엔드 DDL/스키마와 일치)
export interface Model {
    id: string;
    name: string;
    provider: string;
    version?: string;
    model_type?: string;
    max_tokens: number;
    max_context_length?: number;
    is_streaming: boolean;
    is_function_calling: boolean;
    is_vision: boolean;
    input_cost?: number;
    output_cost?: number;
    capabilities?: object;
    rate_limits?: object;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
    // 필요시 추가 필드 정의
}
