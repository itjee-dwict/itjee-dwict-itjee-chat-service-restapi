import { useState, useEffect } from 'react';
import type { User, UserRole, UserStatus } from '../types/user';

/**
 * 사용자 관리 훅
 * 
 * 사용자 목록 조회, 검색, 필터링 등의 기능을 제공합니다.
 */
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // TODO: API 호출로 실제 사용자 데이터 가져오기
      // const response = await userService.getAllUsers();
      // setUsers(response.data);
      
      // 임시 데이터
      const mockUsers: User[] = [
        {
          id: '1',
          username: 'admin',
          email: 'admin@example.com',
          full_name: '관리자',
          role: 'admin',
          status: 'active',
          is_verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2', 
          username: 'user1',
          email: 'user1@example.com',
          full_name: '일반 사용자',
          role: 'user',
          status: 'active',
          is_verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      
      setUsers(mockUsers);
      console.log('사용자 목록 로드 완료:', mockUsers);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '사용자 목록을 불러올 수 없습니다.';
      setError(errorMessage);
      console.error('사용자 목록 로드 실패:', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const searchUsers = (query: string): User[] => {
    if (!query.trim()) return users;
    
    return users.filter(user => 
      user.username.toLowerCase().includes(query.toLowerCase()) ||
      user.email.toLowerCase().includes(query.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(query.toLowerCase())
    );
  };

  const filterUsersByRole = (role: UserRole): User[] => {
    return users.filter(user => user.role === role);
  };

  const filterUsersByStatus = (status: UserStatus): User[] => {
    return users.filter(user => user.status === status);
  };

  const getUserById = (id: string): User | undefined => {
    return users.find(user => user.id === id);
  };

  return {
    users,
    isLoading,
    error,
    loadUsers,
    searchUsers,
    filterUsersByRole,
    filterUsersByStatus,
    getUserById
  };
}
