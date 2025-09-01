/**
 * 관리자 서비스
 *
 * 관리자 대시보드, 사용자 관리, 시스템 모니터링 등의 관리 기능을 제공합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { apiClient } from './api';
import { API_ENDPOINTS } from '../types/api';
import { PaginatedResponse } from '../types/api';
import {
  DashboardStats,
  AnalyticsData,
  AdminActivity,
  AdminErrorLog,
  AdminUserInfo,
  ChatLogEntry,
  AISettings,
  SystemSettings,
  SystemHealth,
  BackupInfo,
  BulkUserAction,
  ContentReviewItem,
  NotificationTemplate,
  BulkNotification,
  AdminSearchFilter,
} from '../types/admin';

/**
 * 관리자 서비스 클래스
 */
export class AdminService {
  /**
   * 대시보드 통계 조회
   */
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<DashboardStats>(
        API_ENDPOINTS.ADMIN.DASHBOARD
      );

      console.log('✅ 대시보드 통계 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 대시보드 통계 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 분석 데이터 조회
   */
  async getAnalyticsData(
    dateFrom?: string,
    dateTo?: string,
    metrics?: string[]
  ): Promise<AnalyticsData> {
    try {
      const params = {
        date_from: dateFrom,
        date_to: dateTo,
        metrics: metrics?.join(','),
      };

      const response = await apiClient.get<AnalyticsData>(
        API_ENDPOINTS.ADMIN.ANALYTICS,
        params
      );

      console.log('✅ 분석 데이터 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 분석 데이터 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 관리자 사용자 목록 조회
   */
  async getAdminUsers(
    page: number = 1,
    limit: number = 20,
    filter?: AdminSearchFilter
  ): Promise<PaginatedResponse<AdminUserInfo>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<AdminUserInfo>>(
        API_ENDPOINTS.ADMIN.USERS,
        params
      );

      console.log('✅ 관리자 사용자 목록 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 관리자 사용자 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 특정 사용자 상세 정보 조회
   */
  async getAdminUserDetail(userId: string): Promise<AdminUserInfo> {
    try {
      const response = await apiClient.get<AdminUserInfo>(
        `${API_ENDPOINTS.ADMIN.USERS}/${userId}`
      );

      console.log('✅ 사용자 상세 정보 조회 성공:', userId);
      return response.data!;
    } catch (error) {
      console.error('❌ 사용자 상세 정보 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 사용자 계정 상태 변경
   */
  async updateUserStatus(
    userId: string,
    status: 'active' | 'inactive' | 'suspended',
    reason?: string
  ): Promise<AdminUserInfo> {
    try {
      const response = await apiClient.patch<AdminUserInfo>(
        `${API_ENDPOINTS.ADMIN.USERS}/${userId}/status`,
        { status, reason }
      );

      console.log('✅ 사용자 상태 변경 성공:', userId);
      return response.data!;
    } catch (error) {
      console.error('❌ 사용자 상태 변경 실패:', error);
      throw error;
    }
  }

  /**
   * 사용자 역할 변경
   */
  async updateUserRole(
    userId: string,
    role: string,
    reason?: string
  ): Promise<AdminUserInfo> {
    try {
      const response = await apiClient.patch<AdminUserInfo>(
        `${API_ENDPOINTS.ADMIN.USERS}/${userId}/role`,
        { role, reason }
      );

      console.log('✅ 사용자 역할 변경 성공:', userId);
      return response.data!;
    } catch (error) {
      console.error('❌ 사용자 역할 변경 실패:', error);
      throw error;
    }
  }

  /**
   * 벌크 사용자 액션 실행
   */
  async executeBulkUserAction(action: BulkUserAction): Promise<void> {
    try {
      await apiClient.post(`${API_ENDPOINTS.ADMIN.USERS}/bulk-action`, action);
      console.log('✅ 벌크 사용자 액션 실행 성공');
    } catch (error) {
      console.error('❌ 벌크 사용자 액션 실행 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 로그 조회
   */
  async getChatLogs(
    page: number = 1,
    limit: number = 50,
    filter?: AdminSearchFilter
  ): Promise<PaginatedResponse<ChatLogEntry>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<ChatLogEntry>>(
        API_ENDPOINTS.ADMIN.CHAT_LOGS,
        params
      );

      console.log('✅ 채팅 로그 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 로그 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 로그 플래그 설정/해제
   */
  async toggleChatLogFlag(
    logId: string,
    flagged: boolean,
    reason?: string
  ): Promise<ChatLogEntry> {
    try {
      const response = await apiClient.patch<ChatLogEntry>(
        `${API_ENDPOINTS.ADMIN.CHAT_LOGS}/${logId}/flag`,
        { flagged, reason }
      );

      console.log('✅ 채팅 로그 플래그 설정/해제 성공:', logId);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 로그 플래그 설정/해제 실패:', error);
      throw error;
    }
  }

  /**
   * AI 설정 조회
   */
  async getAISettings(): Promise<AISettings> {
    try {
      const response = await apiClient.get<AISettings>(
        `${API_ENDPOINTS.ADMIN.SETTINGS}/ai`
      );

      console.log('✅ AI 설정 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ AI 설정 조회 실패:', error);
      throw error;
    }
  }

  /**
   * AI 설정 업데이트
   */
  async updateAISettings(settings: Partial<AISettings>): Promise<AISettings> {
    try {
      const response = await apiClient.put<AISettings>(
        `${API_ENDPOINTS.ADMIN.SETTINGS}/ai`,
        settings
      );

      console.log('✅ AI 설정 업데이트 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ AI 설정 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 시스템 설정 조회
   */
  async getSystemSettings(): Promise<SystemSettings> {
    try {
      const response = await apiClient.get<SystemSettings>(
        `${API_ENDPOINTS.ADMIN.SETTINGS}/system`
      );

      console.log('✅ 시스템 설정 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 시스템 설정 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 시스템 설정 업데이트
   */
  async updateSystemSettings(settings: Partial<SystemSettings>): Promise<SystemSettings> {
    try {
      const response = await apiClient.put<SystemSettings>(
        `${API_ENDPOINTS.ADMIN.SETTINGS}/system`,
        settings
      );

      console.log('✅ 시스템 설정 업데이트 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 시스템 설정 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 시스템 건강 상태 조회
   */
  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const response = await apiClient.get<SystemHealth>(
        API_ENDPOINTS.ADMIN.HEALTH
      );

      console.log('✅ 시스템 건강 상태 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 시스템 건강 상태 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 관리자 활동 로그 조회
   */
  async getAdminActivities(
    page: number = 1,
    limit: number = 50,
    filter?: AdminSearchFilter
  ): Promise<PaginatedResponse<AdminActivity>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<AdminActivity>>(
        '/admin/activities',
        params
      );

      console.log('✅ 관리자 활동 로그 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 관리자 활동 로그 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 시스템 에러 로그 조회
   */
  async getErrorLogs(
    page: number = 1,
    limit: number = 50,
    filter?: AdminSearchFilter
  ): Promise<PaginatedResponse<AdminErrorLog>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<AdminErrorLog>>(
        '/admin/error-logs',
        params
      );

      console.log('✅ 에러 로그 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 에러 로그 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 백업 목록 조회
   */
  async getBackups(): Promise<BackupInfo[]> {
    try {
      const response = await apiClient.get<BackupInfo[]>('/admin/backups');

      console.log('✅ 백업 목록 조회 성공:', response.data?.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 백업 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 백업 생성
   */
  async createBackup(
    name: string,
    type: 'full' | 'incremental' | 'differential' = 'full'
  ): Promise<BackupInfo> {
    try {
      const response = await apiClient.post<BackupInfo>('/admin/backups', {
        name,
        type,
      });

      console.log('✅ 백업 생성 성공:', response.data?.id);
      return response.data!;
    } catch (error) {
      console.error('❌ 백업 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 백업 다운로드
   */
  async downloadBackup(backupId: string): Promise<void> {
    try {
      await apiClient.download(`/admin/backups/${backupId}/download`);
      console.log('✅ 백업 다운로드 성공:', backupId);
    } catch (error) {
      console.error('❌ 백업 다운로드 실패:', error);
      throw error;
    }
  }

  /**
   * 백업 삭제
   */
  async deleteBackup(backupId: string): Promise<void> {
    try {
      await apiClient.delete(`/admin/backups/${backupId}`);
      console.log('✅ 백업 삭제 성공:', backupId);
    } catch (error) {
      console.error('❌ 백업 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 콘텐츠 검토 항목 조회
   */
  async getContentReviews(
    page: number = 1,
    limit: number = 20,
    status?: string
  ): Promise<PaginatedResponse<ContentReviewItem>> {
    try {
      const params = {
        page,
        limit,
        status,
      };

      const response = await apiClient.get<PaginatedResponse<ContentReviewItem>>(
        '/admin/content-reviews',
        params
      );

      console.log('✅ 콘텐츠 검토 항목 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 콘텐츠 검토 항목 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 콘텐츠 검토 처리
   */
  async reviewContent(
    reviewId: string,
    status: 'approved' | 'rejected' | 'escalated',
    notes?: string
  ): Promise<ContentReviewItem> {
    try {
      const response = await apiClient.patch<ContentReviewItem>(
        `/admin/content-reviews/${reviewId}`,
        { status, notes }
      );

      console.log('✅ 콘텐츠 검토 처리 성공:', reviewId);
      return response.data!;
    } catch (error) {
      console.error('❌ 콘텐츠 검토 처리 실패:', error);
      throw error;
    }
  }

  /**
   * 알림 템플릿 목록 조회
   */
  async getNotificationTemplates(): Promise<NotificationTemplate[]> {
    try {
      const response = await apiClient.get<NotificationTemplate[]>(
        '/admin/notification-templates'
      );

      console.log('✅ 알림 템플릿 목록 조회 성공:', response.data?.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 알림 템플릿 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 알림 템플릿 생성
   */
  async createNotificationTemplate(
    template: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>
  ): Promise<NotificationTemplate> {
    try {
      const response = await apiClient.post<NotificationTemplate>(
        '/admin/notification-templates',
        template
      );

      console.log('✅ 알림 템플릿 생성 성공:', response.data?.id);
      return response.data!;
    } catch (error) {
      console.error('❌ 알림 템플릿 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 알림 템플릿 업데이트
   */
  async updateNotificationTemplate(
    templateId: string,
    updates: Partial<NotificationTemplate>
  ): Promise<NotificationTemplate> {
    try {
      const response = await apiClient.put<NotificationTemplate>(
        `/admin/notification-templates/${templateId}`,
        updates
      );

      console.log('✅ 알림 템플릿 업데이트 성공:', templateId);
      return response.data!;
    } catch (error) {
      console.error('❌ 알림 템플릿 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 대량 알림 전송
   */
  async sendBulkNotification(notification: BulkNotification): Promise<void> {
    try {
      await apiClient.post('/admin/bulk-notifications', notification);
      console.log('✅ 대량 알림 전송 성공');
    } catch (error) {
      console.error('❌ 대량 알림 전송 실패:', error);
      throw error;
    }
  }

  /**
   * 서버 재시작
   */
  async restartServer(): Promise<void> {
    try {
      await apiClient.post('/admin/server/restart');
      console.log('✅ 서버 재시작 요청 성공');
    } catch (error) {
      console.error('❌ 서버 재시작 요청 실패:', error);
      throw error;
    }
  }

  /**
   * 캐시 클리어
   */
  async clearCache(cacheType?: string): Promise<void> {
    try {
      await apiClient.post('/admin/cache/clear', { type: cacheType });
      console.log('✅ 캐시 클리어 성공');
    } catch (error) {
      console.error('❌ 캐시 클리어 실패:', error);
      throw error;
    }
  }

  /**
   * 데이터베이스 최적화
   */
  async optimizeDatabase(): Promise<void> {
    try {
      await apiClient.post('/admin/database/optimize');
      console.log('✅ 데이터베이스 최적화 성공');
    } catch (error) {
      console.error('❌ 데이터베이스 최적화 실패:', error);
      throw error;
    }
  }

  /**
   * DB 연결 테스트 (config 기반)
   */
  async testDbConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>(
        '/admin/db-test'
      );
      console.log('✅ DB 연결 테스트 결과:', response.data);
      return response.data!;
    } catch (error: any) {
      if (error?.response?.data?.message) {
        return { success: false, message: error.response.data.message };
      }
      console.error('❌ DB 연결 테스트 실패:', error);
      throw error;
    }
  }

  /**
   * DB 테이블 생성/초기화
   */
  async initTables(dbms: string, connStr: string, tables: { logical: string; physical: string; desc: string }[]): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>(
        '/admin/init-tables',
        { dbms, conn_str: connStr, tables }
      );
      return response.data!;
    } catch (error: any) {
      if (error?.response?.data?.message) {
        return { success: false, message: error.response.data.message };
      }
      throw error;
    }
  }

  /**
   * 챗봇 테이블 목록 조회 (존재 여부 포함)
   */
  async getChatTables(): Promise<{ tables: { table_name: string; desc: string; columns: number; rows: number; updated: string }[]; is_mock: boolean }> {
    try {
      const response = await apiClient.get<{ tables: { table_name: string; desc: string; columns: number; rows: number; updated: string }[]; is_mock: boolean }>(
        API_ENDPOINTS.ADMIN.CHAT_TABLES
      );
      return response.data!;
    } catch (error) {
      console.error('❌ 챗봇 테이블 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 챗봇 테이블 생성/초기화
   */
  async createChatTables(tables: { table_name: string; desc: string }[]): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>(
        API_ENDPOINTS.ADMIN.CREATE_CHAT_TABLES,
        { tables }
      );
      return response.data!;
    } catch (error: any) {
      if (error?.response?.data?.message) {
        return { success: false, message: error.response.data.message };
      }
      throw error;
    }
  }

  /**
   * 전체 사용자 목록 조회 (백엔드 /users API 연동)
   */
  async fetchAllUsers(): Promise<AdminUserInfo[]> {
    try {
      const response = await apiClient.get<AdminUserInfo[]>(
        '/users'
      );
      return response.data!;
    } catch (error) {
      console.error('❌ 전체 사용자 목록 조회 실패:', error);
      throw error;
    }
  }
}

// 관리자 서비스 인스턴스 생성 및 내보내기
export const adminService = new AdminService();

export default adminService;
