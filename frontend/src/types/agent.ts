// 에이전트 타입 정의 (백엔드 DDL/스키마와 일치)
export interface Agent {
    id: string;
    name: string;
    description?: string;
    provider: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
    // 필요시 추가 필드 정의
}
