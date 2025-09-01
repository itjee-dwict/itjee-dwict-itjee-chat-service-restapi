/**
 * 홈페이지 컴포넌트
 *
 * 대원 AI 비서의 메인 랜딩 페이지입니다.
 * 서비스 소개, 주요 기능, 시작하기 버튼 등을 포함합니다.
 *
 * 주요 기능:
 * - 서비스 소개 및 특징 설명
 * - 채팅 시작 및 로그인 링크 제공
 * - 반응형 디자인으로 모든 디바이스 지원
 * - 매력적인 그라데이션 배경과 카드 레이아웃
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';

/**
 * 서비스 특징 데이터
 */
const features = [
  {
    id: 'ai-powered',
    icon: '🤖',
    title: 'AI 기반 답변',
    description: '고급 AI 모델을 활용한 정확하고 신속한 답변 제공',
    bgColor:
      'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'multimodal',
    icon: '🎯',
    title: '멀티모달 지원',
    description: '텍스트, 이미지, 음성을 통한 다양한 커뮤니케이션 방식',
    bgColor:
      'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    id: 'realtime',
    icon: '⚡',
    title: '실시간 응답',
    description: '실시간 WebSocket 연결을 통한 즉각적인 응답',
    bgColor:
      'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    id: 'secure',
    icon: '🔐',
    title: '보안 우선',
    description: '엔드투엔드 암호화로 안전한 대화 보장',
    bgColor: 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20',
    iconColor: 'text-red-600 dark:text-red-400',
  },
  {
    id: 'analytics',
    icon: '📊',
    title: '상세한 분석',
    description: '대화 품질 및 사용자 만족도 실시간 모니터링',
    bgColor:
      'from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
  },
  {
    id: 'support',
    icon: '🎧',
    title: '24/7 지원',
    description: '언제든지 이용 가능한 AI 고객 지원 서비스',
    bgColor:
      'from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
];

const themeOptions = [
  {
    key: 'light',
    label: '라이트',
    image: '/assets/images/theme-light.png',
    desc: '밝고 산뜻한 기본 테마',
  },
  {
    key: 'dark',
    label: '다크',
    image: '/assets/images/theme-dark.png',
    desc: '눈에 편안한 어두운 테마',
  },
  {
    key: 'glass',
    label: '글래스모피즘',
    image: '/assets/images/theme-glass.png',
    desc: '투명하고 세련된 글래스 효과',
  },
];

/**
 * 홈페이지 메인 컴포넌트
 *
 * @returns {JSX.Element} 렌더링된 홈페이지
 */
const Home: React.FC = () => {
  const { showToast } = useToast();

  // 컴포넌트 마운트 시 로그 출력
  useEffect(() => {
    console.log('🏠 홈페이지 컴포넌트 로드됨');

    // 페이지 방문 이벤트 트래킹 (실제 서비스에서는 Analytics 서비스 사용)
    if (typeof window !== 'undefined') {
      console.log('📊 홈페이지 방문 기록:', {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer || 'direct',
      });
    }
  }, []);

  /**
   * 채팅 시작 버튼 클릭 핸들러
   */
  const handleStartChat = () => {
    console.log('🚀 채팅 시작 버튼 클릭됨');
    showToast('채팅이 곧 시작됩니다! 🚀', 'success');
    // 추가적인 트래킹이나 로직이 필요한 경우 여기에 구현
  };

  /**
   * 로그인 버튼 클릭 핸들러
   */
  const handleLogin = () => {
    console.log('🔐 로그인 버튼 클릭됨');
    // 추가적인 트래킹이나 로직이 필요한 경우 여기에 구현
  };

  const [showThemePopup, setShowThemePopup] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark' | 'system'>('system');
  const themeBtnRef = React.useRef<HTMLButtonElement>(null);

  // 팝업 위치 계산
  const [popupPos, setPopupPos] = useState<{top: number, left: number} | null>(null);
  const handleThemeBtnClick = () => {
    if (themeBtnRef.current) {
      const rect = themeBtnRef.current.getBoundingClientRect();
      setPopupPos({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX,
      });
    }
    setShowThemePopup((v) => !v);
  };

  // 테마 선택 핸들러 (즉시 적용 및 팝업 닫기)
  const handleThemeSelect = (theme: 'light' | 'dark' | 'system') => {
    setSelectedTheme(theme);
    setShowThemePopup(false);
  };

  // 테마 라벨 및 아이콘
  const themeMeta = {
    light: { label: '라이트', icon: <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/><path d="M12 1v2m0 18v2m11-11h-2M3 12H1m16.95 7.07l-1.41-1.41M6.34 6.34l-1.41-1.41m12.02 0l-1.41 1.41M6.34 17.66l-1.41 1.41" strokeLinecap="round"/></svg> },
    dark: { label: '다크', icon: <svg className="w-5 h-5 text-gray-700 dark:text-gray-200" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" /></svg> },
    system: { label: '시스템', icon: <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 4v1m0 14v1m8-8h1M3 12H2m15.07 7.07l-.71-.71M6.34 6.34l-.71-.71m12.02 0l-.71.71M6.34 17.66l-.71.71" strokeLinecap="round"/></svg> },
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4 py-16">
        {/* 히어로 섹션 */}
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-bold text-gray-900 dark:text-gray-100 mb-6 leading-tight">
            <span className="text-gray-800 dark:text-gray-200">
              대원 AI 비서
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
            최첨단 AI 기술로 더 빠르고 정확한 업무지원 서비스를 경험하세요. <br />
            텍스트, 이미지, 음성을 통한 멀티모달 커뮤니케이션이 가능합니다.
          </p>

          {/* CTA 버튼들 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/chat" onClick={handleStartChat}>
              <Button
                size="lg"
                className="px-12 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-none bg-blue-600 hover:bg-blue-700 text-white"
              >
                🚀 채팅 시작하기
              </Button>
            </Link>
            <Link to="/login" onClick={handleLogin}>
              <Button
                variant="outline"
                size="lg"
                className="px-12 py-4 text-lg font-semibold border-2 border-blue-600 text-blue-600 bg-white hover:bg-blue-50 transition-all duration-300"
              >
                🔐 로그인
              </Button>
            </Link>
          </div>

          {/* 통계/신뢰도 지표 */}
          <div className="flex flex-wrap justify-center gap-8 mb-20 text-center">
            <div className="rounded-lg px-6 py-4 shadow-md border bg-white border-gray-200">
              <div className="text-2xl font-bold text-blue-600">
                99.9%
              </div>
              <div className="text-sm text-gray-500">
                서비스 가동률
              </div>
            </div>
            <div className="rounded-lg px-6 py-4 shadow-md border bg-white border-gray-200">
              <div className="text-2xl font-bold text-blue-600">
                &lt; 1초
              </div>
              <div className="text-sm text-gray-500">
                평균 응답 시간
              </div>
            </div>
            <div className="rounded-lg px-6 py-4 shadow-md border bg-white border-gray-200">
              <div className="text-2xl font-bold text-blue-600">
                95%
              </div>
              <div className="text-sm text-gray-500">
                고객 만족도
              </div>
            </div>
          </div>
        </div>

        {/* 특징 섹션 */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4 text-gray-900 dark:text-white">
            왜 저희 서비스를 선택해야 할까요?
          </h2>
          <p className="text-lg text-center mb-12 max-w-2xl mx-auto text-gray-600 dark:text-gray-300">
            혁신적인 AI 기술과 사용자 중심의 설계로 최고의 고객 지원 경험을 제공합니다.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map(feature => (
              <div
                key={feature.id}
                className="p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border bg-white border-gray-200"
              >
                <div className="text-5xl mb-6 text-center text-blue-600">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-center text-gray-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-center leading-relaxed text-gray-600 dark:text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 CTA 섹션 */}
        <div className="text-center mt-20 rounded-2xl p-12 shadow-lg border bg-white border-gray-200">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
            지금 바로 시작해보세요!
          </h2>
          <p className="text-lg mb-8 text-gray-600 dark:text-gray-300">
            몇 초 만에 가입하고 대원 AI 비서를 경험해보세요.
          </p>
          <Link to="/register">
            <Button size="lg" className="px-8 py-3 text-lg font-semibold border-none bg-blue-600 hover:bg-blue-700 text-white">
              무료로 시작하기 →
            </Button>
          </Link>
        </div>

        {/* 테마 선택 팝업 */}
        {showThemePopup && popupPos && (
          <div
            className="absolute z-50 rounded-xl shadow-xl border p-4 w-80 animate-fade-in bg-white border-gray-200 text-gray-900"
            style={{
              top: popupPos.top,
              left: popupPos.left,
            }}
          >
            <h3 className="text-base font-bold mb-3 text-center">테마 선택</h3>
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map(option => (
                <button
                  key={option.key}
                  className={`flex flex-col items-center p-2 rounded-lg border-2 transition-all duration-200 focus:outline-none
                    ${selectedTheme === option.key
                      ? 'border-blue-600 ring-2 ring-blue-300 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-blue-600 hover:bg-blue-50'}
                  `}
                  onClick={() => handleThemeSelect(option.key as 'light' | 'dark' | 'system')}
                  aria-label={option.label}
                >
                  <img src={option.image} alt={option.label} className="w-12 h-12 object-cover rounded mb-1 shadow" />
                  <span className="font-semibold text-xs mb-0.5">{option.label}</span>
                  <span className="text-[10px] text-center">{option.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
