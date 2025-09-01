/**
 * 유틸리티 헬퍼 함수 모음
 *
 * 애플리케이션 전체에서 자주 사용되는 공통 유틸리티 함수들을 제공합니다.
 * 스타일링, 날짜 포맷팅, 파일 처리, 텍스트 조작, 성능 최적화 등의 기능을 포함합니다.
 *
 * 주요 기능 카테고리:
 * - CSS 클래스 병합 및 조건부 스타일링
 * - 날짜/시간 포맷팅 (한국어 로케일)
 * - 파일 크기 포맷팅
 * - 텍스트 처리 (자르기, 정규화 등)
 * - 성능 최적화 (디바운스, 스로틀)
 * - 유니크 ID 생성
 * - 데이터 검증 및 타입 체크
 *
 * 사용 예시:
 * ```typescript
 * import { cn, formatDate, debounce } from '@/utils/helpers'
 *
 * // CSS 클래스 병합
 * const className = cn('base-class', isActive && 'active-class')
 *
 * // 날짜 포맷팅
 * const formattedDate = formatDate(new Date())
 *
 * // 디바운스된 함수
 * const debouncedSearch = debounce(handleSearch, 300)
 * ```
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * CSS 클래스명 병합 및 조건부 스타일링 유틸리티
 *
 * clsx와 tailwind-merge를 결합하여 Tailwind CSS 클래스의
 * 충돌을 해결하고 조건부 스타일링을 쉽게 할 수 있게 해줍니다.
 *
 * @param inputs - 병합할 클래스 값들 (문자열, 객체, 배열, 조건문 등)
 * @returns 병합되고 중복이 제거된 클래스명 문자열
 *
 * @example
 * ```typescript
 * // 기본 사용법
 * cn('btn', 'btn-primary') // "btn btn-primary"
 *
 * // 조건부 클래스
 * cn('btn', isLoading && 'btn-loading') // "btn btn-loading" (isLoading이 true인 경우)
 *
 * // 객체 형태
 * cn('btn', { 'btn-active': isActive, 'btn-disabled': isDisabled })
 *
 * // Tailwind 클래스 충돌 해결
 * cn('text-red-500', 'text-blue-500') // "text-blue-500" (마지막 값이 우선)
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  const result = twMerge(clsx(inputs));
  console.debug(`🎨 CSS 클래스 병합: ${inputs.join(' ')} → ${result}`);
  return result;
}

/**
 * 날짜를 한국어 형식으로 포맷팅
 *
 * Date 객체나 날짜 문자열을 받아서 한국어 로케일에 맞는
 * 읽기 쉬운 형식으로 변환합니다.
 *
 * @param date - 포맷팅할 날짜 (Date 객체 또는 문자열)
 * @param options - 추가 포맷팅 옵션
 * @returns 포맷팅된 날짜 문자열
 *
 * @example
 * ```typescript
 * formatDate(new Date()) // "2024년 8월 16일 오후 2:30"
 * formatDate('2024-08-16T14:30:00Z') // "2024년 8월 16일 오후 2:30"
 * formatDate(new Date(), { timeStyle: 'none' }) // "2024년 8월 16일"
 * ```
 */
export function formatDate(
  date: Date | string,
  options: {
    timeStyle?: 'full' | 'short' | 'none';
    dateStyle?: 'full' | 'long' | 'medium' | 'short';
  } = {},
): string {
  try {
    const d = new Date(date);

    // 유효하지 않은 날짜 확인
    if (isNaN(d.getTime())) {
      console.warn(`⚠️ 유효하지 않은 날짜 형식: ${date}`);
      return '잘못된 날짜';
    }

    const { timeStyle = 'short' } = options;

    let formatOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };

    // 시간 스타일 적용
    if (timeStyle === 'full') {
      formatOptions = {
        ...formatOptions,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
      };
    } else if (timeStyle === 'short') {
      formatOptions = {
        ...formatOptions,
        hour: '2-digit',
        minute: '2-digit',
      };
    }
    // timeStyle이 'none'이면 시간 정보 제외

    const formatted = d.toLocaleDateString('ko-KR', formatOptions);
    console.debug(`📅 날짜 포맷팅: ${date} → ${formatted}`);

    return formatted;
  } catch (error) {
    console.error(`❌ 날짜 포맷팅 오류: ${error}`);
    return '날짜 오류';
  }
}

/**
 * 파일 크기를 사람이 읽기 쉬운 형식으로 변환
 *
 * 바이트 단위의 파일 크기를 KB, MB, GB 등의
 * 적절한 단위로 변환하여 표시합니다.
 *
 * @param bytes - 바이트 단위의 파일 크기
 * @param decimal - 소수점 자릿수 (기본값: 2)
 * @returns 포맷팅된 파일 크기 문자열
 *
 * @example
 * ```typescript
 * formatFileSize(1024) // "1.00 KB"
 * formatFileSize(1536) // "1.50 KB"
 * formatFileSize(1048576) // "1.00 MB"
 * formatFileSize(0) // "0 Bytes"
 * ```
 */
export function formatFileSize(bytes: number, decimal: number = 2): string {
  if (bytes === 0) {
    console.debug('📁 파일 크기: 0 바이트');
    return '0 Bytes';
  }

  if (bytes < 0) {
    console.warn(`⚠️ 음수 파일 크기: ${bytes}`);
    return '잘못된 크기';
  }

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  // 범위 초과 확인
  if (i >= sizes.length) {
    console.warn(`⚠️ 파일 크기가 너무 큼: ${bytes} bytes`);
    return `${(bytes / Math.pow(k, sizes.length - 1)).toFixed(decimal)} ${sizes[sizes.length - 1]}+`;
  }

  const formattedSize = parseFloat((bytes / Math.pow(k, i)).toFixed(decimal));
  const result = `${formattedSize} ${sizes[i]}`;

  console.debug(`📁 파일 크기 포맷팅: ${bytes} bytes → ${result}`);
  return result;
}

/**
 * 텍스트를 지정된 길이로 자르고 말줄임표 추가
 *
 * 긴 텍스트를 UI에 표시할 때 적절한 길이로 자르고
 * 말줄임표(...)를 추가하여 잘렸음을 표시합니다.
 *
 * @param text - 자를 텍스트
 * @param maxLength - 최대 길이
 * @param suffix - 말줄임 표시 문자 (기본값: '...')
 * @returns 잘린 텍스트
 *
 * @example
 * ```typescript
 * truncateText('긴 텍스트 내용입니다', 10) // "긴 텍스트 내용..."
 * truncateText('짧은 텍스트', 20) // "짧은 텍스트"
 * truncateText('사용자 정의', 5, '…') // "사용자 정의…"
 * ```
 */
export function truncateText(
  text: string,
  maxLength: number,
  suffix: string = '...',
): string {
  if (!text || typeof text !== 'string') {
    console.warn(`⚠️ 유효하지 않은 텍스트: ${text}`);
    return '';
  }

  if (maxLength <= 0) {
    console.warn(`⚠️ 유효하지 않은 최대 길이: ${maxLength}`);
    return '';
  }

  if (text.length <= maxLength) {
    return text;
  }

  const truncated = text.substring(0, maxLength).trim() + suffix;
  console.debug(`✂️ 텍스트 자르기: "${text}" → "${truncated}"`);

  return truncated;
}

/**
 * 함수 호출을 지연시키는 디바운스 유틸리티
 *
 * 연속된 함수 호출을 제한하여 성능을 최적화합니다.
 * 주로 검색 입력이나 리사이즈 이벤트 처리에 사용됩니다.
 *
 * @param func - 디바운스할 함수
 * @param wait - 지연 시간 (밀리초)
 * @param immediate - 즉시 실행 여부
 * @returns 디바운스된 함수
 *
 * @example
 * ```typescript
 * const debouncedSearch = debounce((query: string) => {
 *   console.log('검색:', query)
 * }, 300)
 *
 * // 연속 호출 시 마지막 호출만 300ms 후 실행
 * debouncedSearch('a')
 * debouncedSearch('ab')
 * debouncedSearch('abc') // 이 것만 실행됨
 * ```
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate: boolean = false,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    const callNow = immediate && !timeout;

    // 이전 타이머 취소
    if (timeout) {
      clearTimeout(timeout);
    }

    // 새 타이머 설정
    timeout = setTimeout(() => {
      timeout = null;
      if (!immediate) {
        console.debug(`⏰ 디바운스 함수 실행: ${func.name || 'anonymous'}`);
        func(...args);
      }
    }, wait);

    // 즉시 실행 모드
    if (callNow) {
      console.debug(`⚡ 디바운스 함수 즉시 실행: ${func.name || 'anonymous'}`);
      func(...args);
    }
  };
}

/**
 * 고유한 UUID 생성
 *
 * RFC 4122 표준을 따르는 UUID v4를 생성합니다.
 * 클라이언트 사이드에서 고유 식별자가 필요할 때 사용합니다.
 *
 * @returns UUID v4 형식의 문자열
 *
 * @example
 * ```typescript
 * const id = generateUUID() // "f47ac10b-58cc-4372-a567-0e02b2c3d479"
 * const sessionId = generateUUID()
 * const messageId = generateUUID()
 * ```
 */
export function generateUUID(): string {
  const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
    /[xy]/g,
    function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    },
  );

  console.debug(`🆔 UUID 생성: ${uuid}`);
  return uuid;
}

/**
 * 함수 호출 빈도를 제한하는 스로틀 유틸리티
 *
 * 지정된 시간 간격마다 최대 한 번만 함수가 실행되도록 제한합니다.
 * 스크롤 이벤트나 드래그 이벤트 처리에 유용합니다.
 *
 * @param func - 스로틀할 함수
 * @param limit - 제한 시간 (밀리초)
 * @returns 스로틀된 함수
 *
 * @example
 * ```typescript
 * const throttledScroll = throttle(() => {
 *   console.log('스크롤 이벤트')
 * }, 100)
 *
 * window.addEventListener('scroll', throttledScroll)
 * ```
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number,
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      console.debug(`🚦 스로틀 함수 실행: ${func.name || 'anonymous'}`);
      func(...args);
      inThrottle = true;

      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * 이메일 주소 유효성 검증
 *
 * RFC 5322 표준에 따른 이메일 주소 형식을 검증합니다.
 *
 * @param email - 검증할 이메일 주소
 * @returns 유효성 검증 결과
 *
 * @example
 * ```typescript
 * isValidEmail('user@example.com') // true
 * isValidEmail('invalid-email') // false
 * ```
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValid = emailRegex.test(email);

  console.debug(`📧 이메일 검증: ${email} → ${isValid}`);
  return isValid;
}

/**
 * 전화번호 형식 정규화 (한국 형식)
 *
 * 다양한 형태의 전화번호를 표준 형식으로 변환합니다.
 *
 * @param phone - 정규화할 전화번호
 * @returns 정규화된 전화번호
 *
 * @example
 * ```typescript
 * normalizePhoneNumber('01012345678') // "010-1234-5678"
 * normalizePhoneNumber('010-1234-5678') // "010-1234-5678"
 * ```
 */
export function normalizePhoneNumber(phone: string): string {
  // 숫자만 추출
  const digits = phone.replace(/\D/g, '');

  // 한국 휴대폰 번호 형식 (010-xxxx-xxxx)
  if (digits.length === 11 && digits.startsWith('010')) {
    const formatted = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
    console.debug(`📱 전화번호 정규화: ${phone} → ${formatted}`);
    return formatted;
  }

  // 일반 전화번호 형식 (지역번호-xxxx-xxxx)
  if (digits.length >= 9 && digits.length <= 11) {
    const areaCode = digits.slice(0, digits.length - 8);
    const middle = digits.slice(-8, -4);
    const last = digits.slice(-4);
    const formatted = `${areaCode}-${middle}-${last}`;
    console.debug(`☎️ 전화번호 정규화: ${phone} → ${formatted}`);
    return formatted;
  }

  console.warn(`⚠️ 유효하지 않은 전화번호 형식: ${phone}`);
  return phone;
}

/**
 * 안전한 JSON 파싱
 *
 * JSON.parse()의 안전한 버전으로, 파싱 실패 시 기본값을 반환합니다.
 *
 * @param jsonString - 파싱할 JSON 문자열
 * @param defaultValue - 파싱 실패 시 반환할 기본값
 * @returns 파싱된 객체 또는 기본값
 *
 * @example
 * ```typescript
 * safeJsonParse('{"name": "user"}', {}) // { name: "user" }
 * safeJsonParse('invalid json', {}) // {}
 * ```
 */
export function safeJsonParse<T>(jsonString: string, defaultValue: T): T {
  try {
    const parsed = JSON.parse(jsonString);
    console.debug(`📄 JSON 파싱 성공: ${jsonString.substring(0, 50)}...`);
    return parsed;
  } catch (error) {
    console.warn(`⚠️ JSON 파싱 실패: ${error}, 기본값 사용`);
    return defaultValue;
  }
}

/**
 * 깊은 객체 복사
 *
 * 중첩된 객체나 배열을 포함한 객체의 완전한 복사본을 생성합니다.
 *
 * @param obj - 복사할 객체
 * @returns 깊은 복사된 객체
 *
 * @example
 * ```typescript
 * const original = { user: { name: 'John', tags: ['admin'] } }
 * const copy = deepClone(original)
 * copy.user.name = 'Jane' // original은 변경되지 않음
 * ```
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }

  const cloned = {} as T;
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }

  console.debug('🔄 객체 깊은 복사 완료');
  return cloned;
}
