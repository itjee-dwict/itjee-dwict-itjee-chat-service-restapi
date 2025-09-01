/**
 * 채팅 관련 타입 정의
 *
 * 채팅 세션, 메시지, 참가자 등 채팅 기능에 관련된 모든 타입을 정의합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

/**
 * 메시지 타입
 */
export type MessageType = 'text' | 'image' | 'file' | 'audio' | 'video' | 'system';

/**
 * 메시지 상태
 */
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/**
 * 채팅 세션 타입 (DB 체크 제약조건과 일치)
 */
export type ChatSessionType = 'chat' | 'assistant' | 'document_qa' | 'code_review';

/**
 * 채팅 세션 상태
 */
export type ChatSessionStatus = 'active' | 'archived' | 'deleted';

/**
 * 참가자 역할
 */
export type ParticipantRole = 'user' | 'ai' | 'admin' | 'moderator';

/**
 * 첨부 파일 정보
 */
export interface ChatAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail_url?: string;
  created_at: string;
}

/**
 * 채팅 메시지
 */
export interface ChatMessage {
  id: string;
  session_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: ParticipantRole;
  type: MessageType;
  content: string;
  attachments?: ChatAttachment[];
  status: MessageStatus;
  is_edited: boolean;
  edited_at?: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
}

/**
 * 채팅 세션 참가자
 */
export interface ChatParticipant {
  id: string;
  user_id: string;
  username: string;
  email: string;
  role: ParticipantRole;
  is_online: boolean;
  last_seen_at?: string;
  joined_at: string;
  avatar_url?: string;
}

/**
 * 채팅 세션 설정
 */
export interface ChatSessionSettings {
  ai_enabled: boolean;
  ai_model?: string;
  language: string;
  auto_translate: boolean;
  allow_file_upload: boolean;
  max_participants?: number;
  is_public: boolean;
  notifications_enabled: boolean;
}

/**
 * 채팅 세션
 */
export interface ChatSession {
  id: string;
  title: string;
  description?: string;
  type: ChatSessionType;
  status: ChatSessionStatus;
  creator_id: string;
  creator_name: string;
  participants: ChatParticipant[];
  settings: ChatSessionSettings;
  last_message?: ChatMessage;
  unread_count: number;
  message_count: number;
  created_at: string;
  updated_at: string;
  archived_at?: string;
  metadata?: Record<string, any>;
}

/**
 * 채팅 세션 생성 요청
 */
export interface CreateChatSessionRequest {
  title: string;
  description?: string;
  type: ChatSessionType;
  settings?: Partial<ChatSessionSettings>;
  participant_emails?: string[];
}

/**
 * 채팅 세션 업데이트 요청
 */
export interface UpdateChatSessionRequest {
  title?: string;
  description?: string;
  settings?: Partial<ChatSessionSettings>;
  status?: ChatSessionStatus;
}

/**
 * 메시지 전송 요청
 */
export interface SendMessageRequest {
  content: string;
  type?: MessageType;
  attachments?: File[];
  metadata?: Record<string, any>;
}

/**
 * 메시지 수정 요청
 */
export interface UpdateMessageRequest {
  content: string;
}

/**
 * 타이핑 상태
 */
export interface TypingStatus {
  user_id: string;
  username: string;
  is_typing: boolean;
  timestamp: string;
}

/**
 * 채팅 세션 검색 필터
 */
export interface ChatSessionFilter {
  search?: string;
  type?: ChatSessionType;
  status?: ChatSessionStatus;
  participant_id?: string;
  date_from?: string;
  date_to?: string;
}

/**
 * 메시지 검색 필터
 */
export interface MessageFilter {
  search?: string;
  sender_id?: string;
  type?: MessageType;
  date_from?: string;
  date_to?: string;
  has_attachments?: boolean;
}

/**
 * WebSocket 채팅 이벤트 타입
 */
export type ChatEventType = 
  | 'message_sent'
  | 'message_received'
  | 'message_updated'
  | 'message_deleted'
  | 'typing_start'
  | 'typing_stop'
  | 'user_joined'
  | 'user_left'
  | 'session_updated'
  | 'session_archived'
  | 'participant_added'
  | 'participant_removed'
  | 'error';

/**
 * WebSocket 채팅 이벤트
 */
export interface ChatEvent {
  type: ChatEventType;
  session_id: string;
  data: any;
  timestamp: string;
  user_id?: string;
}

/**
 * 채팅 통계
 */
export interface ChatStats {
  total_sessions: number;
  active_sessions: number;
  total_messages: number;
  total_participants: number;
  average_response_time: number;
  popular_topics: string[];
}

/**
 * AI 응답 설정
 */
export interface AIResponseConfig {
  model: string;
  temperature: number;
  max_tokens: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  system_prompt?: string;
}

/**
 * 멀티모달 입력 타입
 */
export type MultimodalInputType = 'text' | 'voice' | 'image' | 'file';

/**
 * 멀티모달 입력 데이터
 */
export interface MultimodalInput {
  type: MultimodalInputType;
  content: string | File | Blob;
  metadata?: Record<string, any>;
}

/**
 * 음성 녹음 설정
 */
export interface VoiceRecordingConfig {
  sampleRate: number;
  channels: number;
  format: string;
  maxDuration: number;
  autoStop: boolean;
}

/**
 * 이미지 업로드 설정
 */
export interface ImageUploadConfig {
  maxSize: number;
  allowedFormats: string[];
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}
