/**
 * 테마 토글 컴포넌트
 *
 * 사용자가 라이트/다크/시스템 테마를 선택할 수 있는 토글 버튼 컴포넌트입니다.
 * 헤더나 설정 페이지에서 사용할 수 있도록 설계되었습니다.
 *
 * 주요 기능:
 * - 3가지 테마 모드 순환 토글 (light → dark → system → light)
 * - 현재 테마 상태 시각적 표시
 * - 아이콘과 텍스트로 직관적인 UI 제공
 * - 접근성 지원 (키보드 네비게이션, 스크린 리더)
 * - 부드러운 애니메이션 효과
 *
 * 사용 예시:
 * ```tsx
 * import { ThemeToggle } from '@/components/ui/ThemeToggle'
 *
 * function Header() {
 *   return (
 *     <header>
 *       <nav>
 *         <ThemeToggle />
 *       </nav>
 *     </header>
 *   )
 * }
 * ```
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { useTheme, themeUtils } from '../../hooks/useTheme';
import { Theme } from '../../types/theme';

/**
 * 태양 아이콘 (라이트 모드)
 */
const SunIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

/**
 * 달 아이콘 (다크 모드)
 */
const MoonIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
    />
  </svg>
);

/**
 * 모니터 아이콘 (시스템 설정)
 */
const ComputerIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

/**
 * 테마 토글 컴포넌트 Props
 */
interface ThemeToggleProps {
  /** 컴팩트 모드 (아이콘만 표시) */
  compact?: boolean;
  /** 추가 CSS 클래스 */
  className?: string;
  /** 버튼 크기 */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * 테마 토글 컴포넌트
 *
 * 라이트/다크/시스템 테마를 순환하며 선택할 수 있는 토글 버튼입니다.
 *
 * @param props - 컴포넌트 props
 * @returns JSX.Element
 */
export function ThemeToggle({
  compact = false,
  className = '',
  size = 'md',
}: ThemeToggleProps): JSX.Element {
  const { theme, setTheme, resolvedTheme } = useTheme();

  /**
   * 다음 테마로 전환하는 함수
   * light → dark → system → light 순으로 순환
   */
  const handleToggle = (): void => {
    console.log('🎨 테마 토글 클릭, 현재 테마:', theme);

    let nextTheme: Theme;

    switch (theme) {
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

    console.log('🔄 테마 변경:', theme, '→', nextTheme);
    setTheme(nextTheme);
  };

  /**
   * 현재 테마에 맞는 아이콘 컴포넌트 반환
   */
  const getThemeIcon = (): JSX.Element => {
    const iconSize = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
    }[size];

    switch (theme) {
      case 'light':
        return (
          <SunIcon
            className={`${iconSize} text-yellow-500`}
            aria-hidden="true"
          />
        );
      case 'dark':
        return (
          <MoonIcon
            className={`${iconSize} text-blue-400`}
            aria-hidden="true"
          />
        );
      case 'system':
        return (
          <ComputerIcon
            className={`${iconSize} text-gray-500 dark:text-gray-400`}
            aria-hidden="true"
          />
        );
      default:
        return (
          <SunIcon
            className={`${iconSize} text-yellow-500`}
            aria-hidden="true"
          />
        );
    }
  };

  /**
   * 버튼 크기에 따른 스타일 클래스
   */
  const getSizeClasses = (): string => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs';
      case 'md':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-4 py-2 text-base';
      default:
        return 'px-3 py-2 text-sm';
    }
  };

  /**
   * 현재 테마 상태 설명 (접근성용)
   */
  const getThemeDescription = (): string => {
    const themeName = themeUtils.getThemeDisplayName(theme);
    const resolvedThemeName = themeUtils.getThemeDisplayName(resolvedTheme);

    if (theme === 'system') {
      return `현재 ${themeName} (실제: ${resolvedThemeName})`;
    }

    return `현재 ${themeName}`;
  };

  return (
    <button
      onClick={handleToggle}
      className={`
        inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600
        bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700
        text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white
        transition-all duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800
        active:scale-95
        ${getSizeClasses()}
        ${className}
      `}
      title={`테마 변경 - ${getThemeDescription()}`}
      aria-label={`테마 토글 버튼. ${getThemeDescription()}. 클릭하여 다음 테마로 변경.`}
      type="button"
    >
      {/* 테마 아이콘 */}
      <span className="flex-shrink-0">{getThemeIcon()}</span>

      {/* 테마 텍스트 (compact 모드가 아닐 때만 표시) */}
      {!compact && (
        <span className="font-medium whitespace-nowrap">
          {themeUtils.getThemeDisplayName(theme)}
        </span>
      )}

      {/* 시스템 모드일 때 실제 적용된 테마 표시 */}
      {!compact && theme === 'system' && (
        <span className="text-xs opacity-75 ml-1">
          ({themeUtils.getThemeDisplayName(resolvedTheme)})
        </span>
      )}
    </button>
  );
}

/**
 * 드롭다운 형태의 테마 선택기 컴포넌트
 *
 * 더 명시적인 테마 선택을 원할 때 사용할 수 있는 대안 컴포넌트입니다.
 */
export function ThemeSelector(): JSX.Element {
  const { theme, setTheme } = useTheme();

  const themes: { value: Theme; label: string; icon: JSX.Element }[] = [
    {
      value: 'light',
      label: '라이트 모드',
      icon: <SunIcon className="h-4 w-4 text-yellow-500" />,
    },
    {
      value: 'dark',
      label: '다크 모드',
      icon: <MoonIcon className="h-4 w-4 text-blue-400" />,
    },
    {
      value: 'system',
      label: '시스템 설정',
      icon: <ComputerIcon className="h-4 w-4 text-gray-500" />,
    },
  ];

  return (
    <div className="relative">
      <select
        value={theme}
        onChange={e => setTheme(e.target.value as Theme)}
        className="
          appearance-none rounded-lg border border-gray-300 dark:border-gray-600
          bg-white dark:bg-gray-800 px-3 py-2 pr-8
          text-gray-700 dark:text-gray-300
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          cursor-pointer
        "
        aria-label="테마 선택"
      >
        {themes.map(themeOption => (
          <option key={themeOption.value} value={themeOption.value}>
            {themeOption.label}
          </option>
        ))}
      </select>

      {/* 드롭다운 화살표 */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
        <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
        </svg>
      </div>
    </div>
  );
}
