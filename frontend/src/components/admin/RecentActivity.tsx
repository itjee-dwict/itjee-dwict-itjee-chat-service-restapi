import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { InformationCircleIcon, ExclamationTriangleIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'error';
}

interface Props {
  recentActivities: Activity[];
  getActivityIcon?: (type: string) => React.ReactNode;
}

const defaultGetActivityIcon = (type: string) => {
  if (type === 'error') return <XCircleIcon className="w-5 h-5 text-red-500" title="오류" />;
  if (type === 'warning') return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" title="주의" />;
  if (type === 'success') return <CheckCircleIcon className="w-5 h-5 text-green-500" title="성공" />;
  return <InformationCircleIcon className="w-5 h-5 text-gray-400" title="정보" />;
};

const RecentActivity: React.FC<Props> = ({ recentActivities, getActivityIcon = defaultGetActivityIcon }) => {
  return (
    <div className={
      'rounded-2xl shadow-xl border-0 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-all hover:scale-[1.025] hover:shadow-2xl'
    }>
      <div className="px-6 py-4 border-b-0 flex items-center gap-2 mb-2">
        <InformationCircleIcon className="w-5 h-5 text-gray-400" />
        <h2 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">최근 활동</h2>
      </div>
      <div className="p-6">
        {recentActivities.length > 0 ? (
          <div className="space-y-4">
            {recentActivities.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <div>{getActivityIcon(activity.type)}</div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900 dark:text-gray-100">{activity.description}</p>
                  <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">{new Date(activity.timestamp).toLocaleString('ko-KR')}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold shadow-sm ${activity.severity === 'error' ? 'bg-red-100 text-red-700' : activity.severity === 'warning' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                  {activity.severity === 'error' ? '오류' : activity.severity === 'warning' ? '주의' : '정보'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">최근 활동 내역이 없습니다</p>
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
