import React, { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import type { Permission, UserRole, PermissionCheckResult } from '../types/permission';

/**
 * 권한 관리 훅
 * 
 * 사용자의 권한을 확인하고 관리하는 기능을 제공합니다.
 */
export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // 역할별 기본 권한 할당
      const rolePermissions = getRolePermissions(user.role || 'guest');
      
      // 사용자 개별 권한이 있다면 추가
      const userPermissions = (user.permissions as Permission[]) || [];
      
      // 중복 제거하여 최종 권한 목록 생성
      const allPermissions = Array.from(new Set([...rolePermissions, ...userPermissions]));
      
      setPermissions(allPermissions);
      setIsLoading(false);
      
      console.log('권한 로딩 완료:', { 
        userId: user.id, 
        role: user.role, 
        permissions: allPermissions 
      });
    } else {
      setPermissions([]);
      setIsLoading(false);
    }
  }, [user]);

  /**
   * 특정 권한을 보유하고 있는지 확인
   */
  const hasPermission = (permission: Permission): boolean => {
    const result = permissions.includes(permission);
    console.log(`권한 확인: ${permission} -> ${result ? '허용' : '거부'}`);
    return result;
  };

  /**
   * 여러 권한 중 하나라도 보유하고 있는지 확인
   */
  const hasAnyPermission = (permissionList: Permission[]): boolean => {
    const result = permissionList.some(permission => permissions.includes(permission));
    console.log(`권한 확인 (OR): ${permissionList.join(', ')} -> ${result ? '허용' : '거부'}`);
    return result;
  };

  /**
   * 모든 권한을 보유하고 있는지 확인
   */
  const hasAllPermissions = (permissionList: Permission[]): boolean => {
    const result = permissionList.every(permission => permissions.includes(permission));
    console.log(`권한 확인 (AND): ${permissionList.join(', ')} -> ${result ? '허용' : '거부'}`);
    return result;
  };

  /**
   * 권한 확인 결과를 상세하게 반환
   */
  const checkPermission = (permission: Permission): PermissionCheckResult => {
    const hasPermission = permissions.includes(permission);
    
    return {
      hasPermission,
      reason: hasPermission ? undefined : `'${permission}' 권한이 없습니다.`
    };
  };

  /**
   * 관리자 권한 확인
   */
  const isAdmin = (): boolean => {
    return user?.role === 'admin' || user?.role === 'super_admin' || hasPermission('admin.dashboard');
  };

  /**
   * 사용자 권한 확인
   */
  const isUser = (): boolean => {
    return user?.role === 'user' || user?.role === 'premium' || user?.role === 'admin' || user?.role === 'super_admin';
  };

  /**
   * 게스트 권한 확인
   */
  const isGuest = (): boolean => {
    return !user || user.role === 'guest';
  };

  /**
   * 사용자 역할 확인
   */
  const hasRole = (role: UserRole): boolean => {
    return user?.role === role;
  };

  /**
   * 현재 사용자 역할 반환
   */
  const getCurrentRole = (): UserRole | null => {
    return user?.role || null;
  };

  return {
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    checkPermission,
    isAdmin,
    isUser,
    isGuest,
    hasRole,
    role: getCurrentRole(),
    loading: isLoading
  };
}

/**
 * 역할별 기본 권한 반환
 */
function getRolePermissions(role: UserRole): Permission[] {
  const rolePermissions: Record<UserRole, Permission[]> = {
    super_admin: [
      'users.view', 'users.create', 'users.edit', 'users.delete',
      'chats.view', 'chats.create', 'chats.edit', 'chats.delete',
      'admin.dashboard', 'admin.settings', 'admin.logs',
      'files.upload', 'files.download', 'files.delete'
    ],
    admin: [
      'users.view', 'users.create', 'users.edit', 'users.delete',
      'chats.view', 'chats.create', 'chats.edit', 'chats.delete',
      'admin.dashboard', 'admin.settings', 'admin.logs',
      'files.upload', 'files.download', 'files.delete'
    ],
    premium: [
      'chats.view', 'chats.create', 'chats.edit', 'chats.delete',
      'files.upload', 'files.download', 'files.delete'
    ],
    user: [
      'chats.view', 'chats.create', 'chats.edit',
      'files.upload', 'files.download'
    ],
    guest: [
      'chats.view'
    ]
  };

  return rolePermissions[role] || [];
}

/**
 * 컴포넌트에서 권한 기반 렌더링을 위한 HOC
 */
export function withPermission<T extends object>(
  Component: React.ComponentType<T>,
  requiredPermission: Permission | Permission[],
  fallback?: React.ReactNode
) {
  return function PermissionGuard(props: T) {
    const { hasPermission, hasAnyPermission, isLoading } = usePermissions();

    if (isLoading) {
      return React.createElement('div', null, '권한 확인 중...');
    }

    const hasRequiredPermission = Array.isArray(requiredPermission)
      ? hasAnyPermission(requiredPermission)
      : hasPermission(requiredPermission);

    if (!hasRequiredPermission) {
      return fallback || React.createElement('div', null, '접근 권한이 없습니다.');
    }

    return React.createElement(Component, props);
  };
}

/**
 * 권한 기반 조건부 렌더링을 위한 컴포넌트
 */
interface PermissionGuardProps {
  permission: Permission | Permission[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
  requireAll?: boolean; // true일 경우 모든 권한 필요, false일 경우 하나만 있으면 됨
}

export function PermissionGuard({ 
  permission, 
  fallback, 
  children, 
  requireAll = false 
}: PermissionGuardProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isLoading } = usePermissions();

  if (isLoading) {
    return React.createElement('div', null, '권한 확인 중...');
  }

  let hasRequiredPermission = false;

  if (Array.isArray(permission)) {
    hasRequiredPermission = requireAll 
      ? hasAllPermissions(permission)
      : hasAnyPermission(permission);
  } else {
    hasRequiredPermission = hasPermission(permission);
  }

  if (!hasRequiredPermission) {
    return React.createElement(React.Fragment, null, 
      fallback || React.createElement('div', null, '접근 권한이 없습니다.')
    );
  }

  return React.createElement(React.Fragment, null, children);
}
