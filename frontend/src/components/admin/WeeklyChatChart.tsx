import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import { useTheme } from '@/hooks/useTheme';

/**
 * 최근 1주간 채팅현황 라인 차트 컴포넌트
 * ITJEE 가이드라인: 한글 주석, 파일명 규칙
 */
const WeeklyChatChart = ({ data }: { data: { date: string; count: number }[] }) => {
  const { theme } = useTheme(); // 현재 테마 감지
  return (
    <div
      className={
        'rounded-2xl shadow-xl border-0 bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 p-6 h-full flex flex-col transition-all hover:scale-[1.025] hover:shadow-2xl'
      }
    >
      <div className="flex items-center gap-2 mb-2">
        <ChartBarIcon className="w-6 h-6 text-gray-400 dark:text-gray-500" />
        <h3 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">최근 1주간 채팅현황</h3>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={true} tickLine={true} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} axisLine={true} tickLine={true} />
          <Tooltip contentStyle={{ fontSize: 14 }} />
          <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeeklyChatChart;
