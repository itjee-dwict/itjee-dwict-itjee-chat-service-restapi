/**
 * 대원 AI 비서 메인 애플리케이션 컴포넌트
 *
 * 이 컴포넌트는 React 기반 대원 AI 비서의 최상위 컴포넌트입니다.
 * 다음과 같은 주요 기능을 제공합니다:
 *
 * 주요 기능:
 * - 라우팅 관리: React Router를 통한 페이지 네비게이션
 * - 상태 관리: React Query를 통한 서버 상태 관리
 * - 알림 시스템: React Hot Toast를 통한 사용자 알림
 * - 레이아웃 관리: 공통 레이아웃 컴포넌트 적용
 *
 * 페이지 구성:
 * - 홈페이지: 서비스 소개 및 시작 페이지
 * - 채팅: AI와의 대화 페이지
 * - 로그인/회원가입: 사용자 인증 페이지
 * - 프로필: 사용자 정보 관리 페이지
 * - 관리자: 시스템 관리 페이지
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

// 테마 관리 (간단한 버전)
import './utils/themeToggle';

// 레이아웃 컴포넌트
import Layout from './components/layout/Layout';
import ChatLayout from './components/layout/ChatLayout';

// 페이지 컴포넌트들
import Chat from './pages/chat/Chat';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import NotFound from './pages/NotFound';
import Profile from './pages/auth/Profile';
import Register from './pages/auth/Register';
import { ChatProvider } from './contexts/ChatContext';
import Guide from './pages/Guide';
import Cases from './pages/Cases';
import Contact from './pages/Contact';
import { ToastProvider } from './contexts/ToastContext';
import Admin from './pages/admin/Admin';

/**
 * React Query 클라이언트 설정
 *
 * 서버 상태 관리를 위한 React Query 설정입니다.
 * 캐시 시간과 stale 시간을 적절히 설정하여 성능을 최적화합니다.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5분 - 데이터가 신선한 것으로 간주되는 시간
      cacheTime: 10 * 60 * 1000, // 10분 - 캐시에 보관되는 시간
      retry: 2, // 실패 시 재시도 횟수
      refetchOnWindowFocus: false, // 윈도우 포커스 시 재요청 비활성화
    },
    mutations: {
      retry: 1, // 뮤테이션 실패 시 재시도 횟수
    },
  },
});

/**
 * 메인 애플리케이션 컴포넌트
 *
 * 애플리케이션의 전체 구조를 정의하고 필요한 Provider들을 설정합니다.
 * 라우팅, 상태 관리, 알림 시스템 등의 전역 설정을 포함합니다.
 *
 * @returns {JSX.Element} 렌더링된 애플리케이션
 */
function App(): JSX.Element {
  console.log('🚀 대원 AI 비서 애플리케이션 시작');

  return (
    <QueryClientProvider client={queryClient}>
      {/* 개발 환경에서만 React Query 개발자 도구 표시 */}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}

      <Router>
        <ToastProvider>
          <ChatProvider>
            <Routes>
              {/* 채팅만 별도 레이아웃 */}
              <Route path="/chat" element={
                <ChatLayout>
                  <Chat />
                </ChatLayout>
              } />
              {/* 어드민도 별도 레이아웃 */}
              <Route path="/admin/*" element={<Admin />} />
              {/* 나머지 페이지는 기존 Layout */}
              <Route path="*" element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/guide" element={<Guide />} />
                    <Route path="/cases" element={<Cases />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Layout>
              } />
            </Routes>
          </ChatProvider>
        </ToastProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
