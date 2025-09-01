import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 클래스명을 조건부로 결합하고 중복을 제거하는 유틸리티 함수
 * 
 * @param inputs - 클래스명들
 * @returns 병합된 클래스명
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default cn;
