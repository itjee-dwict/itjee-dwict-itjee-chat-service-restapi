import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

const SettingsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, navigate, location]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
      <p className="text-gray-600 dark:text-gray-400">Settings management coming soon...</p>
    </div>
  );
};

export default SettingsPage;
