import React from 'react';
import { MdDashboard, MdPeople, MdModelTraining, MdPerson, MdSettings, MdStorage, MdBarChart, MdDescription } from 'react-icons/md';

/**
 * 관리자 사이드바 컴포넌트 (Ops 플랫폼 트렌드 반영)
 * - 좌측 고정, 아이콘 중심 + 텍스트, 그룹핑, 하단 고정 메뉴
 * - 사이드바 축소 시 툴팁 제공, 메뉴 그룹 시각적 구분
 * - ITJEE 가이드라인: 한글 주석, 파일명 규칙
 */
interface AdminSidebarProps {
  onSelectMenu: (menu: string) => void;
  selectedMenu: string;
  sidebarOpen: boolean;
}

const AdminSidebar = ({ onSelectMenu, selectedMenu, sidebarOpen }: AdminSidebarProps) => {
  // 메뉴 정의 (그룹핑)
  const mainMenus = [
    { key: 'dashboard', icon: <MdDashboard className="text-xl" />, label: '대시보드' },
    { key: 'agent', icon: <MdPeople className="text-xl" />, label: '에이전트 관리' },
    { key: 'model', icon: <MdModelTraining className="text-xl" />, label: '모델 관리' },
    { key: 'users', icon: <MdPerson className="text-xl" />, label: '사용자 관리' },
  ];
  const dataMenus = [
    { key: 'database', icon: <MdStorage className="text-xl" />, label: '데이터베이스' },
    { key: 'analytics', icon: <MdBarChart className="text-xl" />, label: '분석 보고서' },
    { key: 'logs', icon: <MdDescription className="text-xl" />, label: '시스템 로그' },
  ];
  return (
    <aside className={`h-full flex flex-col border-r border-gray-800 bg-gray-900 text-white transition-all duration-200 shadow-xl
      ${sidebarOpen ? 'w-72 min-w-[288px] max-w-[320px] bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl' : 'w-[56px] min-w-[56px] max-w-[56px] bg-white/70 dark:bg-gray-900/70 items-center'}`}
      style={{boxShadow: sidebarOpen ? '0 4px 32px 0 rgba(0,0,0,0.08)' : '0 2px 8px 0 rgba(0,0,0,0.06)'}}
    >
      {/* 상단: Admin 토글(제거됨) */}
      <div className={`flex items-center ${sidebarOpen ? 'justify-end px-4 py-4' : 'justify-center py-4'} border-b border-gray-800 select-none`}>
        {/* 토글 버튼 제거됨 */}
      </div>
      {/* 메뉴 그룹: 주요 메뉴 */}
      <div className="flex-1 flex flex-col justify-between">
        <nav className="p-2">
          <ul className="space-y-1">
            {mainMenus.map(menu => (
              <li key={menu.key}>
                <button
                  className={`group w-full flex items-center gap-2 text-left px-3 py-2 rounded transition font-medium ${selectedMenu === menu.key ? 'bg-blue-700 font-bold' : 'hover:bg-gray-800'}`}
                  onClick={() => onSelectMenu(menu.key)}
                  title={!sidebarOpen ? menu.label : undefined}
                >
                  {React.cloneElement(menu.icon, { className: 'text-lg' })}
                  {sidebarOpen && <span className="text-sm">{menu.label}</span>}
                </button>
              </li>
            ))}
          </ul>
          {/* 구분선 */}
          <div className="my-2 border-t border-gray-700" />
          <ul className="space-y-1">
            {dataMenus.map(menu => (
              <li key={menu.key}>
                <button
                  className={`group w-full flex items-center gap-2 text-left px-3 py-2 rounded transition font-medium ${selectedMenu === menu.key ? 'bg-blue-700 font-bold' : 'hover:bg-gray-800'}`}
                  onClick={() => onSelectMenu(menu.key)}
                  title={!sidebarOpen ? menu.label : undefined}
                >
                  {React.cloneElement(menu.icon, { className: 'text-lg' })}
                  {sidebarOpen && <span className="text-sm">{menu.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {/* 하단 고정: 시스템 설정 */}
        <nav className="p-2 pb-4">
          <ul>
            <li>
              <button
                className={`group w-full flex items-center gap-2 text-left px-3 py-2 rounded transition font-medium ${selectedMenu === 'settings' ? 'bg-blue-700 font-bold' : 'hover:bg-gray-800'}`}
                onClick={() => onSelectMenu('settings')}
                title={!sidebarOpen ? '시스템 설정' : undefined}
              >
                <MdSettings className="text-lg" />
                {sidebarOpen && <span className="text-sm">시스템 설정</span>}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default AdminSidebar;
