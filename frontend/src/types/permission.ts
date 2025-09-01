/**
 * 권한 관리 타입 정의
 * 
 * 사용자 권한과 역할 기반 접근 제어(RBAC)를 위한 타입들을 정의합니다.
 */

import React from 'react';

/**
 * 시스템 권한 목록
 */
export type Permission = 
  | 'users.view'         // 사용자 조회
  | 'users.create'       // 사용자 생성
  | 'users.edit'         // 사용자 편집
  | 'users.delete'       // 사용자 삭제
  | 'chats.view'         // 채팅 조회
  | 'chats.create'       // 채팅 생성
  | 'chats.edit'         // 채팅 편집
  | 'chats.delete'       // 채팅 삭제
  | 'admin.dashboard'    // 관리자 대시보드
  | 'admin.settings'     // 시스템 설정
  | 'admin.logs'         // 로그 조회
  | 'files.upload'       // 파일 업로드
  | 'files.download'     // 파일 다운로드
  | 'files.delete';      // 파일 삭제

/**
 * 사용자 역할 (user.ts와 동일하게 유지)
 */
export type UserRole = 'user' | 'premium' | 'admin' | 'super_admin' | 'guest';

/**
 * 역할 별칭 (하위 호환성을 위해)
 */
export type Role = UserRole;

/**
 * 권한 확인 옵션
 */
export interface WithPermissionsOptions {
  /** 모든 권한이 필요한지 여부 (기본값: false - 하나만 있으면 됨) */
  requireAll?: boolean;
  /** 로딩 상태일 때 표시할 내용 */
  loadingComponent?: React.ReactNode;
  /** 권한이 없을 때 표시할 내용 */
  fallbackComponent?: React.ReactNode;
}

/**
 * 권한 그룹 인터페이스
 */
export interface PermissionGroup {
  /** 그룹 ID */
  id: string;
  /** 그룹 이름 */
  name: string;
  /** 그룹 설명 */
  description?: string;
  /** 그룹에 포함된 권한들 */
  permissions: Permission[];
}

/**
 * 사용자 권한 정보
 */
export interface UserPermissions {
  /** 사용자 ID */
  userId: string;
  /** 사용자 역할 */
  role: UserRole;
  /** 개별 권한들 */
  permissions: Permission[];
  /** 권한 그룹들 */
  groups: PermissionGroup[];
}

/**
 * 권한 확인 결과
 */
export interface PermissionCheckResult {
  /** 권한 보유 여부 */
  hasPermission: boolean;
  /** 권한 거부 사유 */
  reason?: string;
}

/**
 * 역할별 기본 권한 매핑
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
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
