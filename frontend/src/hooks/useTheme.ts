/**
 * 테마 관리 커스텀 훅
 *
 * 테마 컨텍스트를 편리하게 사용하기 위한 커스텀 훅입니다.
 * 컴포넌트에서 테마 관련 상태와 함수에 쉽게 접근할 수 있도록 합니다.
 *
 * 주요 기능:
 * - 현재 테마 상태 조회
 * - 테마 변경 함수 제공
 * - 시스템 다크모드 설정 정보 제공
 * - 컨텍스트 사용 여부 검증
 *
 * 사용 예시:
 * ```tsx
 * import { useTheme } from '@/hooks/useTheme'
 *
 * function ThemeToggle() {
 *   const { theme, setTheme, resolvedTheme } = useTheme()
 *
 *   const handleToggle = () => {
 *     if (theme === 'dark') {
 *       setTheme('light')
 *     } else if (theme === 'light') {
 *       setTheme('system')
 *     } else {
 *       setTheme('dark')
 *     }
 *   }
 *
 *   return (
 *     <button onClick={handleToggle}>
 *       현재: {resolvedTheme} 모드
 *     </button>
 *   )
 * }
 * ```
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { ThemeContextType } from '../types/theme';

/**
 * 테마 커스텀 훅
 *
 * 테마 컨텍스트에서 상태와 함수를 가져와 반환합니다.
 * ThemeProvider 컴포넌트 내부에서만 사용 가능합니다.
 *
 * @returns {ThemeContextType} 테마 관련 상태와 함수들
 * @throws {Error} ThemeProvider 외부에서 사용 시 에러 발생
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { theme, setTheme, resolvedTheme, systemPrefersDark } = useTheme()
 *
 *   return (
 *     <div className={`p-4 ${resolvedTheme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
 *       <h1>현재 테마: {theme}</h1>
 *       <p>실제 적용된 테마: {resolvedTheme}</p>
 *       <p>시스템 다크모드: {systemPrefersDark ? '활성화' : '비활성화'}</p>
 *
 *       <button onClick={() => setTheme('light')}>라이트 모드</button>
 *       <button onClick={() => setTheme('dark')}>다크 모드</button>
 *       <button onClick={() => setTheme('system')}>시스템 설정</button>
 *     </div>
 *   )
 * }
 * ```
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  // 컨텍스트가 제공되지 않은 경우 에러 발생
  if (context === undefined) {
    const errorMessage =
      'useTheme 훅은 ThemeProvider 컴포넌트 내부에서만 사용할 수 있습니다.';
    console.error('❌ 테마 훅 사용 오류:', errorMessage);
    console.error('💡 해결 방법: 컴포넌트를 ThemeProvider로 감싸주세요.');
    console.error('💡 예시:');
    console.error(`
      <ThemeProvider>
        <YourComponent />
      </ThemeProvider>
    `);

    throw new Error(errorMessage);
  }

  // 디버깅을 위한 로그 (개발 환경에서만)
  if (import.meta.env.DEV) {
    console.log('🎨 테마 훅 호출:', {
      theme: context.theme,
      resolvedTheme: context.resolvedTheme,
      systemPrefersDark: context.systemPrefersDark,
    });
  }

  return context;
}

/**
 * 테마 관련 유틸리티 함수들
 */
export const themeUtils = {
  /**
   * 현재 테마가 다크 모드인지 확인
   *
   * @param resolvedTheme - 실제 적용된 테마
   * @returns 다크 모드 여부
   */
  isDark: (resolvedTheme: string): boolean => resolvedTheme === 'dark',

  /**
   * 현재 테마가 라이트 모드인지 확인
   *
   * @param resolvedTheme - 실제 적용된 테마
   * @returns 라이트 모드 여부
   */
  isLight: (resolvedTheme: string): boolean => resolvedTheme === 'light',

  /**
   * 테마에 따른 클래스명 반환
   *
   * @param lightClass - 라이트 모드 클래스
   * @param darkClass - 다크 모드 클래스
   * @param resolvedTheme - 실제 적용된 테마
   * @returns 적용할 클래스명
   */
  getThemeClass: (
    lightClass: string,
    darkClass: string,
    resolvedTheme: string,
  ): string => {
    return resolvedTheme === 'dark' ? darkClass : lightClass;
  },

  /**
   * 테마 표시 이름 가져오기
   *
   * @param theme - 테마 타입
   * @returns 한국어 테마 이름
   */
  getThemeDisplayName: (theme: string): string => {
    switch (theme) {
      case 'light':
        return '라이트 모드';
      case 'dark':
        return '다크 모드';
      case 'system':
        return '시스템 설정';
      default:
        return '알 수 없음';
    }
  },
};
