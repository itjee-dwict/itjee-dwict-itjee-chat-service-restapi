/**
 * 관리자 관련 타입 정의
 *
 * 관리자 대시보드, 시스템 관리, 분석 등 관리자 기능에 관련된 타입을 정의합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { BaseEntity, DateRange, Metadata } from './common';
import { User } from './user';
import { ChatSession } from './chat';

/**
 * 관리자 권한 레벨
 */
export type AdminPermissionLevel = 'read' | 'write' | 'admin' | 'super_admin';

/**
 * 시스템 상태
 */
export type SystemStatus = 'healthy' | 'warning' | 'critical' | 'maintenance';

/**
 * 대시보드 통계
 */
export interface DashboardStats {
  overview: {
    total_users: number;
    active_users_today: number;
    total_sessions: number;
    active_sessions: number;
    total_messages: number;
    messages_today: number;
    system_health: SystemStatus;
  };
  growth: {
    users_growth_rate: number;
    sessions_growth_rate: number;
    messages_growth_rate: number;
    period: string;
  };
  performance: {
    average_response_time: number;
    uptime_percentage: number;
    error_rate: number;
    cpu_usage: number;
    memory_usage: number;
    disk_usage: number;
  };
  top_metrics: {
    most_active_users: Array<{
      user: User;
      message_count: number;
      session_count: number;
    }>;
    popular_features: Array<{
      feature: string;
      usage_count: number;
      growth_rate: number;
    }>;
    recent_activities: AdminActivity[];
  };
}

/**
 * 시간별 통계 데이터
 */
export interface TimeSeriesData {
  timestamp: string;
  value: number;
  label?: string;
}

/**
 * 분석 데이터
 */
export interface AnalyticsData {
  user_analytics: {
    registration_trend: TimeSeriesData[];
    activity_trend: TimeSeriesData[];
    retention_rate: number;
    churn_rate: number;
    user_segments: Array<{
      segment: string;
      count: number;
      percentage: number;
    }>;
  };
  chat_analytics: {
    message_volume: TimeSeriesData[];
    session_duration: TimeSeriesData[];
    popular_topics: Array<{
      topic: string;
      count: number;
      sentiment: number;
    }>;
    ai_performance: {
      response_accuracy: number;
      response_time: number;
      user_satisfaction: number;
    };
  };
  system_analytics: {
    performance_metrics: TimeSeriesData[];
    error_logs: AdminErrorLog[];
    resource_usage: {
      cpu: TimeSeriesData[];
      memory: TimeSeriesData[];
      disk: TimeSeriesData[];
      network: TimeSeriesData[];
    };
  };
}

/**
 * 관리자 활동 로그
 */
export interface AdminActivity extends BaseEntity {
  admin_id: string;
  admin_username: string;
  action: string;
  target_type: string;
  target_id?: string;
  description: string;
  ip_address: string;
  user_agent: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  metadata?: Metadata;
}

/**
 * 시스템 에러 로그
 */
export interface AdminErrorLog extends BaseEntity {
  level: 'debug' | 'info' | 'warning' | 'error' | 'critical';
  message: string;
  source: string;
  stack_trace?: string;
  user_id?: string;
  session_id?: string;
  request_id?: string;
  metadata?: Metadata;
}

/**
 * 사용자 관리 정보
 */
export interface AdminUserInfo extends User {
  sessions: ChatSession[];
  activities: AdminActivity[];
  statistics: {
    total_sessions: number;
    total_messages: number;
    average_session_duration: number;
    last_activity_at: string;
    registration_source: string;
  };
  flags: {
    is_suspended: boolean;
    is_verified: boolean;
    requires_review: boolean;
    has_violations: boolean;
  };
}

/**
 * 채팅 로그 관리
 */
export interface ChatLogEntry {
  id: string;
  session_id: string;
  message_id: string;
  user_id: string;
  username: string;
  content: string;
  message_type: string;
  timestamp: string;
  flagged: boolean;
  flag_reason?: string;
  reviewed: boolean;
  reviewed_by?: string;
  reviewed_at?: string;
  metadata?: Metadata;
}

/**
 * AI 설정
 */
export interface AISettings {
  models: {
    default_model: string;
    available_models: Array<{
      id: string;
      name: string;
      description: string;
      max_tokens: number;
      cost_per_token: number;
      enabled: boolean;
    }>;
  };
  parameters: {
    temperature: number;
    max_tokens: number;
    top_p: number;
    frequency_penalty: number;
    presence_penalty: number;
  };
  safety: {
    content_filter_enabled: boolean;
    toxic_threshold: number;
    spam_detection: boolean;
    auto_moderation: boolean;
  };
  prompts: {
    system_prompt: string;
    safety_prompt: string;
    context_prompt: string;
  };
}

/**
 * 시스템 설정
 */
export interface SystemSettings {
  general: {
    site_name: string;
    site_description: string;
    logo_url: string;
    favicon_url: string;
    default_language: string;
    timezone: string;
  };
  security: {
    password_policy: {
      min_length: number;
      require_uppercase: boolean;
      require_lowercase: boolean;
      require_numbers: boolean;
      require_symbols: boolean;
    };
    session_timeout: number;
    max_login_attempts: number;
    two_factor_required: boolean;
  };
  features: {
    registration_enabled: boolean;
    email_verification_required: boolean;
    chat_enabled: boolean;
    file_upload_enabled: boolean;
    ai_features_enabled: boolean;
  };
  limits: {
    max_users: number;
    max_sessions_per_user: number;
    max_messages_per_session: number;
    max_file_size: number;
    rate_limit_requests_per_minute: number;
  };
}

/**
 * 시스템 건강 상태
 */
export interface SystemHealth {
  status: SystemStatus;
  uptime: number;
  version: string;
  components: Array<{
    name: string;
    status: SystemStatus;
    response_time: number;
    last_check: string;
    details?: string;
  }>;
  metrics: {
    cpu_usage: number;
    memory_usage: number;
    disk_usage: number;
    network_latency: number;
    active_connections: number;
  };
  alerts: Array<{
    id: string;
    level: 'info' | 'warning' | 'error' | 'critical';
    message: string;
    timestamp: string;
    acknowledged: boolean;
  }>;
}

/**
 * 백업 정보
 */
export interface BackupInfo {
  id: string;
  name: string;
  type: 'full' | 'incremental' | 'differential';
  size: number;
  created_at: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress?: number;
  error_message?: string;
}

/**
 * 사용자 액션 타입
 */
export type UserActionType = 
  | 'suspend'
  | 'activate'
  | 'delete'
  | 'verify'
  | 'change_role'
  | 'reset_password'
  | 'send_notification';

/**
 * 벌크 사용자 액션
 */
export interface BulkUserAction {
  action: UserActionType;
  user_ids: string[];
  reason?: string;
  metadata?: Metadata;
}

/**
 * 콘텐츠 검토 항목
 */
export interface ContentReviewItem {
  id: string;
  type: 'message' | 'user_profile' | 'file' | 'session';
  content: string;
  reported_by: string;
  reported_at: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * 알림 템플릿
 */
export interface NotificationTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: 'email' | 'push' | 'sms' | 'in_app';
  variables: string[];
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * 대량 알림 전송
 */
export interface BulkNotification {
  template_id: string;
  recipients: Array<{
    user_id: string;
    variables?: Record<string, string>;
  }>;
  schedule_at?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
}

/**
 * 관리자 검색 필터
 */
export interface AdminSearchFilter {
  search?: string;
  date_range?: DateRange;
  status?: string[];
  type?: string[];
  severity?: string[];
  user_id?: string;
  admin_id?: string;
}
