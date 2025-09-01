import React, { useState, useRef, useEffect } from 'react';
import { MdMenu } from 'react-icons/md';
import { UserIcon, CogIcon, PowerIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * 어드민 상단 헤더 컴포넌트 (삼선버튼/서비스명/유저)
 * - ChatSidebar의 사용자 메뉴와 동일한 스타일/팝업 구성
 * - ITJEE 가이드라인: 한글 주석, 파일명 규칙
 */
const AdminHeader: React.FC<{ sidebarOpen: boolean; setSidebarOpen: (open: boolean) => void }> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isMobile = window.innerWidth < 768;
  const navigate = useNavigate(); // 홈 이동용

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getUserInitial = () => {
    if (user?.full_name) return user.full_name.charAt(0).toUpperCase();
    if (user?.username) return user.username.charAt(0).toUpperCase();
    return 'G';
  };

  // ChatUserMenu와 동일한 아바타 스타일 적용
  const getUserAvatar = () => {
    if (user?.avatar_url) {
      return (
        <span className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-r from-blue-100 via-white to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 shadow">
          <img
            src={user.avatar_url}
            alt={user.full_name || user.username || '프로필'}
            className="w-7 h-7 rounded-full object-cover"
          />
        </span>
      );
    }
    // 없으면 사용자명의 첫글자 표시
    return (
      <span className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-r from-blue-100 via-white to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 shadow text-blue-700 dark:text-blue-200 font-bold text-lg select-none">
        {getUserInitial()}
      </span>
    );
  };

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    navigate('/'); // 로그아웃 후 홈으로 이동
  };

  return (
    <header className="w-full h-16 flex items-center justify-between px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm z-10">
      {/* 좌측: 삼선버튼 + 서비스명 */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-blue-100 dark:hover:bg-blue-900 transition"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? '사이드바 숨기기' : '사이드바 보이기'}
        >
          <MdMenu className="w-4 h-4 text-blue-600" />
        </button>
        <span className="font-extrabold text-base md:text-lg bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 bg-clip-text text-transparent tracking-tight select-none">
          대원 AI 비서
        </span>
      </div>
      {/* 우측: 사용자 메뉴 (로그인 상태에 따라 분기) */}
      <div className="relative flex items-center" ref={userMenuRef}>
        {!user ? (
          <button
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-blue-500 via-blue-400 to-blue-600 text-white font-bold shadow-lg hover:from-blue-600 hover:to-blue-700 hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            onClick={() => navigate('/login')}
            title="로그인"
          >
            <UserIcon className="w-5 h-5 text-white animate-bounce" />
            <span className="tracking-tight text-base drop-shadow">로그인</span>
          </button>
        ) : (
          <>
            <button
              onClick={() => setShowUserMenu(v => !v)}
              className="flex items-center gap-2 px-4 py-2 h-11 rounded-full bg-gradient-to-r from-blue-100 via-white to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 border border-blue-200 dark:border-gray-700 shadow hover:scale-105 hover:shadow-lg transition-all text-blue-700 dark:text-blue-200 font-semibold"
              title="사용자 메뉴"
              aria-label="사용자 메뉴"
              aria-expanded={showUserMenu ? "true" : "false"}
            >
              {getUserAvatar()}
              {!isMobile && (
                <span className="text-sm font-semibold text-gray-900 dark:text-white hidden md:block">
                  {user?.full_name || user?.username || '게스트'}
                </span>
              )}
            </button>
            {showUserMenu && (
              <div
                className="absolute right-0 top-full w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50 border border-gray-200 dark:border-gray-700"
                style={{ maxWidth: 'calc(100vw - 16px)', marginTop: '2px' }}
              >
                <div className="py-1">
                  <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    <div className="font-medium text-gray-900 dark:text-white">{user?.full_name || user?.username || '게스트'}</div>
                    <div className="text-xs truncate">{user?.email || '로그인 필요'}</div>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <UserIcon className="mr-3 h-4 w-4" />프로필
                  </Link>
                  <Link
                    to="/admin"
                    className="flex items-center px-4 py-2 text-sm text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <CogIcon className="mr-3 h-4 w-4" />어드민
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <CogIcon className="mr-3 h-4 w-4" />설정
                  </Link>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <PowerIcon className="mr-3 h-4 w-4" />로그아웃
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
};

export default AdminHeader;
