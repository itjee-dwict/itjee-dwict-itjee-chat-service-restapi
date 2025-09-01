import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { UserIcon, ChatBubbleLeftRightIcon, BoltIcon, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface Props {
  stats: {
    totalUsers: number;
    todayChats: number;
    activeSessions: number;
    systemStatus: 'healthy' | 'warning' | 'critical';
    userTrend?: number; // 전일 대비 증감률(%)
    chatTrend?: number;
    sessionTrend?: number;
  };
  getStatusColor: (status: string) => string;
  getStatusIcon: (status: string) => string;
}

const StatsCards: React.FC<Props> = ({ stats }) => {
  // 트렌드 표시 함수
  const renderTrend = (trend?: number) => {
    if (trend === undefined) return null;
    const isUp = trend >= 0;
    return (
      <span className={`ml-2 text-xs font-semibold ${isUp ? 'text-green-500' : 'text-red-500'}`}> 
        {isUp ? '+' : ''}{trend}% {isUp ? '▲' : '▼'}
      </span>
    );
  };
  // 시스템 상태 아이콘 (모노톤)
  const getSystemIcon = (status: string) => {
    if (status === 'healthy') return <CheckCircleIcon className="w-7 h-7 text-green-500" title="정상" />;
    if (status === 'warning') return <ExclamationTriangleIcon className="w-7 h-7 text-yellow-500" title="주의" />;
    return <XCircleIcon className="w-7 h-7 text-red-500" title="위험" />;
  };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* 총 사용자 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-blue-100 via-white to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100 mb-1">총 사용자</h3>
            <div className="flex items-end gap-1">
              <span className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{stats.totalUsers.toLocaleString()}</span>
              {renderTrend(stats.userTrend)}
            </div>
          </div>
          <UserIcon className="w-7 h-7 text-gray-400 dark:text-gray-500" />
        </div>
      </div>
      {/* 오늘 채팅 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-green-100 via-white to-green-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100 mb-1">오늘 채팅</h3>
            <div className="flex items-end gap-1">
              <span className="text-3xl font-extrabold text-green-700 dark:text-green-300">{stats.todayChats.toLocaleString()}</span>
              {renderTrend(stats.chatTrend)}
            </div>
          </div>
          <ChatBubbleLeftRightIcon className="w-7 h-7 text-gray-400 dark:text-gray-500" />
        </div>
      </div>
      {/* 활성 세션 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-purple-100 via-white to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100 mb-1">활성 세션</h3>
            <div className="flex items-end gap-1">
              <span className="text-3xl font-extrabold text-purple-700 dark:text-purple-300">{stats.activeSessions}</span>
              {renderTrend(stats.sessionTrend)}
            </div>
          </div>
          <BoltIcon className="w-7 h-7 text-gray-400 dark:text-gray-500" />
        </div>
      </div>
      {/* 시스템 상태 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-gray-100 via-white to-gray-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100 mb-1">시스템 상태</h3>
            <span className={`text-lg font-bold ${stats.systemStatus === 'healthy' ? 'text-green-600 dark:text-green-400' : stats.systemStatus === 'warning' ? 'text-yellow-500 dark:text-yellow-300' : 'text-red-600 dark:text-red-400'}`}>
              {stats.systemStatus === 'healthy' ? '정상' : stats.systemStatus === 'warning' ? '주의' : '위험'}
            </span>
          </div>
          {getSystemIcon(stats.systemStatus)}
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
