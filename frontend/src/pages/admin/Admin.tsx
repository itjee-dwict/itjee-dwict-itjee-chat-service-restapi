import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import AdminDashboard from './AdminDashboard';
import AdminTables from './AdminTables';
import AdminUsers from './AdminUsers';
import AdminLogs from './AdminLogs';
import AdminSettings from './AdminSettings';
import AdminAnalytics from './AdminAnalytics';
import AdminAgents from './AdminAgents';
import AdminModels from './AdminModels';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * 관리자 메인 페이지 (사이드바 + children 구조)
 * - ITJEE 가이드라인: 한글 주석, 파일명 규칙
 */
const Admin: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, navigate, location]);

  // 메뉴 상태 관리
  const [selectedMenu, setSelectedMenu] = useState('database');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // 메뉴에 따라 children으로 렌더링할 컴포넌트 결정
  const renderContent = () => {
    switch (selectedMenu) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'agent':
        return <AdminAgents />;
      case 'model':
        return <AdminModels />;
      case 'database':
        return <AdminTables />;
      case 'users':
        return <AdminUsers />;
      case 'logs':
        return <AdminLogs />;
      case 'settings':
        return <AdminSettings />;
      case 'analytics':
        return <AdminAnalytics />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <AdminLayout
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      selectedMenu={selectedMenu}
      onSelectMenu={setSelectedMenu}
    >
      {renderContent()}
    </AdminLayout>
  );
};

export default Admin;
