/**
 * 간단한 테마 토글 버튼 컴포넌트
 *
 * TypeScript 설정 문제를 피하기 위해 간단한 버전으로 구현
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

// 로컬 스토리지 키
const THEME_KEY = 'ai-chat-theme';

// 테마 설정을 위한 함수들
export const themeUtils = {
  // 현재 테마 가져오기
  getCurrentTheme: (): string => {
    return localStorage.getItem(THEME_KEY) || 'system';
  },

  // 테마 설정
  setTheme: (theme: string): void => {
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
  },

  // 시스템 다크모드 선호도 확인
  getSystemPreference: (): boolean => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  },

  // 테마 표시 이름
  getDisplayName: (theme: string): string => {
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
  },
};

// 테마 적용 함수
const applyTheme = (theme: string): void => {
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && themeUtils.getSystemPreference());

  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// 초기 테마 설정
const initTheme = (): void => {
  const savedTheme = themeUtils.getCurrentTheme();
  applyTheme(savedTheme);

  // 시스템 설정 변경 감지
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => {
      const currentTheme = themeUtils.getCurrentTheme();
      if (currentTheme === 'system') {
        applyTheme('system');
      }
    });
};

// 초기화 실행
initTheme();

// React 컴포넌트를 사용하지 않고 DOM 조작으로 구현
export const createThemeToggle = (containerId: string): void => {
  const container = document.getElementById(containerId);
  if (!container) return;

  const currentTheme = themeUtils.getCurrentTheme();

  // 버튼 HTML 생성
  container.innerHTML = `
    <button 
      id="theme-toggle-btn"
      class="
        inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border 
        border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 
        text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700
        focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors
      "
      title="테마 변경"
      aria-label="테마 토글"
    >
      <span id="theme-icon">${getThemeIcon(currentTheme)}</span>
      <span id="theme-text">${themeUtils.getDisplayName(currentTheme)}</span>
    </button>
  `;

  // 클릭 이벤트 추가
  const button = document.getElementById('theme-toggle-btn');
  if (button) {
    button.addEventListener('click', () => {
      const currentTheme = themeUtils.getCurrentTheme();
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

      themeUtils.setTheme(nextTheme);
      updateButtonContent(nextTheme);

      console.log('🎨 테마 변경:', currentTheme, '→', nextTheme);
    });
  }
};

// 버튼 내용 업데이트
const updateButtonContent = (theme: string): void => {
  const iconElement = document.getElementById('theme-icon');
  const textElement = document.getElementById('theme-text');

  if (iconElement) {
    iconElement.innerHTML = getThemeIcon(theme);
  }

  if (textElement) {
    textElement.textContent = themeUtils.getDisplayName(theme);
  }
};

// 테마별 아이콘 반환
const getThemeIcon = (theme: string): string => {
  switch (theme) {
    case 'light':
      return `
        <svg class="w-4 h-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      `;
    case 'dark':
      return `
        <svg class="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      `;
    case 'system':
      return `
        <svg class="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      `;
    default:
      return `
        <svg class="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      `;
  }
};
