import React, { useState, useRef, useEffect } from 'react';
import ChatSidebar from '../../components/chat/ChatSidebar';
import { useChatSessions, useChatMessages } from '../../contexts/ChatContext';
import { ArrowUpIcon, PlusIcon, MicrophoneIcon, ChevronDownIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import Footer from '../../components/layout/Footer';
import { useToast } from '@/contexts/ToastContext';
import chatService from '../../services/chatService';
import ChatWidgets from '../../components/chat/ChatWidgets';
import { isValidUUID } from '../../utils/uuid';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

const Chat = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, navigate, location]);

  const { sessions, currentSession, loadSession, createSession } = useChatSessions();
  const { messages, sendMessage, isSendingMessage } = useChatMessages();
  const { showToast } = useToast();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showToolMenu, setShowToolMenu] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [selectedModel, setSelectedModel] = useState('GPT-4');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [agents, setAgents] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const toolMenuRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null); // 모델 선택 팝업 참조

  // 모델 타입 정의 (ITJEE 가이드라인: 한글 주석)
  /**
   * AI 모델 정보 타입
   */
  type ModelType = {
    id: string;
    name: string;
  };
  // mock 모델 목록 (향후 관리자 연동)
  const [showModelMenu, setShowModelMenu] = useState<boolean>(false);

  // 세션이 없으면 자동 생성
  useEffect(() => {
    // 세션이 없을 때만 1회만 생성 (무한 루프 방지)
    if (!currentSession && sessions.length === 0) {
      createSession({
        title: '새 질문',
        type: 'chat',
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
    }
    // 잘못된 session_id일 때는 안내만 하고, 세션 생성은 하지 않음
    else if (currentSession && !isValidUUID(currentSession.id)) {
      showToast('세션 ID가 유효하지 않습니다. 새로고침 후 다시 시도해 주세요.', 'error');
      // createSession 호출 제거!
    }
    // showToast는 의존성 배열에서 제외 (함수 불변)
  }, [currentSession, sessions, createSession]);

  // DB에서 에이전트/모델 목록을 불러와 상태로 관리
  useEffect(() => {
    const fetchAgentsAndModels = async () => {
      try {
        const [agentsRes, modelsRes] = await Promise.all([
          chatService.getAgents(),
          chatService.getModels(),
        ]);
        setAgents(agentsRes);
        setModels(modelsRes);
      } catch (err) {
        showToast('에이전트/모델 목록을 불러오지 못했습니다.', 'error');
      }
    };
    fetchAgentsAndModels();
  }, []);

  // 최근 선택한 모델을 localStorage에 저장
  useEffect(() => {
    if (selectedModel) {
      localStorage.setItem('last_selected_model', selectedModel);
    }
  }, [selectedModel]);

  // 모델 목록이 변경되면 기본 모델 선택 로직 적용
  useEffect(() => {
    if (models.length > 0) {
      // 채팅 기록이 없으면 첫 번째 모델, 있으면 최근 선택한 모델
      const lastModel = localStorage.getItem('last_selected_model');
      if (messages.length === 0) {
        setSelectedModel(models[0].id);
      } else if (lastModel && models.some((m: any) => m.id === lastModel)) {
        setSelectedModel(lastModel);
      } else {
        setSelectedModel(models[0].id);
      }
    }
  }, [models, messages]);

  // 세션 선택 시 session_id 유효성 검사 및 동기화 (3번)
  const handleSelectSession = async (sessionId: string) => {
    if (!isValidUUID(sessionId)) {
      showToast('유효하지 않은 세션입니다. 새로고침 후 다시 시도해 주세요.', 'error');
      return;
    }
    await loadSession(sessionId);
    setQuestion('');
    // localStorage에 동기화
    localStorage.setItem('session_id', sessionId);
  };

  // 에이전트 선택 시 서버로 메시지 전송하지 않고 상태만 변경
  const handleAgentSelect = (agentId: string) => {
    setSelectedAgent(agentId);
    showToast(`${agents.find(a => a.id === agentId)?.name || agentId} 에이전트 선택`, 'info');
  };

  // 메시지 전송 시 agent/model 정보를 포함하여 서버로 전송
  const handleSendMessage = async () => {
    if (!question.trim()) return;
    if (!selectedAgent || !selectedModel) {
      showToast('에이전트와 모델을 선택해 주세요.', 'warning');
      return;
    }
    if (!currentSession || !isValidUUID(currentSession.id)) {
      showToast('채팅 세션이 준비되지 않았거나 세션 ID가 유효하지 않습니다.', 'error');
      return;
    }
    await sendMessage(currentSession.id, {
      content: question,
      metadata: {
        agent_id: selectedAgent,
        model_id: selectedModel,
      },
    });
    setQuestion('');
  };

  // 메시지 전송
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[handleSubmit] 진입', { question, currentSession, selectedAgent, selectedModel });
    if (!question.trim()) {
      showToast('질문을 입력하세요.', 'warning');
      return;
    }
    if (!currentSession || !isValidUUID(currentSession.id)) {
      showToast('채팅 세션이 준비되지 않았거나 세션 ID가 유효하지 않습니다.', 'error');
      return;
    }
    setIsLoading(true);
    try {
      // 1. 사용자 메시지 추가 (에이전트/모델 정보 포함)
      await sendMessage(currentSession.id, {
        content: question,
        type: 'text',
        metadata: {
          agent_id: selectedAgent,
          model_id: selectedModel,
        },
      });
      setQuestion('');
      showToast('메시지가 성공적으로 전송되었습니다.', 'success');
      console.log('[handleSubmit] 메시지 전송 성공');

      // 2. 에이전트가 선택되지 않은 경우에만 OpenAI 답변 요청 및 AI 메시지 추가
      if (!selectedAgent) {
        const aiAnswer = await chatService.askOpenAI([
          { role: 'user', content: question }
        ], selectedModel.toLowerCase().includes('gpt-4') ? 'gpt-4o' : 'gpt-3.5-turbo');
        await sendMessage(currentSession.id, {
          content: aiAnswer,
          type: 'text',
          metadata: { role: 'ai', model_id: selectedModel },
        });
      }
    } catch (err) {
      showToast('메시지 전송 또는 AI 답변에 실패했습니다.', 'error');
      console.error('[handleSubmit] 메시지 전송/AI 답변 실패', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 음성 입력 처리 예시 함수
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      showToast('이 브라우저는 음성 인식을 지원하지 않습니다.', 'error');
      return;
    }

    // 크로스 브라우저 지원
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'ko-KR'; // 한국어 인식
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsRecording(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuestion((prev) => prev ? prev + ' ' + transcript : transcript);
      setIsRecording(false);
    };

    recognition.onerror = (event: any) => {
      showToast('음성 인식 오류: ' + event.error, 'error');
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  // 파일 업로드 처리 예시 함수
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showToast(`파일 업로드: ${file.name}`, 'info');
    }
  };

  // 추천 질문 목록
  const suggestedQuestions = [
    '오늘 주요 기술 뉴스를 요약해줘',
    '2025년 AI 트렌드 분석 리포트 만들어줘',
    '최신 마케팅 전략에 대해 연구해줘',
    '글로벌 경제 동향을 분석해줘',
  ];
  // 오늘의 하이라이트 데이터
  const todayHighlights = [
    {
      title: 'AI 기술 혁신',
      description: 'ChatGPT-5 출시 소식과 업계 영향',
      time: '2시간 전',
      category: '기술',
      trend: '+15%',
    },
    {
      title: '글로벌 시장 분석',
      description: '2025년 Q1 주요 시장 동향',
      time: '4시간 전',
      category: '경제',
      trend: '+8%',
    },
    {
      title: '헬스케어 혁신',
      description: '의료용 AI 로봇 상용화 시작',
      time: '6시간 전',
      category: '의료',
      trend: '+12%',
    },
  ];
  // 오늘의 리포트 데이터
  const todayReports = [
    {
      title: 'AI 시장 분석 보고서',
      description: '2025년 AI 시장 전망과 주요 기업 동향',
      readTime: '15분',
      category: '시장분석',
      status: '완료',
    },
    {
      title: '신재생 에너지 동향',
      description: '전 세계 태양광 산업 현황과 전망',
      readTime: '12분',
      category: '에너지',
      status: '진행중',
    },
  ];
  // 오늘의 에이전트 데이터
  const todayAgents = [
    {
      name: '시장 분석가',
      description: '실시간 시장 데이터 분석 및 투자 인사이트',
      icon: <ChevronDownIcon className="w-6 h-6" />,
      active: true,
    },
    {
      name: '기술 연구원',
      description: '최신 기술 동향 연구 및 트렌드 분석',
      icon: <AdjustmentsHorizontalIcon className="w-6 h-6" />,
      active: true,
    },
    {
      name: '글로벌 뉴스 큐레이터',
      description: '전 세계 주요 뉴스 수집 및 요약',
      icon: <PlusIcon className="w-6 h-6" />,
      active: false,
    },
  ];
  // 맞춤 추천 영상 데이터
  const recommendedVideos = [
    {
      title: 'AI 혁신의 미래',
      channel: 'TechTalk',
      duration: '18:32',
      views: '2.3M',
      thumbnail: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=200&h=150&fit=crop',
    },
    {
      title: '스타트업 성공 비법',
      channel: 'Business Insider',
      duration: '12:45',
      views: '1.8M',
      thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=150&fit=crop',
    },
    {
      title: '데이터 과학 입문',
      channel: 'DataScience Pro',
      duration: '25:18',
      views: '950K',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&h=150&fit=crop',
    },
  ];

  // 추천 질문 클릭 처리
  const handleSuggestedQuestionClick = (suggestedQuestion: string) => {
    setQuestion(suggestedQuestion);
  };

  // 외부 클릭 시 메뉴 닫기 처리
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // (+) 메뉴
      if (showPlusMenu && plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setShowPlusMenu(false);
      }
      // 도구 메뉴
      if (showToolMenu && toolMenuRef.current && !toolMenuRef.current.contains(event.target as Node)) {
        setShowToolMenu(false);
      }
      // 모델 메뉴
      if (showModelMenu && modelMenuRef.current && !modelMenuRef.current.contains(event.target as Node)) {
        setShowModelMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPlusMenu, showToolMenu, showModelMenu]);

  // auth:logout 이벤트 발생 시 로그인 페이지로 이동
  useEffect(() => {
    const handleAuthLogout = () => {
      window.location.href = '/login';
    };
    window.addEventListener('auth:logout', handleAuthLogout);
    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, []);

  return (
    <div className="flex flex-row h-screen w-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* 사이드바: 고정 */}
      <ChatSidebar onSelectSession={handleSelectSession} selectedSessionId={currentSession?.id} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      {/* 메인 채팅 영역: 전체 스크롤 */}
      <main className={`flex-1 flex flex-col items-center p-8 h-screen min-h-0 transition-all duration-200 overflow-y-auto ${sidebarOpen ? '' : 'ml-[-56px]'}`}> 
        <div className="w-full max-w-5xl flex flex-col flex-1 h-auto">
          {/* 사이트명 헤더: 항상 상단에 표시 */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 leading-tight">
              <span className="text-gray-800 dark:text-gray-200">대원 AI 비서</span>
            </h1>
          </div>
          {/* 메시지 없을 때: 추천 질문 */}
          {messages.length === 0 && (
            <div className="mb-8">
              <div className="flex flex-wrap gap-3 justify-center">
                {suggestedQuestions.map((suggestedQuestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestedQuestionClick(suggestedQuestion)}
                    className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium shadow-sm"
                  >
                    {suggestedQuestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* 메시지 표시 영역: 메시지가 있을 때만 */}
          {messages.length > 0 && (
            <div className="flex-1 overflow-y-auto mb-4 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
              {messages.map((msg: any, idx: number) => (
                <div
                  key={idx}
                  className={`flex mb-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`px-4 py-2 rounded-xl max-w-xs break-words ${
                      msg.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {(isLoading || isSendingMessage) && (
                <div className="w-full flex justify-center pointer-events-none mt-2">
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 shadow">
                    <svg className="animate-spin h-4 w-4 text-blue-500" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 11-8 8z"/>
                    </svg>
                    <span>AI가 답변을 작성 중입니다...</span>
                  </div>
                </div>
              )}
            </div>
          )}
          {/* 질문 입력 영역: 항상 표시 */}
          <form className="relative mt-2" onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg px-4 pt-4 pb-2 flex flex-col">
              <textarea
                ref={textareaRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                rows={1}
                placeholder="질문을 입력하세요. SHIFT+ENTER로 줄바꿈"
                className="w-full resize-none bg-transparent text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 border-0 focus:outline-none focus:ring-0 mb-2 min-h-12 max-h-40 leading-6"
                onInput={_ => {
                  const el = textareaRef.current;
                  if (el) {
                    el.style.height = 'auto';
                    el.style.height = el.scrollHeight + 'px';
                  }
                }}
              />
              {/* 하단 버튼 바 */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                {/* 좌측: (+) 아이콘 및 도구 */}
                <div className="flex items-center gap-2">
                  {/* (+) 아이콘 및 메뉴 */}
                  <div className="relative" ref={plusMenuRef}>
                    <button
                      type="button"
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700"
                      onClick={() => setShowPlusMenu((v) => !v)}
                      title="파일/앱 추가"
                    >
                      <PlusIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                    </button>
                    {showPlusMenu && (
                      <div className="absolute left-0 top-12 z-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg w-56 p-2">
                        {/* 파일 업로드 */}
                        <label className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer">
                          파일 업로드
                          <input type="file" className="hidden" onChange={handleFileUpload} />
                        </label>
                        {/* 구글 드라이브에서 추가 */}
                        <button
                          className="block w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-sm"
                          onClick={() => showToast('구글 드라이브에서 추가(미구현)', 'info')}
                        >
                          구글 드라이브에서 추가
                        </button>
                      </div>
                    )}
                  </div>
                  {/* 도구 아이콘 및 메뉴 */}
                  <div className="relative" ref={toolMenuRef}>
                    <button
                      type="button"
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700"
                      onClick={() => setShowToolMenu((v) => !v)}
                      title="도구"
                    >
                      <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                    </button>
                    {showToolMenu && (
                      <div className="absolute left-0 top-12 z-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg w-56 p-2">
                        {/* 에이전트 선택 */}
                        <div className="px-3 py-2 font-semibold text-xs text-gray-500">에이전트 선택</div>
                        {agents.map(agent => (
                          <button
                            key={agent.id}
                            className={`block w-full text-left px-3 py-2 rounded text-sm ${selectedAgent === agent.id ? 'bg-blue-100 dark:bg-blue-800 font-bold' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                            onClick={() => { handleAgentSelect(agent.id); }}
                          >
                            {agent.name}
                          </button>
                        ))}
                        {/* 웹검색 토글 */}
                        <button
                          className={`block w-full text-left px-3 py-2 rounded text-sm mt-2 ${webSearchEnabled ? 'bg-blue-100 dark:bg-blue-800 font-bold' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                          onClick={() => setWebSearchEnabled(v => !v)}
                        >
                          웹검색 {webSearchEnabled ? '(ON)' : '(OFF)'}
                        </button>
                      </div>
                    )}
                  </div>
                  {/* 모델 선택 팝업 버튼 및 메뉴 */}
                  <div className="relative" ref={modelMenuRef}>
                    <button
                      type="button"
                      className="h-9 flex items-center gap-2 px-4 pr-8 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 focus:outline-none min-w-[6rem] max-w-[12rem]"
                      onClick={() => setShowModelMenu((v: boolean) => !v)}
                      aria-label="AI 모델 선택"
                    >
                      {/* 현재 선택된 모델명 표시 */}
                      {models.find((m: ModelType) => m.id === selectedModel)?.name || '모델 선택'}
                      <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                    </button>
                    {showModelMenu && (
                      <div className="absolute left-0 top-12 z-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg w-56 p-2">
                        <div className="px-3 py-2 font-semibold text-xs text-gray-500">모델 선택</div>
                        {models.map((model: ModelType) => (
                          <button
                            key={model.id}
                            className={`block w-full text-left px-3 py-2 rounded text-sm ${selectedModel === model.id ? 'bg-blue-100 dark:bg-blue-800 font-bold' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                            onClick={() => { setSelectedModel(model.id); setShowModelMenu(false); }}
                          >
                            {model.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {/* 우측: 마이크, 실행 버튼 */}
                <div className="flex items-center gap-2">
                  {/* 마이크 아이콘 */}
                  <button
                    type="button"
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700"
                    onClick={handleVoiceInput}
                    title="음성 입력"
                  >
                    <MicrophoneIcon className={`w-5 h-5 ${isRecording ? 'text-red-500' : 'text-gray-700 dark:text-gray-200'}`} />
                  </button>
                  {/* 실행(전송) 버튼 */}
                  <button
                    type="submit"
                    disabled={!question.trim() || isLoading || isSendingMessage}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="질문 전송"
                  >
                    {isLoading || isSendingMessage ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <ArrowUpIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                    )}
                  </button>
                </div>
              </div>
              {/* 선택한 에이전트 표시 (질문 입력란 하단) */}
              {selectedAgent && (
                <div className="flex items-center gap-2 mt-2">
                  {/* 선택한 에이전트 이름 표시 및 삭제 버튼 */}
                  <span className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 rounded-full text-sm font-semibold flex items-center gap-1">
                    {/* 에이전트 이름 표시 */}
                    {agents.find(a => a.id === selectedAgent)?.name || selectedAgent}
                    {/* 삭제(X) 버튼 */}
                    <button
                      type="button"
                      className="ml-1 text-xs text-blue-600 dark:text-blue-200 hover:text-red-500"
                      onClick={() => setSelectedAgent(null)}
                      title="에이전트 선택 해제"
                    >
                      ×
                    </button>
                  </span>
                  <span className="text-xs text-gray-400">(선택한 에이전트)</span>
                </div>
              )}
            </div>
          </form>
          {/* 위젯 그리드: 입력 영역 하단, 메시지가 없을 때만 */}
          {messages.length === 0 && (
            <ChatWidgets
              todayHighlights={todayHighlights}
              todayReports={todayReports}
              todayAgents={todayAgents}
              recommendedVideos={recommendedVideos}
              FooterComponent={<Footer />}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default Chat;
