/**
 * 테마 관리 컨텍스트
 *
 * 애플리케이션 전체에서 테마 상태를 관리하고 공유하기 위한 React Context입니다.
 * 다크모드, 라이트모드, 시스템 설정 따름 기능을 제공합니다.
 *
 * 주요 기능:
 * - 테마 상태 관리 (light/dark/system)
 * - 로컬스토리지에 설정 저장
 * - 시스템 다크모드 설정 감지
 * - HTML class 자동 적용
 *
 * 사용 예시:
 * ```tsx
 * import { useTheme } from '@/hooks/useTheme'
 *
 * function MyComponent() {
 *   const { theme, setTheme, resolvedTheme } = useTheme()
 *
 *   return (
 *     <div className={resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-white'}>
 *       <button onClick={() => setTheme('dark')}>다크모드</button>
 *     </div>
 *   )
 * }
 * ```
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { createContext, useEffect, useState, ReactNode, useMemo } from 'react';
import {
  Theme,
  ResolvedTheme,
  ThemeContextType,
  THEME_STORAGE_KEY,
  DEFAULT_THEME,
} from '../types/theme';

/**
 * 테마 컨텍스트 정의
 *
 * 애플리케이션 전체에서 테마 관련 상태와 함수를 공유하기 위한 컨텍스트입니다.
 */
export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

/**
 * 테마 프로바이더 Props 인터페이스
 */
interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * 테마 프로바이더 컴포넌트
 *
 * 자식 컴포넌트들에게 테마 관련 상태와 함수를 제공합니다.
 * 애플리케이션 최상위에서 사용되어야 합니다.
 *
 * @param props - 프로바이더 props
 * @returns JSX.Element
 */
export function ThemeProvider({ children }: ThemeProviderProps): JSX.Element {
  // 테마 상태 관리
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(false);

  /**
   * 시스템 다크모드 설정 감지
   *
   * matchMedia API를 사용하여 사용자의 시스템 다크모드 설정을 감지합니다.
   */
  useEffect(() => {
    console.log('🎨 테마 시스템 초기화 시작');

    // 시스템 다크모드 설정 감지
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(mediaQuery.matches);

    console.log(
      '🌙 시스템 다크모드 설정:',
      mediaQuery.matches ? 'dark' : 'light',
    );

    // 시스템 설정 변경 감지 리스너
    const handleChange = (event: MediaQueryListEvent) => {
      console.log(
        '🔄 시스템 테마 설정 변경:',
        event.matches ? 'dark' : 'light',
      );
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    // 정리 함수
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      console.log('🧹 테마 시스템 리스너 정리 완료');
    };
  }, []);

  /**
   * 저장된 테마 설정 불러오기
   *
   * 애플리케이션 시작 시 로컬스토리지에서 이전에 저장된 테마 설정을 불러옵니다.
   */
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme;

      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        console.log('💾 저장된 테마 설정 불러오기:', savedTheme);
        setThemeState(savedTheme);
      } else {
        console.log('🎯 기본 테마 설정 사용:', DEFAULT_THEME);
        setThemeState(DEFAULT_THEME);
      }
    } catch (error) {
      console.warn('⚠️ 테마 설정 불러오기 실패:', error);
      setThemeState(DEFAULT_THEME);
    }
  }, []);

  /**
   * 실제 적용되는 테마 계산
   *
   * 'system' 설정인 경우 시스템 설정에 따라 실제 테마를 결정합니다.
   */
  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (theme === 'system') {
      return systemPrefersDark ? 'dark' : 'light';
    }
    return theme as ResolvedTheme;
  }, [theme, systemPrefersDark]);

  /**
   * HTML 클래스 적용
   *
   * Tailwind CSS의 다크모드 클래스를 HTML 요소에 적용/제거합니다.
   */
  useEffect(() => {
    const htmlElement = document.documentElement;

    if (resolvedTheme === 'dark') {
      htmlElement.classList.add('dark');
      console.log('🌙 다크모드 클래스 적용');
    } else {
      htmlElement.classList.remove('dark');
      console.log('☀️ 라이트모드 클래스 적용');
    }

    // 메타 테마 컬러 설정 (모바일 브라우저용)
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        'content',
        resolvedTheme === 'dark' ? '#1f2937' : '#ffffff',
      );
    }
  }, [resolvedTheme]);

  /**
   * 테마 변경 함수
   *
   * 새로운 테마를 설정하고 로컬스토리지에 저장합니다.
   *
   * @param newTheme - 설정할 테마
   */
  const setTheme = (newTheme: Theme): void => {
    console.log('🎨 테마 변경 요청:', newTheme);

    try {
      setThemeState(newTheme);
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      console.log('✅ 테마 변경 완료 및 저장:', newTheme);
    } catch (error) {
      console.error('❌ 테마 변경 실패:', error);
    }
  };

  // 컨텍스트 값 생성
  const contextValue: ThemeContextType = {
    theme,
    resolvedTheme,
    systemPrefersDark,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}
