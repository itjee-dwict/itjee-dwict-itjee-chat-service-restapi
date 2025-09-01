/**
 * 공통 타입 정의
 *
 * 애플리케이션 전반에서 사용되는 공통 타입들을 정의합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

/**
 * 기본 ID 타입
 */
export type ID = string;

/**
 * 타임스탬프 타입
 */
export type Timestamp = string;

/**
 * 정렬 방향
 */
export type SortOrder = 'asc' | 'desc';

/**
 * 로딩 상태
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * 테마 타입
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * 언어 코드
 */
export type LanguageCode = 'ko' | 'en' | 'ja' | 'zh' | 'es' | 'fr' | 'de';

/**
 * 환경 타입
 */
export type Environment = 'development' | 'staging' | 'production';

/**
 * 기본 엔티티 인터페이스
 */
export interface BaseEntity {
  id: ID;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/**
 * 삭제 가능한 엔티티
 */
export interface SoftDeletableEntity extends BaseEntity {
  deleted_at?: Timestamp;
  is_deleted: boolean;
}

/**
 * 메타데이터 인터페이스
 */
export interface Metadata {
  [key: string]: any;
}

/**
 * 정렬 설정
 */
export interface SortConfig {
  field: string;
  order: SortOrder;
}

/**
 * 페이지네이션 설정
 */
export interface PaginationConfig {
  page: number;
  limit: number;
  offset?: number;
}

/**
 * 검색 설정
 */
export interface SearchConfig {
  query: string;
  fields?: string[];
  filters?: Record<string, any>;
}

/**
 * 날짜 범위
 */
export interface DateRange {
  from: string;
  to: string;
}

/**
 * 좌표 정보
 */
export interface Coordinates {
  x: number;
  y: number;
}

/**
 * 크기 정보
 */
export interface Dimensions {
  width: number;
  height: number;
}

/**
 * 색상 정보
 */
export interface Color {
  hex: string;
  rgb: {
    r: number;
    g: number;
    b: number;
  };
  hsl: {
    h: number;
    s: number;
    l: number;
  };
}

/**
 * 파일 정보
 */
export interface FileInfo {
  id: ID;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail_url?: string;
  metadata?: Metadata;
  created_at: Timestamp;
}

/**
 * 이미지 정보
 */
export interface ImageInfo extends FileInfo {
  width: number;
  height: number;
  alt_text?: string;
}

/**
 * 비디오 정보
 */
export interface VideoInfo extends FileInfo {
  duration: number;
  width: number;
  height: number;
  thumbnail_url: string;
}

/**
 * 오디오 정보
 */
export interface AudioInfo extends FileInfo {
  duration: number;
  bitrate?: number;
}

/**
 * 알림 타입
 */
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

/**
 * 알림 정보
 */
export interface Notification {
  id: ID;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  created_at: Timestamp;
}

/**
 * 모달 설정
 */
export interface ModalConfig {
  title?: string;
  content: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closable?: boolean;
  maskClosable?: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
  onCancel?: () => void;
}

/**
 * 버튼 변형
 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link' | 'destructive';

/**
 * 버튼 크기
 */
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * 입력 필드 타입
 */
export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';

/**
 * 입력 필드 상태
 */
export type InputState = 'default' | 'error' | 'success' | 'warning';

/**
 * 폼 필드 설정
 */
export interface FormField {
  name: string;
  label: string;
  type: InputType;
  required?: boolean;
  placeholder?: string;
  validation?: {
    pattern?: RegExp;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    custom?: (value: any) => string | undefined;
  };
}

/**
 * 폼 에러
 */
export interface FormError {
  field: string;
  message: string;
}

/**
 * 브라우저 정보
 */
export interface BrowserInfo {
  name: string;
  version: string;
  os: string;
  platform: string;
  userAgent: string;
}

/**
 * 디바이스 정보
 */
export interface DeviceInfo {
  type: 'desktop' | 'tablet' | 'mobile';
  browser: BrowserInfo;
  screen: Dimensions;
  viewport: Dimensions;
  touchSupport: boolean;
}

/**
 * 네트워크 상태
 */
export interface NetworkStatus {
  online: boolean;
  downlink?: number;
  effectiveType?: string;
  rtt?: number;
}

/**
 * 키보드 단축키
 */
export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  action: () => void;
  description: string;
}

/**
 * 드래그 앤 드롭 데이터
 */
export interface DragDropData {
  type: string;
  data: any;
  files?: File[];
}

/**
 * 스크롤 위치
 */
export interface ScrollPosition {
  x: number;
  y: number;
}

/**
 * 애니메이션 설정
 */
export interface AnimationConfig {
  duration: number;
  easing: string;
  delay?: number;
  repeat?: number;
  reverse?: boolean;
}

/**
 * 성능 메트릭
 */
export interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  memoryUsage: number;
  networkLatency: number;
  timestamp: Timestamp;
}
