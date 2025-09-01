/**
 * 메인 레이아웃 컴포넌트
 *
 * 애플리케이션의 전체적인 구조와 공통 UI 요소들을 제공합니다.
 * 헤더, 메인 콘텐츠 영역, 푸터로 구성되며, 모든 페이지에서 공통으로 사용됩니다.
 *
 * 주요 구성 요소:
 * - 헤더: 로고, 네비게이션 메뉴, 사용자 정보 (고정)
 * - 메인: 페이지별 콘텐츠가 렌더링되는 영역 (스크롤)
 * - 푸터: 저작권 정보, 추가 링크 (고정)
 *
 * 반응형 디자인:
 * - 모바일: 햄버거 메뉴, 스택형 레이아웃
 * - 태블릿: 축약된 네비게이션
 * - 데스크톱: 전체 네비게이션 표시
 *
 * 접근성:
 * - 키보드 네비게이션 지원
 * - 스크린 리더 친화적 구조
 * - ARIA 랜드마크 사용
 *
 * 사용 예시:
 * ```tsx
 * <Layout>
 *   <HomePage />
 * </Layout>
 * ```
 */

import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { ThemeProvider } from '../../contexts/ThemeContext';
import './layout.css';

/**
 * 레이아웃 컴포넌트 Props 인터페이스
 */
interface LayoutProps {
  /** 메인 콘텐츠 영역에 렌더링될 자식 요소들 */
  children: React.ReactNode;
}

/**
 * 메인 레이아웃 컴포넌트
 *
 * @param children - 메인 콘텐츠 영역에 표시할 컴포넌트들
 * @returns 전체 페이지 레이아웃
 */
const Layout: React.FC<LayoutProps> = ({ children }) => (
  <ThemeProvider>
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* 헤더: 상단 고정 */}
      <header
        className="main-header-fixed"
        aria-label="사이트 헤더"
      >
        <Header />
      </header>
      {/* 메인: 헤더/푸터 높이만큼 패딩, 스크롤 영역 */}
      <main
        className="main-content-area"
        aria-label="메인 콘텐츠"
      >
        {children}
      </main>
      {/* 푸터: 하단 고정 */}
      <footer
        className="main-footer-fixed"
        aria-label="사이트 푸터"
      >
        <Footer />
      </footer>
    </div>
  </ThemeProvider>
);

// 기본 내보내기
export default Layout;
