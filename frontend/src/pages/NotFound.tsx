/**
 * 404 페이지 (페이지 찾을 수 없음) 컴포넌트
 *
 * 존재하지 않는 URL에 접근했을 때 표시되는 오류 페이지입니다.
 * 사용자 친화적인 메시지와 네비게이션 옵션을 제공합니다.
 *
 * 주요 기능:
 * - 404 오류 상황을 명확하게 안내
 * - 홈으로 돌아가기 링크 제공
 * - 이전 페이지로 돌아가기 옵션
 * - 인기 페이지 링크 제공
 * - 검색 기능 제공 (선택)
 *
 * UX 고려사항:
 * - 명확하고 친근한 오류 메시지
 * - 시각적으로 매력적인 디자인
 * - 사용자가 길을 잃지 않도록 네비게이션 제공
 * - 반응형 디자인
 *
 * SEO 고려사항:
 * - 적절한 HTTP 404 상태 코드 반환
 * - 검색엔진이 이해할 수 있는 구조
 * - 크롤링 차단 필요 시 robots.txt 설정
 *
 * 분석 고려사항:
 * - 404 발생 URL 추적
 * - 사용자 행동 패턴 분석
 * - 자주 발생하는 404 URL 수집
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import Button from '@/components/ui/Button';

/**
 * 인기 페이지 링크 데이터
 */
const popularPages = [
  {
    title: '홈페이지',
    path: '/',
    icon: '🏠',
    description: '메인 페이지로 돌아가기',
  },
  {
    title: '채팅 시작',
    path: '/chat',
    icon: '💬',
    description: '대원 AI 비서 이용하기',
  },
  {
    title: '로그인',
    path: '/login',
    icon: '🔐',
    description: '계정에 로그인하기',
  },
  {
    title: '회원가입',
    path: '/register',
    icon: '📝',
    description: '새 계정 만들기',
  },
];

/**
 * 404 페이지 메인 컴포넌트
 *
 * @returns {JSX.Element} 렌더링된 404 오류 페이지
 */
const NotFound: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // 컴포넌트 마운트 시 로그 출력 및 분석
  useEffect(() => {
    console.log('📍 404 페이지 접근됨');

    // 404 발생 상황 로깅 및 분석
    const notFoundInfo = {
      timestamp: new Date().toISOString(),
      requestedPath: location.pathname,
      search: location.search,
      referrer: document.referrer || 'direct',
      userAgent: navigator.userAgent,
    };

    console.warn('⚠️ 404 오류 발생:', notFoundInfo);

    // TODO: 실제 서비스에서는 분석 서비스로 전송
    // analytics.track('404_error', notFoundInfo)

    // 자주 발생하는 404 URL 패턴 감지
    const commonPatterns = [
      '/admin',
      '/api',
      '/dashboard',
      '/profile',
      '/settings',
    ];

    const matchedPattern = commonPatterns.find(pattern =>
      location.pathname.toLowerCase().includes(pattern),
    );

    if (matchedPattern) {
      console.info(
        `💡 가능한 의도된 페이지: ${matchedPattern} 관련 페이지로 보임`,
      );
    }

    // 페이지 타이틀 설정
    document.title = '404 - 페이지를 찾을 수 없습니다 | AI Chat Service';

    return () => {
      // 컴포넌트 언마운트 시 타이틀 복원
      document.title = 'AI Chat Service';
    };
  }, [location]);

  /**
   * 이전 페이지로 돌아가기 핸들러
   */
  const handleGoBack = () => {
    console.log('↩️ 이전 페이지로 돌아가기 시도');

    // 브라우저 히스토리 확인
    if (window.history.length > 1) {
      navigate(-1);
      console.debug('✅ 브라우저 히스토리로 이전 페이지 이동');
    } else {
      // 히스토리가 없으면 홈으로 이동
      console.debug('🏠 히스토리가 없어 홈페이지로 이동');
      navigate('/', { replace: true });
    }
  };

  /**
   * 홈페이지로 이동 핸들러
   */
  const handleGoHome = () => {
    console.log('🏠 홈페이지로 이동');
    navigate('/', { replace: true });
  };

  /**
   * 페이지 링크 클릭 핸들러
   */
  const handlePageClick = (pagePath: string, pageTitle: string) => {
    console.log(`🔗 404 페이지에서 ${pageTitle}(${pagePath})로 이동`);
  };

  /**
   * 문제 신고 핸들러
   */
  const handleReportIssue = () => {
    console.log('🐛 404 오류 신고');

    const reportData = {
      type: '404_error',
      url: window.location.href,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    };

    // TODO: 실제 구현에서는 이슈 트래킹 시스템으로 전송
    console.info('📋 오류 신고 데이터:', reportData);

    // 임시로 mailto 링크 사용
    const subject = encodeURIComponent('404 오류 신고');
    const body = encodeURIComponent(`
404 오류가 발생했습니다.

URL: ${window.location.href}
시간: ${new Date().toLocaleString('ko-KR')}
브라우저: ${navigator.userAgent}

추가 설명:
    `);

    window.location.href = `mailto:support@example.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full text-center">
        {/* 404 타이틀 */}
        <div className="mb-8">
          <h1
            className="text-9xl font-bold text-gray-300 dark:text-gray-600 mb-4"
            aria-label="404 오류"
          >
            404
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            페이지를 찾을 수 없습니다
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
            요청하신 페이지가 존재하지 않거나 이동되었습니다.
          </p>
          <p className="text-sm text-gray-500">
            URL을 다시 확인해 주시거나 아래 링크를 이용해 주세요.
          </p>
        </div>

        {/* 요청된 URL 표시 (디버깅용) */}
        {location.pathname !== '/' && (
          <div className="mb-8 p-4 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-600">요청된 페이지:</p>
            <code className="text-sm font-mono text-red-600 break-all">
              {location.pathname}
              {location.search}
            </code>
          </div>
        )}

        {/* 네비게이션 버튼들 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button
            onClick={handleGoBack}
            variant="outline"
            size="lg"
            className="px-6 py-3"
          >
            ← 이전 페이지
          </Button>

          <Button onClick={handleGoHome} size="lg" className="px-6 py-3">
            🏠 홈페이지로
          </Button>
        </div>

        {/* 인기 페이지 링크들 */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            자주 찾는 페이지
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {popularPages.map(page => (
              <Link
                key={page.path}
                to={page.path}
                onClick={() => handlePageClick(page.path, page.title)}
                className="block p-4 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 text-left"
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3" role="img" aria-hidden="true">
                    {page.icon}
                  </span>
                  <div>
                    <h4 className="font-medium text-gray-900">{page.title}</h4>
                    <p className="text-sm text-gray-500">{page.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 추가 도움말 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            도움이 필요하신가요?
          </h3>
          <div className="text-gray-600 space-y-2">
            <p>• 브라우저의 새로고침 버튼을 눌러보세요</p>
            <p>• URL 주소를 다시 확인해 주세요</p>
            <p>• 즐겨찾기나 링크가 정확한지 확인해 주세요</p>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-3">
              계속해서 문제가 발생한다면 고객지원팀에 문의해 주세요.
            </p>
            <Button
              variant="outline"
              onClick={handleReportIssue}
              className="text-sm"
            >
              🐛 문제 신고하기
            </Button>
          </div>
        </div>

        {/* 푸터 메시지 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">
            AI Chat Service Team • 고객지원: support@example.com
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
