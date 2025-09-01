/**
 * 사용자 관련 타입 정의
 *
 * 사용자 계정, 프로필, 권한 등 사용자 관련 모든 타입을 정의합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

/**
 * 사용자 역할
 */
export type UserRole = 'user' | 'premium' | 'admin' | 'super_admin' | 'guest';

/**
 * 사용자 상태
 */
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'deleted';

/**
 * 온라인 상태
 */
export type OnlineStatus = 'online' | 'away' | 'busy' | 'offline';

/**
 * 사용자 기본 정보
 */
export interface User {
  id: string;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  is_verified: boolean;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
}

/**
 * 사용자 프로필
 */
export interface UserProfile extends User {
  bio?: string;
  phone?: string;
  birth_date?: string;
  timezone?: string;
  language: string;
  preferences: UserPreferences;
  statistics: UserStatistics;
  social_links?: SocialLinks;
}

/**
 * 사용자 설정
 */
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  chat: ChatPreferences;
  accessibility: AccessibilitySettings;
}

/**
 * 알림 설정
 */
export interface NotificationSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  desktop_notifications: boolean;
  chat_notifications: boolean;
  marketing_emails: boolean;
  sound_enabled: boolean;
  notification_types: {
    new_message: boolean;
    mention: boolean;
    session_invite: boolean;
    system_update: boolean;
  };
}

/**
 * 개인정보 설정
 */
export interface PrivacySettings {
  profile_visibility: 'public' | 'friends' | 'private';
  show_online_status: boolean;
  show_last_seen: boolean;
  allow_message_requests: boolean;
  data_analytics: boolean;
}

/**
 * 채팅 설정
 */
export interface ChatPreferences {
  auto_save_drafts: boolean;
  send_on_enter: boolean;
  show_typing_indicator: boolean;
  emoji_suggestions: boolean;
  message_preview: boolean;
  group_messages: boolean;
  ai_suggestions: boolean;
}

/**
 * 접근성 설정
 */
export interface AccessibilitySettings {
  high_contrast: boolean;
  large_text: boolean;
  screen_reader_support: boolean;
  keyboard_navigation: boolean;
  reduce_motion: boolean;
  color_blind_support: boolean;
}

/**
 * 소셜 링크
 */
export interface SocialLinks {
  website?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
}

/**
 * 사용자 통계
 */
export interface UserStatistics {
  total_messages: number;
  total_sessions: number;
  total_files_uploaded: number;
  average_session_duration: number;
  last_activity_at: string;
  join_date: string;
  total_login_days: number;
}

/**
 * 인증 정보
 */
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  role: UserRole;
  avatar_url?: string;
  is_verified: boolean;
  permissions: string[];
  session_expires_at: string;
}

/**
 * 로그인 요청
 */
export interface LoginRequest {
  email: string;
  password: string;
  remember_me?: boolean;
}

/**
 * 로그인 응답
 */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

/**
 * 회원가입 요청
 */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  terms_accepted: boolean;
  newsletter_subscription?: boolean;
}

/**
 * 비밀번호 재설정 요청
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * 비밀번호 재설정
 */
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
  confirm_password: string;
}

/**
 * 비밀번호 변경 요청
 */
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

/**
 * 프로필 업데이트 요청
 */
export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  bio?: string;
  phone?: string;
  birth_date?: string;
  timezone?: string;
  social_links?: Partial<SocialLinks>;
}

/**
 * 사용자 검색 필터
 */
export interface UserSearchFilter {
  search?: string;
  role?: UserRole;
  status?: UserStatus;
  is_verified?: boolean;
  created_from?: string;
  created_to?: string;
  last_login_from?: string;
  last_login_to?: string;
}

/**
 * 사용자 목록 항목 (관리자용)
 */
export interface UserListItem {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  is_verified: boolean;
  last_login_at?: string;
  created_at: string;
  message_count: number;
  session_count: number;
}

/**
 * 온라인 사용자 정보
 */
export interface OnlineUser {
  id: string;
  username: string;
  avatar_url?: string;
  status: OnlineStatus;
  last_seen_at: string;
  current_session_id?: string;
}

/**
 * 사용자 활동 로그
 */
export interface UserActivity {
  id: string;
  user_id: string;
  action: string;
  description: string;
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

/**
 * 사용자 권한
 */
export interface UserPermission {
  id: string;
  name: string;
  description: string;
  category: string;
}

/**
 * 사용자 역할 정보
 */
export interface UserRoleInfo {
  role: UserRole;
  permissions: UserPermission[];
  description: string;
}

/**
 * 2단계 인증 설정
 */
export interface TwoFactorAuth {
  enabled: boolean;
  secret?: string;
  backup_codes?: string[];
  last_used_at?: string;
}
