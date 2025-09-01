/**
 * 테마 관련 타입 정의
 *
 * 애플리케이션의 테마 시스템에서 사용되는 타입들을 정의합니다.
 * 다크모드, 라이트모드, 시스템 기본값 설정을 지원합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

/**
 * 테마 유형
 * - light: 라이트 테마 (밝은 모드)
 * - dark: 다크 테마 (어두운 모드)
 * - system: 시스템 설정 따름 (OS 설정에 따라 자동 전환)
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * 실제 적용되는 테마 유형 (system 제외)
 * - light: 라이트 테마
 * - dark: 다크 테마
 */
export type ResolvedTheme = 'light' | 'dark';

/**
 * 테마 컨텍스트 인터페이스
 *
 * 테마 관리를 위한 상태와 함수들을 정의합니다.
 */
export interface ThemeContextType {
  /** 현재 설정된 테마 ('light' | 'dark' | 'system') */
  theme: Theme;

  /** 실제 적용된 테마 ('light' | 'dark') */
  resolvedTheme: ResolvedTheme;

  /** 시스템이 다크모드를 선호하는지 여부 */
  systemPrefersDark: boolean;

  /** 테마 변경 함수 */
  setTheme: (theme: Theme) => void;
}

/**
 * 테마 설정 저장을 위한 로컬스토리지 키
 */
export const THEME_STORAGE_KEY = 'ai-chat-theme';

/**
 * 기본 테마 설정
 */
export const DEFAULT_THEME: Theme = 'system';
