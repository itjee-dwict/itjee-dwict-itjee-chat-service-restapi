import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { FcFlashOn, FcHighPriority, FcAlarmClock } from 'react-icons/fc';

interface Props {
  stats: {
    responseTime: number;
    errorRate: number;
    serverUptime: string;
  };
}

const PerformanceMetrics: React.FC<Props> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* 응답 시간 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center gap-2 mb-2">
          <FcFlashOn className="w-5 h-5" />
          <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">평균 응답 시간</h3>
        </div>
        <div className="flex items-baseline">
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-300">{stats.responseTime.toFixed(1)}</span>
          <span className="text-gray-500 ml-1">ms</span>
        </div>
        <div className="mt-2">
          <div className="bg-gray-200 rounded-full h-2">
            <div className={`bg-blue-600 h-2 rounded-full transition-all duration-300 ${
              stats.responseTime <= 100
                ? 'w-1/4'
                : stats.responseTime <= 200
                ? 'w-2/4'
                : stats.responseTime <= 300
                ? 'w-3/4'
                : 'w-full'
            }`}
            />
          </div>
        </div>
      </div>
      {/* 오류율 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-red-50 via-white to-red-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center gap-2 mb-2">
          <FcHighPriority className="w-5 h-5" />
          <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">오류율</h3>
        </div>
        <div className="flex items-baseline">
          <span className="text-2xl font-bold text-red-600 dark:text-red-300">{stats.errorRate.toFixed(2)}</span>
          <span className="text-gray-500 ml-1">%</span>
        </div>
        <div className="mt-2">
          <div className="bg-gray-200 rounded-full h-2">
            <div className={`bg-red-600 h-2 rounded-full transition-all duration-300 ${
              stats.errorRate <= 1
                ? 'w-1/4'
                : stats.errorRate <= 2
                ? 'w-2/4'
                : stats.errorRate <= 3
                ? 'w-3/4'
                : 'w-full'
            }`}
            />
          </div>
        </div>
      </div>
      {/* 서버 가동시간 */}
      <div className="p-6 rounded-2xl shadow-xl border-0 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 flex flex-col justify-between transition-all hover:scale-[1.025] hover:shadow-2xl">
        <div className="flex items-center gap-2 mb-2">
          <FcAlarmClock className="w-5 h-5" />
          <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">서버 가동시간</h3>
        </div>
        <div className="text-lg font-medium text-gray-900 dark:text-gray-100">{stats.serverUptime}</div>
        <div className="text-sm text-gray-500 mt-2">마지막 재시작 이후</div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;
