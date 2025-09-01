import React from 'react';
import Button from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';
import { useNavigate } from 'react-router-dom';
import { FcBusinessman, FcSettings, FcEngineering, FcComboChart, FcDocument } from 'react-icons/fc';

interface Props {
  handleManageUsers: () => void;
  handleSystemSettings: () => void;
}

const QuickActions: React.FC<Props> = ({ handleManageUsers, handleSystemSettings }) => {
  const navigate = useNavigate();
  return (
    <div className={
      'rounded-2xl shadow-xl border-0 bg-gradient-to-br from-indigo-50 via-white to-indigo-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-all hover:scale-[1.025] hover:shadow-2xl'
    }>
      <div className="px-6 py-4 border-b-0 flex items-center gap-2 mb-2">
        <FcSettings className="w-5 h-5" />
        <h2 className="text-[16px] font-extrabold text-gray-900 dark:text-gray-100">빠른 액션</h2>
      </div>
      <div className="p-6">
        <div className="space-y-3">
          <Button onClick={handleManageUsers} className="w-full justify-start gap-2 font-semibold text-base py-3 rounded-xl shadow-sm bg-white hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900 border-0" variant="outline">
            <FcBusinessman className="w-5 h-5" /> 사용자 관리
          </Button>
          <Button onClick={handleSystemSettings} className="w-full justify-start gap-2 font-semibold text-base py-3 rounded-xl shadow-sm bg-white hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900 border-0" variant="outline">
            <FcSettings className="w-5 h-5" /> 시스템 설정
          </Button>
          <Button onClick={() => navigate('/admin/db-setup')} className="w-full justify-start gap-2 font-semibold text-base py-3 rounded-xl shadow-sm bg-white hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900 border-0" variant="outline">
            <FcEngineering className="w-5 h-5" /> 기초설정
          </Button>
          <Button onClick={() => navigate('/admin/analytics')} className="w-full justify-start gap-2 font-semibold text-base py-3 rounded-xl shadow-sm bg-white hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900 border-0" variant="outline">
            <FcComboChart className="w-5 h-5" /> 분석 보고서
          </Button>
          <Button onClick={() => navigate('/admin/logs')} className="w-full justify-start gap-2 font-semibold text-base py-3 rounded-xl shadow-sm bg-white hover:bg-blue-50 dark:bg-gray-900 dark:hover:bg-blue-900 border-0" variant="outline">
            <FcDocument className="w-5 h-5" /> 시스템 로그
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;
