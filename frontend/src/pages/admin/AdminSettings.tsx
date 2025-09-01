import React, { useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminSettings: React.FC = () => {
  const { theme } = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, navigate, location]);

  return (
    <div className={`max-w-3xl mx-auto py-12 px-4 min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}`}>
      <h1 className="text-2xl font-bold mb-6">⚙️ 시스템 설정</h1>
      <div className="mb-4 text-gray-600 dark:text-gray-400">시스템 설정 기능이 이곳에 구현될 예정입니다.</div>
      <div className={`rounded-lg border p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'}`}>
        <p className="text-gray-500 dark:text-gray-400">이곳에 환경설정, 보안설정, 기타 시스템 옵션 UI 등이 들어갑니다.</p>
      </div>
    </div>
  );
};

export default AdminSettings;
