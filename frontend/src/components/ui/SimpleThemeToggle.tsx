/**
 * 간단한 테마 토글 컴포넌트
 *
 * TypeScript 문제를 피하기 위해 간단한 버전으로 구현
 * DOM 조작을 통해 테마를 관리합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { useEffect, useRef } from 'react';

interface SimpleThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function SimpleThemeToggle({
  compact = false,
  className = '',
}: SimpleThemeToggleProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const THEME_KEY = 'ai-chat-theme';

    // 테마 유틸리티 함수들
    const getCurrentTheme = () => localStorage.getItem(THEME_KEY) || 'system';
    const getSystemPreference = () =>
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const getDisplayName = (theme: string) => {
      switch (theme) {
        case 'light':
          return '라이트';
        case 'dark':
          return '다크';
        case 'system':
          return '시스템';
        default:
          return '시스템';
      }
    };

    const applyTheme = (theme: string) => {
      const isDark =
        theme === 'dark' || (theme === 'system' && getSystemPreference());

      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // 메타 테마 컬러 업데이트
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', isDark ? '#1f2937' : '#3b82f6');
      }
    };

    const setTheme = (theme: string) => {
      localStorage.setItem(THEME_KEY, theme);
      applyTheme(theme);
      updateButton();
    };

    const getThemeIcon = (theme: string) => {
      const size = compact ? 'w-4 h-4' : 'w-5 h-5';

      switch (theme) {
        case 'light':
          return `
            <svg class="${size} text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          `;
        case 'dark':
          return `
            <svg class="${size} text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          `;
        case 'system':
          return `
            <svg class="${size} text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          `;
        default:
          return `
            <svg class="${size} text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          `;
      }
    };

    const updateButton = () => {
      const currentTheme = getCurrentTheme();
      const button = container.querySelector('button');
      const icon = container.querySelector('#theme-icon');
      const text = container.querySelector('#theme-text');

      if (icon) {
        icon.innerHTML = getThemeIcon(currentTheme);
      }

      if (text) {
        text.textContent = getDisplayName(currentTheme);
      }

      if (button) {
        button.title = `테마 변경 - 현재: ${getDisplayName(currentTheme)} 모드`;
      }
    };

    const handleClick = () => {
      const currentTheme = getCurrentTheme();
      let nextTheme: string;

      switch (currentTheme) {
        case 'light':
          nextTheme = 'dark';
          break;
        case 'dark':
          nextTheme = 'system';
          break;
        case 'system':
          nextTheme = 'light';
          break;
        default:
          nextTheme = 'light';
      }

      setTheme(nextTheme);
      console.log('🎨 테마 변경:', currentTheme, '→', nextTheme);
    };

    // 버튼 생성
    const currentTheme = getCurrentTheme();
    const sizeClasses = compact ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm';

    container.innerHTML = `
      <button 
        class="
          inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600
          bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700
          text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white
          transition-all duration-200 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800
          active:scale-95 ${sizeClasses} ${className}
        "
        title="테마 변경 - 현재: ${getDisplayName(currentTheme)} 모드"
        aria-label="테마 토글 버튼"
        type="button"
      >
        <span id="theme-icon" class="flex-shrink-0">
          ${getThemeIcon(currentTheme)}
        </span>
        ${
          !compact
            ? `
          <span id="theme-text" class="font-medium whitespace-nowrap">
            ${getDisplayName(currentTheme)}
          </span>
        `
            : ''
        }
      </button>
    `;

    // 클릭 이벤트 추가
    const button = container.querySelector('button');
    if (button) {
      button.addEventListener('click', handleClick);
    }

    // 시스템 설정 변경 감지
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = () => {
      const currentTheme = getCurrentTheme();
      if (currentTheme === 'system') {
        applyTheme('system');
        updateButton();
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);

    // 정리 함수
    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
      if (button) {
        button.removeEventListener('click', handleClick);
      }
    };
  }, [compact, className]);

  return (
    <div ref={containerRef} className="theme-toggle-container">
      {/* 버튼이 동적으로 생성됩니다 */}
    </div>
  );
}
