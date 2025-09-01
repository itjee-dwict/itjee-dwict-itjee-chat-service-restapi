/**
 * 범용 버튼 컴포넌트
 *
 * 다양한 스타일과 크기를 지원하는 재사용 가능한 버튼 컴포넌트입니다.
 * Tailwind CSS를 사용하여 스타일링되며, 로딩 상태와 비활성화 상태를 지원합니다.
 *
 * 주요 기능:
 * -  // 로딩이나 disabled 상태에서 버튼 비활성화
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      className={clsx(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      disabled={isDisabled}
      aria-busy={isLoading ? 'true' : 'false'}
      aria-disabled={isDisabled ? 'true' : 'false'}
      {...props}
    >mary, secondary, danger, ghost)
 * - 3가지 크기 (sm, md, lg)
 * - 로딩 스피너 내장
 * - 완전한 접근성 지원 (포커스 링, 키보드 네비게이션)
 * - 모든 HTML button 속성 지원
 *
 * 사용 예시:
 * ```tsx
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   저장
 * </Button>
 *
 * <Button variant="danger" isLoading={saving} disabled={!canSave}>
 *   삭제
 * </Button>
 * ```
 *
 * 스타일 가이드:
 * - primary: 주요 액션 (저장, 확인, 제출 등)
 * - secondary: 보조 액션 (취소, 뒤로가기 등)
 * - danger: 위험한 액션 (삭제, 제거 등)
 * - ghost: 텍스트만 있는 버튼 (링크형 버튼)
 */

import React from 'react';
import { clsx } from 'clsx';

/**
 * 버튼 컴포넌트 Props 인터페이스
 *
 * HTML button 요소의 모든 속성을 상속받으며,
 * 추가적인 스타일링과 상태 관리 속성을 제공합니다.
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 버튼의 시각적 스타일 변형 */
  variant?: 'default' | 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';

  /** 버튼의 크기 */
  size?: 'sm' | 'md' | 'lg';

  /** 로딩 상태 표시 여부 (로딩 시 스피너 표시) */
  isLoading?: boolean;

  /** 버튼 내부 콘텐츠 (텍스트, 아이콘 등) */
  children: React.ReactNode;
}

/**
 * 버튼 컴포넌트
 *
 * @param variant - 버튼 스타일 (기본값: 'primary')
 * @param size - 버튼 크기 (기본값: 'md')
 * @param isLoading - 로딩 상태 (기본값: false)
 * @param className - 추가 CSS 클래스
 * @param children - 버튼 내용
 * @param disabled - 비활성화 상태
 * @param props - 기타 HTML button 속성들
 * @returns 스타일이 적용된 버튼 요소
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  children,
  disabled,
  ...props
// eslint-disable-next-line @typescript-eslint/no-unused-vars
}, ref) => {
  console.debug(
    `🔘 Button 렌더링 - variant: ${variant}, size: ${size}, loading: ${isLoading}, ref: ${!!ref}`,
  );

  // 모든 버튼에 공통으로 적용되는 기본 스타일
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-colors ' +
    'focus:outline-none focus:ring-2 focus:ring-offset-2 ' +
    'disabled:opacity-50 disabled:cursor-not-allowed ' +
    'select-none transform active:scale-95 transition-transform';

  // 버튼 변형별 스타일 정의
  const variantStyles = {
    // 기본 버튼 (회색 계열)
    default:
      'bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-500 ' +
      'border border-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600',

    // 주요 액션용 버튼 (파란색 계열)
    primary:
      'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 ' +
      'shadow-sm hover:shadow-md dark:bg-blue-700 dark:hover:bg-blue-800',

    // 보조 액션용 버튼 (회색 계열)
    secondary:
      'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 ' +
      'border border-gray-300 dark:bg-gray-600 dark:text-gray-100 dark:hover:bg-gray-700',

    // 위험한 액션용 버튼 (빨간색 계열)
    danger:
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 ' +
      'shadow-sm hover:shadow-md dark:bg-red-700 dark:hover:bg-red-800',

    // 텍스트만 있는 버튼 (투명 배경)
    ghost:
      'text-gray-700 hover:bg-gray-100 focus:ring-gray-500 ' +
      'dark:text-gray-300 dark:hover:bg-gray-800',

    // 테두리만 있는 버튼 (아웃라인 스타일)
    outline:
      'bg-transparent text-gray-700 hover:bg-gray-50 focus:ring-gray-500 ' +
      'border-2 border-gray-300 hover:border-gray-400 ' +
      'dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-800 dark:hover:border-gray-500',
  };

  // 버튼 크기별 스타일 정의
  const sizeStyles = {
    // 작은 버튼 (아이콘 버튼, 보조 액션용)
    sm: 'px-3 py-1.5 text-sm h-8 min-w-[2rem]',

    // 중간 버튼 (기본 크기, 대부분의 용도)
    md: 'px-4 py-2 text-base h-10 min-w-[2.5rem]',

    // 큰 버튼 (주요 액션, 랜딩 페이지용)
    lg: 'px-6 py-3 text-lg h-12 min-w-[3rem]',
  };

  // 로딩 상태이거나 disabled일 때 비활성화
  const isDisabled = disabled || isLoading;

  return (
    <button
      className={clsx(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
      {...props}
    >
      {/* 로딩 상태일 때 스피너 표시 */}
      {isLoading && (
        <svg
          className="animate-spin -ml-1 mr-3 h-5 w-5 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true" // 스크린 리더에서 숨김
        >
          {/* 스피너 외곽 원 */}
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* 스피너 회전 부분 */}
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}

      {/* 버튼 텍스트/콘텐츠 */}
      <span className={isLoading ? 'opacity-75' : ''}>{children}</span>
    </button>
  );
});

// 컴포넌트에 displayName 설정 (React DevTools에서 식별을 위해)
Button.displayName = 'Button';

// 기본 내보내기
export default Button;
