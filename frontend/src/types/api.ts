/**
 * API 관련 타입 정의
 *
 * backend API와의 통신에 사용되는 모든 타입을 정의합니다.
 * 요청/응답 인터페이스, 에러 타입, API 응답 구조 등을 포함합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

/**
 * API 응답 기본 구조
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

/**
 * 페이지네이션 메타 정보
 */
export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

/**
 * 페이지네이션 응답
 */
export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * API 에러 응답
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

/**
 * HTTP 메서드 타입
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/**
 * API 요청 설정
 */
export interface ApiRequestConfig {
  method: HttpMethod;
  url: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
  timeout?: number;
}

/**
 * 파일 업로드 진행 상태
 */
export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * 파일 업로드 설정
 */
export interface FileUploadConfig {
  onProgress?: (progress: UploadProgress) => void;
  onSuccess?: (response: any) => void;
  onError?: (error: Error) => void;
  maxSize?: number;
  allowedTypes?: string[];
}

/**
 * WebSocket 메시지 타입
 */
export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
  id?: string;
}

/**
 * 서버 연결 상태
 */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

/**
 * API 엔드포인트 경로
 */
export const API_ENDPOINTS = {
  // 인증 관련
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
  },
  
  // 사용자 관련
  USERS: {
    ME: '/users/me',
    UPDATE: '/users/me',
    LIST: '/users',
    PROFILE: '/users/profile',
    SETTINGS: '/users/settings',
  },
  
  // 채팅 관련
  CHAT: {
    SESSIONS: '/chat/sessions',
    SESSION: (id: string) => `/chat/sessions/${id}`,
    MESSAGES: (sessionId: string) => `/chat/sessions/${sessionId}/messages`,
    MESSAGE: (sessionId: string, messageId: string) => 
      `/chat/sessions/${sessionId}/messages/${messageId}`,
    TYPING: (sessionId: string) => `/chat/sessions/${sessionId}/typing`,
  },
  
  // 메시지 관련
  MESSAGES: {
    LIST: '/messages',
    CREATE: '/messages',
    UPDATE: (id: string) => `/messages/${id}`,
    DELETE: (id: string) => `/messages/${id}`,
    SEARCH: '/messages/search',
  },
  
  // 파일 관련
  FILES: {
    UPLOAD: '/files/upload',
    DOWNLOAD: (id: string) => `/files/${id}/download`,
    DELETE: (id: string) => `/files/${id}`,
    LIST: '/files',
  },
  
  // 관리자 관련
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    ANALYTICS: '/admin/analytics',
    CHAT_LOGS: '/admin/chat-logs',
    SETTINGS: '/admin/settings',
    HEALTH: '/admin/health',
    CHAT_TABLES: '/admin/chat-tables',
    CREATE_CHAT_TABLES: '/admin/create-chat-tables',
  },
  
  // 건강 상태 확인
  HEALTH: {
    CHECK: '/health',
    DETAILED: '/health/detailed',
  },
  
  // WebSocket
  WEBSOCKET: {
    CHAT: '/ws/chat',
    NOTIFICATIONS: '/ws/notifications',
  },
} as const;

/**
 * HTTP 상태 코드
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * API 요청 타임아웃 설정 (밀리초)
 */
export const API_TIMEOUTS = {
  DEFAULT: 10000,      // 10초
  UPLOAD: 60000,       // 60초 (파일 업로드)
  DOWNLOAD: 30000,     // 30초 (파일 다운로드)
  STREAMING: 0,        // 무제한 (스트리밍)
} as const;

/**
 * 컨텐츠 타입
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  FORM_URLENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
  HTML: 'text/html',
} as const;
