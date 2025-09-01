import React, { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { chatService } from '../services/chatService';
import {
  ChatSession,
  ChatMessage,
  CreateChatSessionRequest,
  SendMessageRequest,
} from '../types/chat';

// 채팅 컨텍스트 상태 타입
interface ChatContextState {
  // 세션 관련
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  
  // 메시지 관련
  messages: ChatMessage[];
  
  // 로딩 상태
  isLoading: boolean;
  isSendingMessage: boolean;
}

// 채팅 컨텍스트 액션 타입
interface ChatContextActions {
  // 세션 관련
  createSession: (data: CreateChatSessionRequest) => Promise<ChatSession>;
  loadSession: (sessionId: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  
  // 메시지 관련
  sendMessage: (sessionId: string, data: SendMessageRequest) => Promise<ChatMessage>;
  loadMessages: (sessionId: string) => Promise<void>;
  
  // 유틸리티
  clearSession: () => void;
}

// 전체 컨텍스트 타입
type ChatContextType = ChatContextState & ChatContextActions;

// 컨텍스트 생성
const ChatContext = createContext<ChatContextType | undefined>(undefined);

// 초기 상태
const initialState: ChatContextState = {
  sessions: [],
  currentSession: null,
  messages: [],
  isLoading: false,
  isSendingMessage: false,
};

// 프로바이더 컴포넌트
interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const [state, setState] = useState<ChatContextState>(initialState);

  // 세션 생성
  const createSession = useCallback(async (data: CreateChatSessionRequest): Promise<ChatSession> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      console.log('🆕 새 채팅 세션을 생성합니다');
      
      const session = await chatService.createChatSession(data);
      
      setState(prev => ({
        ...prev,
        sessions: [...prev.sessions, session],
        currentSession: session,
        messages: [],
        isLoading: false,
      }));
      
      console.log('✅ 채팅 세션이 성공적으로 생성되었습니다', session);
      return session;
    } catch (error) {
      console.error('❌ 세션 생성 실패:', error);
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  // 세션 로드
  const loadSession = useCallback(async (sessionId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      console.log('📂 채팅 세션을 로드합니다:', sessionId);
      
      const session = await chatService.getChatSession(sessionId);
      
      setState(prev => ({
        ...prev,
        currentSession: session,
        isLoading: false,
      }));
      
      // 메시지도 함께 로드
      await loadMessages(sessionId);
      
      console.log('✅ 채팅 세션이 성공적으로 로드되었습니다', session);
    } catch (error) {
      console.error('❌ 세션 로드 실패:', error);
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  // 세션 삭제
  const deleteSession = useCallback(async (sessionId: string) => {
    try {
      console.log('🗑️ 채팅 세션을 삭제합니다:', sessionId);
      
      await chatService.deleteChatSession(sessionId);
      
      setState(prev => ({
        ...prev,
        sessions: prev.sessions.filter(s => s.id !== sessionId),
        currentSession: prev.currentSession?.id === sessionId ? null : prev.currentSession,
        messages: prev.currentSession?.id === sessionId ? [] : prev.messages,
      }));
      
      console.log('✅ 채팅 세션이 성공적으로 삭제되었습니다');
    } catch (error) {
      console.error('❌ 세션 삭제 실패:', error);
      throw error;
    }
  }, []);

  // 메시지 전송
  const sendMessage = useCallback(async (sessionId: string, data: SendMessageRequest): Promise<ChatMessage> => {
    try {
      setState(prev => ({ ...prev, isSendingMessage: true }));
      console.log('💬 메시지를 전송합니다');
      
      const message = await chatService.sendMessage(sessionId, data);
      
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, message],
        isSendingMessage: false,
      }));
      
      console.log('✅ 메시지가 성공적으로 전송되었습니다', message);
      return message;
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      setState(prev => ({ ...prev, isSendingMessage: false }));
      throw error;
    }
  }, []);

  // 메시지 로드
  const loadMessages = useCallback(async (sessionId: string) => {
    try {
      console.log('📄 메시지 목록을 로드합니다:', sessionId);
      
      const response = await chatService.getMessages(sessionId);
      const messages = response.items || response; // PaginatedResponse 또는 배열 처리
      
      setState(prev => ({
        ...prev,
        messages: Array.isArray(messages) ? messages : [],
      }));
      
      console.log('✅ 메시지 목록이 성공적으로 로드되었습니다:', Array.isArray(messages) ? messages.length : 0, '개');
    } catch (error) {
      console.error('❌ 메시지 로드 실패:', error);
      throw error;
    }
  }, []);

  // 세션 초기화
  const clearSession = useCallback(() => {
    console.log('🔄 채팅 세션 상태를 초기화합니다');
    setState(initialState);
  }, []);

  const contextValue: ChatContextType = {
    ...state,
    createSession,
    loadSession,
    deleteSession,
    sendMessage,
    loadMessages,
    clearSession,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
};

// 컨텍스트 사용 훅
export const useChatContext = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext는 ChatProvider 내에서 사용되어야 합니다.');
  }
  return context;
};

// 개별 기능별 훅들
export const useChatSessions = () => {
  const context = useChatContext();
  return {
    sessions: context.sessions,
    currentSession: context.currentSession,
    isLoading: context.isLoading,
    createSession: context.createSession,
    loadSession: context.loadSession,
    deleteSession: context.deleteSession,
  };
};

export const useChatMessages = () => {
  const context = useChatContext();
  return {
    messages: context.messages,
    isSendingMessage: context.isSendingMessage,
    sendMessage: context.sendMessage,
    loadMessages: context.loadMessages,
  };
};

export const useChatSession = () => {
  const context = useChatContext();
  return {
    currentSession: context.currentSession,
    isLoading: context.isLoading,
    loadSession: context.loadSession,
    clearSession: context.clearSession,
  };
};

export default ChatContext;
