import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { CogIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import type { Theme } from '../../types/theme';
import ChatUserMenu from '../chat/ChatUserMenu';

const Header: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setShowThemeMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const themeOptions: { key: Theme; label: string; icon: React.ReactNode }[] = [
    {
      key: 'light',
      label: '라이트',
      icon: <SunIcon className="w-5 h-5 text-yellow-400" />,
    },
    {
      key: 'dark',
      label: '다크',
      icon: <MoonIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />,
    },
    {
      key: 'system',
      label: '시스템',
      icon: <CogIcon className="w-5 h-5 text-blue-500" />,
    },
  ];

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8" style={{ height: 100, minHeight: 100 }}>
      <div className="flex items-center justify-between h-full">
        {/* 좌측: 로고 */}
        <Link to="/" className="flex items-center gap-3 font-extrabold text-2xl h-full select-none group">
          {/* 심플 AI 로고 아이콘 (파란색 그라데이션) + DW 텍스트 */}
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 via-blue-600 to-blue-400 shadow-md group-hover:scale-105 transition-transform relative">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="white" fillOpacity="0.15"/>
              <path d="M16 8a8 8 0 100 16 8 8 0 000-16zm0 2a6 6 0 110 12 6 6 0 010-12zm0 2.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill="#2563eb"/>
            </svg>
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-extrabold text-white text-lg tracking-tight select-none drop-shadow-md dw-logo-text">
              DW
            </span>
          </span>
          <span className="bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 bg-clip-text text-transparent drop-shadow font-extrabold tracking-tight text-2xl md:text-3xl dark:from-blue-300 dark:via-blue-400 dark:to-blue-500">
            대원 AI 비서
          </span>
        </Link>
        {/* 우측: 메뉴 및 사용자 */}
        <div className="flex items-center space-x-8">
          <nav className="flex items-center space-x-6">
            <Link to="/guide" className="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">이용안내</Link>
            <Link to="/cases" className="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">활용사례</Link>
            <Link to="/contact" className="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">문의하기</Link>
          </nav>
          <div className="flex items-center space-x-4 relative">
            {/* 테마 토글 버튼 */}
            <div className="relative" ref={themeMenuRef}>
              <button
                onClick={() => setShowThemeMenu(v => !v)}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-100 via-white to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 border border-blue-200 dark:border-gray-700 shadow hover:scale-105 hover:shadow-lg transition-all text-blue-700 dark:text-blue-200 font-semibold"
                title="테마 변경"
                aria-label="테마 변경"
              >
                {themeOptions.find(opt => opt.key === theme)?.icon}
                <span className="hidden sm:inline">{themeOptions.find(opt => opt.key === theme)?.label || '테마'}</span>
              </button>
              {showThemeMenu && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50 border border-gray-200 dark:border-gray-700">
                  {themeOptions.map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => { setTheme(opt.key); setShowThemeMenu(false); }}
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors
                        ${theme === opt.key
                          ? 'bg-blue-100 dark:bg-blue-900 font-bold text-blue-700 dark:text-blue-200'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'}
                      `}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* 사용자 메뉴 드롭다운: ChatUserMenu 재사용 */}
            <div className="relative flex items-center">
              <ChatUserMenu sidebarOpen={true} popupPosition="bottom" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
