/**
 * 범용 입력 필드 컴포넌트
 *
 * 라벨, 에러 메시지, 도움말 텍스트를 지원하는 재사용 가능한 입력 컴포넌트입니다.
 * 완전한 접근성을 지원하며, 다양한 입력 타입을 처리할 수 있습니다.
 *
 * 주요 기능:
 * - 라벨과 입력 필드 자동 연결 (접근성)
 * - 에러 상태 시각적 표시 및 메시지
 * - 도움말 텍스트 표시
 * - 포커스 스타일링 및 키보드 네비게이션
 * - 모든 HTML input 속성 지원
 * - ref 전달 지원 (forwardRef)
 *
 * 사용 예시:
 * ```tsx
 * <Input
 *   label="이메일 주소"
 *   type="email"
 *   placeholder="user@example.com"
 *   helperText="로그인에 사용할 이메일을 입력하세요"
 *   error={emailError}
 *   value={email}
 *   onChange={handleEmailChange}
 * />
 * ```
 *
 * 접근성 특징:
 * - 라벨과 입력 필드 자동 연결 (htmlFor)
 * - ARIA 속성을 통한 에러 상태 전달
 * - 키보드 네비게이션 완전 지원
 * - 스크린 리더 친화적
 */

import React, { forwardRef, useId } from 'react';
import { cn } from '@/utils/helpers';

/**
 * 입력 필드 컴포넌트 Props 인터페이스
 *
 * HTML input 요소의 모든 속성을 상속받으며,
 * 추가적인 UI 요소들을 위한 속성을 제공합니다.
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** 입력 필드 라벨 텍스트 */
  label?: string;

  /** 에러 메시지 (표시 시 빨간색 스타일 적용) */
  error?: string;

  /** 도움말 텍스트 (에러가 없을 때만 표시) */
  helperText?: string;

  /** 입력 필드 전체를 감싸는 컨테이너의 CSS 클래스 */
  containerClassName?: string;
}

/**
 * 입력 필드 컴포넌트
 *
 * forwardRef를 사용하여 ref를 input 요소에 전달할 수 있습니다.
 * 접근성을 위해 라벨과 입력 필드를 자동으로 연결하고,
 * 에러 상태를 적절히 표시합니다.
 *
 * @param className - input 요소에 적용할 CSS 클래스
 * @param label - 라벨 텍스트
 * @param error - 에러 메시지
 * @param helperText - 도움말 텍스트
 * @param type - input 타입 (기본값: 'text')
 * @param containerClassName - 컨테이너 CSS 클래스
 * @param props - 기타 HTML input 속성들
 * @param ref - input 요소에 전달할 ref
 * @returns 완전한 입력 필드 UI 요소
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      type = 'text',
      containerClassName,
      id,
      ...props
    },
    ref,
  ) => {
    // 고유한 ID 생성 (접근성을 위한 라벨-입력 필드 연결)
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    console.debug(
      `📝 Input 렌더링 - label: ${label}, type: ${type}, hasError: ${!!error}`,
    );

    return (
      <div className={cn('w-full', containerClassName)}>
        {/* 라벨 렌더링 (있는 경우) */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-gray-300"
          >
            {label}
            {/* 필수 필드 표시 */}
            {props.required && (
              <span className="text-red-500 ml-1" aria-label="필수 입력">
                *
              </span>
            )}
          </label>
        )}

        {/* 입력 필드 */}
        <input
          id={inputId}
          type={type}
          className={cn(
            // 기본 스타일
            'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm',
            'ring-offset-white placeholder:text-gray-400',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'transition-colors duration-200',

            // 파일 업로드 스타일
            'file:border-0 file:bg-transparent file:text-sm file:font-medium',

            // 다크 모드 지원
            'dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100',
            'dark:placeholder:text-gray-500 dark:ring-offset-gray-900',

            // 일반 상태 (에러 없음)
            !error && [
              'border-gray-300 focus-visible:ring-blue-500',
              'dark:border-gray-600 dark:focus-visible:ring-blue-400',
            ],

            // 에러 상태
            error && [
              'border-red-500 focus-visible:ring-red-500',
              'dark:border-red-400 dark:focus-visible:ring-red-400',
            ],

            className,
          )}
          ref={ref}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={cn(
            error && errorId,
            helperText && !error && helperId,
          )}
          {...props}
        />

        {/* 에러 메시지 */}
        {error && (
          <p
            id={errorId}
            className="mt-1.5 text-sm text-red-600 dark:text-red-400 flex items-center"
            role="alert"
          >
            {/* 에러 아이콘 */}
            <svg
              className="w-4 h-4 mr-1.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        )}

        {/* 도움말 텍스트 (에러가 없을 때만 표시) */}
        {helperText && !error && (
          <p
            id={helperId}
            className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 flex items-center"
          >
            {/* 정보 아이콘 */}
            <svg
              className="w-4 h-4 mr-1.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

// 디스플레이 이름 설정 (개발 도구에서 컴포넌트 식별용)
Input.displayName = 'Input';

// 기본 내보내기
export default Input;

/**
 * 명명된 내보내기 (선택적)
 *
 * 다른 컴포넌트에서 명명된 import로 사용할 수 있습니다:
 * import { Input } from '@/components/ui/Input'
 */
export { Input };
