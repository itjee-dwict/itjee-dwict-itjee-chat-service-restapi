import React from 'react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import AdminHeader from './AdminHeader';
import { ThemeProvider } from '../../contexts/ThemeContext';

/**
 * 관리자 레이아웃 컴포넌트 (Ops 플랫폼 트렌드 반영)
 * - 상단: AdminHeader (로고/유저/테마)
 * - 좌측: AdminSidebar (고정, 축소/확장)
 * - 우측: children(메인 페이지)
 * - ITJEE 가이드라인: 한글 주석, 파일명 규칙
 */
interface AdminLayoutProps {
  children: React.ReactNode;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  selectedMenu: string;
  onSelectMenu: (menu: string) => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  sidebarOpen,
  setSidebarOpen,
  selectedMenu,
  onSelectMenu,
}) => {
  return (
    <ThemeProvider>
      {/* 전체 레이아웃: 세로 → 가로, 상단 헤더 + 하단 flex row */}
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        {/* 상단: 글로벌 헤더 (사이드바 토글 props 전달) */}
        <AdminHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        {/* 하단: 좌측 사이드바 + 우측 메인 */}
        <div className="flex flex-1 flex-row min-h-0">
          {/* 좌측: 어드민 사이드바 */}
          <AdminSidebar
            onSelectMenu={onSelectMenu}
            selectedMenu={selectedMenu}
            sidebarOpen={sidebarOpen}
          />
          {/* 우측: children(메인 콘텐츠) */}
          <main className="flex-1 overflow-y-auto flex flex-col min-h-0">
            {children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default AdminLayout;
