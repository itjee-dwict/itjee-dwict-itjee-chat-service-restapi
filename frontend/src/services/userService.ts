// 사용자 관리 API 연동 서비스 (실제 DB 연동)
// 모든 함수와 주석은 한국어로 작성합니다.
import { apiClient } from './api';
import { API_ENDPOINTS } from '../types/api';
import { User } from '../types/user';

// 사용자 목록 조회 (관리자 권한 필요)
export async function getUsers(): Promise<User[]> {
  const res = await apiClient.get<User[]>(API_ENDPOINTS.USERS.LIST);
  if (!res.data) return [];
  return res.data;
}

// 사용자 단일 조회 (id)
export async function getUser(id: string): Promise<User> {
  const res = await apiClient.get<User>(`${API_ENDPOINTS.USERS.LIST}/${id}`);
  if (!res.data) throw new Error('사용자 정보를 찾을 수 없습니다.');
  return res.data;
}

// 사용자 생성
export async function createUser(user: Partial<User>): Promise<User> {
  const res = await apiClient.post<User>(API_ENDPOINTS.USERS.LIST, user);
  if (!res.data) throw new Error('사용자 생성 실패');
  return res.data;
}

// 사용자 수정
export async function updateUser(id: string, user: Partial<User>): Promise<User> {
  const res = await apiClient.put<User>(`${API_ENDPOINTS.USERS.LIST}/${id}`, user);
  if (!res.data) throw new Error('사용자 수정 실패');
  return res.data;
}

// 사용자 삭제
export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`${API_ENDPOINTS.USERS.LIST}/${id}`);
}
