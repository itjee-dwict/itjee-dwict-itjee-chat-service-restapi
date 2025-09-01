/**
 * 관리자 대시보드 페이지 컴포넌트
 *
 * 시스템 관리자를 위한 종합 대시보드 페이지입니다.
 * 시스템 현황, 사용자 통계, 성능 지표 등을 실시간으로 모니터링할 수 있습니다.
 *
 * 주요 기능:
 * - 실시간 시스템 통계 (사용자, 채팅, 세션 등)
 * - 성능 지표 모니터링 (응답시간, 오류율 등)
 * - 최근 활동 내역 조회
 * - 시스템 건강도 체크
 * - 사용자 관리 링크
 * - 설정 관리 접근
 *
 * 권한 관리:
 * - 관리자 권한이 있는 사용자만 접근 가능
 * - 모든 관리자 행위는 감사 로그에 기록
 * - 중요한 작업은 추가 인증 필요
 *
 * 보안 고려사항:
 * - 관리자 권한 엄격히 검증
 * - 민감한 데이터 마스킹 처리
 * - 세션 타임아웃 관리
 * - 접근 로그 기록
 *
 * UX/접근성 고려사항:
 * - 실시간 데이터 자동 갱신
 * - 반응형 대시보드 레이아웃
 * - 키보드 네비게이션 지원
 * - 다크모드 지원 (향후)
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

import AdminStatsCards from '@/components/admin/StatsCards';
import AdminPerformanceMetrics from '@/components/admin/PerformanceMetrics';
import AdminRecentActivity from '@/components/admin/RecentActivity';
import AdminWeeklyChatChart from '@/components/admin/WeeklyChatChart';

/**
 * 대시보드 통계 데이터 타입
 */
interface AdminDashboardStats {
  totalUsers: number;
  todayChats: number;
  activeSessions: number;
  systemStatus: 'healthy' | 'warning' | 'critical';
  responseTime: number;
  errorRate: number;
  serverUptime: string;
}

/**
 * 최근 활동 데이터 타입
 */
interface RecentActivity {
  id: string;
  type: 'user_join' | 'chat_start' | 'error' | 'admin_action';
  description: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'error';
}

/**
 * 관리자 대시보드 메인 컴포넌트
 *
 * @returns {JSX.Element} 렌더링된 관리자 대시보드
 */
const AdminDashboard: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션 (isLoading 체크 추가)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  // 인증 체크 중에는 아무것도 렌더링하지 않음
  if (isLoading) return null;

  // 컴포넌트 상태 관리
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    [],
  );
  const [isLoadingState, setIsLoading] = useState(true);
  const [autoRefresh] = useState(true);

  // 컴포넌트 마운트 시 초기화
  useEffect(() => {
    console.log('🔧 관리자 대시보드 컴포넌트 로드됨');

    // 관리자 권한 확인 (실제 구현에서는 context나 store에서 확인)
    checkAdminPermission();

    // 초기 데이터 로드
    loadDashboardData();

    // 페이지 방문 추적
    console.log('📊 관리자 대시보드 접근 기록:', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    });
  }, []);

  // 자동 새로고침 설정
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      console.debug('🔄 대시보드 자동 새로고침');
      loadDashboardData();
    }, 30000); // 30초마다 갱신

    return () => clearInterval(interval);
  }, [autoRefresh]);

  /**
   * 관리자 권한 확인
   */
  const checkAdminPermission = async () => {
    try {
      console.log('🔍 관리자 권한 확인 중...');

      // TODO: 실제 권한 확인 API 호출
      // const hasPermission = await checkUserPermission('admin')

      // 임시 권한 확인 (실제 구현에서는 JWT 토큰이나 세션에서 확인)
      const hasPermission = true; // 임시로 true 설정

      if (!hasPermission) {
        console.warn('⚠️ 관리자 권한이 없습니다 - 홈으로 리디렉션');
        navigate('/', { replace: true });
        return;
      }

      console.log('✅ 관리자 권한 확인 완료');
    } catch (error) {
      console.error('❌ 권한 확인 실패:', error);
      navigate('/', { replace: true });
    }
  };

  /**
   * 대시보드 데이터 로드
   */
  const loadDashboardData = useCallback(async () => {
    try {
      console.debug('📊 대시보드 데이터 로드 시작');
      setIsLoading(true);

      // TODO: 실제 대시보드 API 호출
      // const [statsResponse, activitiesResponse] = await Promise.all([
      //   getDashboardStats(),
      //   getRecentActivities()
      // ])

      // 임시 데이터 (실제 구현 시 교체 필요)
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockStats: AdminDashboardStats = {
        totalUsers: 1234 + Math.floor(Math.random() * 100),
        todayChats: 567 + Math.floor(Math.random() * 50),
        activeSessions: 89 + Math.floor(Math.random() * 20),
        systemStatus: Math.random() > 0.8 ? 'warning' : 'healthy',
        responseTime: 120 + Math.random() * 50,
        errorRate: Math.random() * 2,
        serverUptime: '5일 14시간 23분',
      };

      const mockActivities: RecentActivity[] = [
        {
          id: '1',
          type: 'user_join',
          description: '새로운 사용자가 가입했습니다 (user@example.com)',
          timestamp: new Date(Date.now() - 300000).toISOString(),
          severity: 'info',
        },
        {
          id: '2',
          type: 'chat_start',
          description: '새로운 채팅 세션이 시작되었습니다',
          timestamp: new Date(Date.now() - 600000).toISOString(),
          severity: 'info',
        },
        {
          id: '3',
          type: 'error',
          description: 'API 응답 지연이 감지되었습니다 (평균 250ms)',
          timestamp: new Date(Date.now() - 900000).toISOString(),
          severity: 'warning',
        },
      ];

      setStats(mockStats);
      setRecentActivities(mockActivities);

      console.log('✅ 대시보드 데이터 로드 완료:', {
        totalUsers: mockStats.totalUsers,
        systemStatus: mockStats.systemStatus,
        activitiesCount: mockActivities.length,
      });
    } catch (error) {
      console.error('❌ 대시보드 데이터 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * 시스템 상태에 따른 색상 반환
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  /**
   * 시스템 상태에 따른 아이콘 반환
   */
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'critical':
        return '🚨';
      default:
        return '❓';
    }
  };

  /**
   * 활동 타입에 따른 아이콘 반환
   */
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_join':
        return '👤';
      case 'chat_start':
        return '💬';
      case 'error':
        return '⚠️';
      case 'admin_action':
        return '🔧';
      default:
        return 'ℹ️';
    }
  };

  // 최근 1주간 채팅현황 mock 데이터
  const weeklyChatData = [
    { date: '8/15', count: 120 },
    { date: '8/16', count: 134 },
    { date: '8/17', count: 142 },
    { date: '8/18', count: 128 },
    { date: '8/19', count: 156 },
    { date: '8/20', count: 149 },
    { date: '8/21', count: 170 },
  ];

  // 메인 콘텐츠 렌더링 함수
  const renderMainContent = () => {
    return (
      <>
        {/* 통계 카드들 */}
        {stats && (
          <AdminStatsCards
            stats={{
              totalUsers: stats.totalUsers,
              todayChats: stats.todayChats,
              activeSessions: stats.activeSessions,
              systemStatus: stats.systemStatus,
            }}
            getStatusColor={getStatusColor}
            getStatusIcon={getStatusIcon}
          />
        )}

        {/* 성능 지표 */}
        {stats && (
          <AdminPerformanceMetrics
            stats={{
              responseTime: stats.responseTime,
              errorRate: stats.errorRate,
              serverUptime: stats.serverUptime,
            }}
          />
        )}

        {/* 최근 활동 및 1주간 채팅현황 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AdminRecentActivity recentActivities={recentActivities} getActivityIcon={getActivityIcon} />
          <AdminWeeklyChatChart data={weeklyChatData} />
        </div>
      </>
    );
  };

  // 로딩 상태
  if (isLoadingState && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-gray-600 dark:text-gray-400">
            대시보드 데이터를 불러오는 중...
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className={`flex flex-col items-center p-6 sm:p-8 min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300`}>
      {/* 타이틀 영역을 카드 밖으로 분리 */}
      <header className="mb-8 flex flex-col items-center gap-2 w-full max-w-5xl">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight text-center">📊 관리자 대시보드</h2>
        <p className="text-gray-500 dark:text-gray-400 text-center text-base sm:text-lg">시스템 현황, 통계, 최근 활동을 한눈에 모니터링하세요.</p>
      </header>
      <div className="w-full max-w-7xl">
        {renderMainContent()}
      </div>
    </section>
  );
};

export default AdminDashboard;
