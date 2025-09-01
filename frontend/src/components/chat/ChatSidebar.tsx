import React, { useState } from 'react';
import { useChatSessions } from '../../contexts/ChatContext';
import ChatUserMenu from './ChatUserMenu';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useToast } from '@/contexts/ToastContext';

interface ChatSidebarProps {
  onSelectSession: (id: string) => void;
  selectedSessionId?: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ onSelectSession, selectedSessionId, sidebarOpen, setSidebarOpen }) => {
  const { sessions, isLoading, createSession, deleteSession } = useChatSessions();
  const { showToast } = useToast();
  // 새 채팅 생성
  const handleCreateSession = async () => {
    try {
      const session = await createSession({
        title: '새 채팅',
        type: 'chat', // DB 체크 제약조건에 맞게 수정
        settings: {
          ai_enabled: true,
          ai_model: 'gpt-4',
          language: 'ko',
          auto_translate: false,
          allow_file_upload: true,
          is_public: false,
          notifications_enabled: true,
        },
      });
      showToast('새 채팅 세션이 생성되었습니다.', 'success');
      onSelectSession(session.id);
    } catch (e) {
      showToast('채팅 세션 생성에 실패했습니다.', 'error');
    }
  };
  // 세션 삭제
  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    try {
      await deleteSession(sessionId);
      showToast('채팅 세션이 삭제되었습니다.', 'success');
      // 삭제된 세션이 현재 선택된 세션이면, 남은 세션 중 첫 번째로 자동 전환
      if (selectedSessionId === sessionId) {
        const remain = sessions.filter(s => s.id !== sessionId);
        if (remain.length > 0) {
          onSelectSession(remain[0].id);
        }
      }
    } catch (e) {
      showToast('채팅 세션 삭제에 실패했습니다.', 'error');
    }
  };

  return (
    <aside
      className={`h-full flex flex-col transition-all duration-200 shadow-xl
        ${sidebarOpen ?
          'w-72 min-w-[288px] max-w-[320px] bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-200 dark:border-gray-800'
          :
          'w-[51px] min-w-[51px] max-w-[51px] bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-r border-gray-200 dark:border-gray-800 items-center'
        }`
      }
      style={{boxShadow: sidebarOpen ? '0 4px 32px 0 rgba(0,0,0,0.08)' : '0 2px 8px 0 rgba(0,0,0,0.06)'}}
    >
      {/* 상단: 로고 + 토글 */}
      <div className={`flex items-center ${sidebarOpen ? 'justify-between px-4 py-4' : 'justify-center py-4'} border-b border-gray-100 dark:border-gray-800 select-none`}>
        {sidebarOpen && (
          <Link to="/" className="flex items-center gap-3 group">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 via-blue-600 to-blue-400 shadow-md group-hover:scale-105 transition-transform relative">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="white" fillOpacity="0.15"/>
                <path d="M16 8a8 8 0 100 16 8 8 0 000-16zm0 2a6 6 0 110 12 6 6 0 010-12zm0 2.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill="#2563eb"/>
              </svg>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-extrabold text-white text-lg tracking-tight select-none drop-shadow-md dw-logo-text">DW</span>
            </span>
            <span className="bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 bg-clip-text text-transparent drop-shadow font-extrabold tracking-tight text-xl md:text-2xl dark:from-blue-300 dark:via-blue-400 dark:to-blue-500 ml-2">
              대원 AI 비서
            </span>
          </Link>
        )}
        <button
          type="button"
          className={`w-9 h-9 flex items-center justify-center rounded-full bg-white/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 shadow hover:bg-blue-100 dark:hover:bg-blue-900 transition ${sidebarOpen ? 'ml-2' : ''}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? '사이드바 숨기기' : '사이드바 보이기'}
        >
          {sidebarOpen ? <ChevronLeftIcon className="w-5 h-5 text-blue-500" /> : <ChevronRightIcon className="w-5 h-5 text-blue-500" />}
        </button>
        {!sidebarOpen && (
          <></>
        )}
      </div>
      {/* 새 채팅: 헤더 하단, 카드형 아이콘+텍스트 */}
      {sidebarOpen && (
        <div className="px-4 pt-3 pb-2 border-b border-gray-100 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70">
          <div
            className="group flex items-center gap-2 w-full py-2 px-3 rounded-xl cursor-pointer bg-gradient-to-br from-blue-100/80 to-blue-200/60 dark:from-blue-900/40 dark:to-blue-800/30 hover:bg-blue-500/90 hover:from-blue-500/90 hover:to-blue-400/80 transition shadow-sm mb-1 select-none"
            onClick={handleCreateSession}
            tabIndex={0}
            role="button"
            title="새 채팅 시작"
            style={{ outline: 'none' }}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleCreateSession(); }}
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 group-hover:bg-white text-white group-hover:text-blue-600 text-lg font-bold transition">
              <PlusIcon className="w-5 h-5" />
            </span>
            <span className="ml-1 text-base font-semibold text-blue-700 dark:text-blue-200 group-hover:text-white transition">새 채팅</span>
          </div>
        </div>
      )}
      {/* 채팅 세션 목록 */}
      <div className={`flex-1 overflow-y-auto w-full ${sidebarOpen ? 'py-4 px-2' : 'py-2 px-0'} scrollbar-thin scrollbar-thumb-blue-200 dark:scrollbar-thumb-gray-700`}
        style={{scrollbarWidth:'thin'}}>
        {sidebarOpen ? (
          isLoading ? (
            <div className="p-4 text-gray-400">로딩 중...</div>
          ) : sessions.length === 0 ? (
            <div className="p-4 text-gray-400">채팅 내역이 없습니다.</div>
          ) : (
            <ul className="space-y-2">
              {sessions.map(session => (
                <li
                  key={session.id}
                  className={`group relative flex items-center gap-2 px-4 py-3 rounded-xl cursor-pointer bg-white/70 dark:bg-gray-800/70 hover:bg-blue-50 dark:hover:bg-gray-800 border border-transparent hover:border-blue-300 dark:hover:border-blue-600 shadow-sm transition-colors mb-1 ${selectedSessionId === session.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40 font-semibold' : ''}`}
                  onClick={() => onSelectSession(session.id)}
                  title={sidebarOpen ? undefined : (session.title || '새 채팅')}
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-lg font-bold mr-1">
                    💬
                  </span>
                  {sidebarOpen && (
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-base font-medium text-gray-900 dark:text-gray-100">{session.title || '새 채팅'}</div>
                      <div className="text-xs text-gray-400 truncate">{session.updated_at ? new Date(session.updated_at).toLocaleString() : ''}</div>
                    </div>
                  )}
                  {sidebarOpen && (
                    <button
                      type="button"
                      className="ml-2 w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-800 text-red-500 hover:text-red-700 dark:hover:text-red-300 transition"
                      title="채팅 세션 삭제"
                      onClick={e => handleDeleteSession(e, session.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>
      {/* 하단 고정 사용자 메뉴 */}
      {sidebarOpen && (
        <div className="w-full border-t border-gray-100 dark:border-gray-800" />
      )}
      <div className={`sticky bottom-0 z-10 w-full flex justify-center pb-2 pt-2 ${sidebarOpen ? 'bg-white/80 dark:bg-gray-900/80' : 'bg-transparent'}`}>
        <ChatUserMenu sidebarOpen={sidebarOpen} popupPosition="top" />
      </div>
    </aside>
  );
};

export default ChatSidebar;
