export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';
export const WS_BASE_URL =
  import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8001';

export const APP_NAME = 'AI Chat Service';
export const APP_VERSION = '1.0.0';

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'video/mp4',
  'video/webm',
  'application/pdf',
  'text/plain',
];

export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
  FILE: 'file',
} as const;

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
} as const;

export const CHAT_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  DELETED: 'deleted',
} as const;

export const AI_MODELS = {
  GPT_4: 'gpt-4',
  GPT_3_5: 'gpt-3.5-turbo',
  CLAUDE_3: 'claude-3-opus',
  CLAUDE_2: 'claude-2',
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PROFILE: 'user_profile',
  CHAT_HISTORY: 'chat_history',
  UI_PREFERENCES: 'ui_preferences',
} as const;
