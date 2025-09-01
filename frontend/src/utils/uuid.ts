// UUID 유효성 검사 함수 (ITJEE 가이드라인, 한글 주석)
// 모든 세션 관련 API 호출 전에 사용하세요.

/**
 * UUID v4 형식이 맞는지 검사합니다.
 * @param val 검사할 값
 * @returns 유효하면 true, 아니면 false
 */
export function isValidUUID(val: string | undefined | null): boolean {
  if (!val || typeof val !== "string") return false;
  // UUID v4 정규식 (간단 버전)
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
}
