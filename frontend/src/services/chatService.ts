/**
 * 채팅 서비스
 *
 * 채팅 세션, 메시지 송수신, 실시간 통신 등의 채팅 관련 기능을 제공합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { apiClient } from './api';
import { API_ENDPOINTS } from '../types/api';
import {
  ChatSession,
  ChatMessage,
  CreateChatSessionRequest,
  UpdateChatSessionRequest,
  SendMessageRequest,
  UpdateMessageRequest,
  ChatSessionFilter,
  MessageFilter,
  ChatStats,
} from '../types/chat';
import { PaginatedResponse } from '../types/api';
import { isValidUUID } from '../utils/uuid';

/**
 * 채팅 서비스 클래스
 */
export class ChatService {
  /**
   * 채팅 세션 목록 조회
   */
  async getChatSessions(
    page: number = 1,
    limit: number = 20,
    filter?: ChatSessionFilter
  ): Promise<PaginatedResponse<ChatSession>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<ChatSession>>(
        API_ENDPOINTS.CHAT.SESSIONS,
        params
      );

      console.log('✅ 채팅 세션 목록 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 특정 채팅 세션 조회
   */
  async getChatSession(sessionId: string): Promise<ChatSession> {
    // sessionId 유효성 검사 (방어 코드)
    if (!isValidUUID(sessionId)) {
      throw new Error('유효하지 않은 세션 ID입니다.');
    }
    try {
      const response = await apiClient.get<ChatSession>(
        API_ENDPOINTS.CHAT.SESSION(sessionId)
      );

      console.log('✅ 채팅 세션 조회 성공:', sessionId);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 새 채팅 세션 생성
   */
  async createChatSession(sessionData: CreateChatSessionRequest): Promise<ChatSession> {
    try {
      const response = await apiClient.post<ChatSession>(
        API_ENDPOINTS.CHAT.SESSIONS,
        sessionData
      );

      console.log('✅ 채팅 세션 생성 성공:', response.data?.id);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 세션 업데이트
   */
  async updateChatSession(
    sessionId: string,
    updateData: UpdateChatSessionRequest
  ): Promise<ChatSession> {
    try {
      const response = await apiClient.put<ChatSession>(
        API_ENDPOINTS.CHAT.SESSION(sessionId),
        updateData
      );

      console.log('✅ 채팅 세션 업데이트 성공:', sessionId);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 세션 삭제
   */
  async deleteChatSession(sessionId: string): Promise<void> {
    try {
      await apiClient.delete(API_ENDPOINTS.CHAT.SESSION(sessionId));
      console.log('✅ 채팅 세션 삭제 성공:', sessionId);
    } catch (error) {
      console.error('❌ 채팅 세션 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 세션 보관
   */
  async archiveChatSession(sessionId: string): Promise<ChatSession> {
    try {
      const response = await apiClient.patch<ChatSession>(
        API_ENDPOINTS.CHAT.SESSION(sessionId),
        { status: 'archived' }
      );

      console.log('✅ 채팅 세션 보관 성공:', sessionId);
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 보관 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 목록 조회
   */
  async getMessages(
    sessionId: string,
    page: number = 1,
    limit: number = 50,
    filter?: MessageFilter
  ): Promise<PaginatedResponse<ChatMessage>> {
    // sessionId 유효성 검사 (방어 코드)
    if (!isValidUUID(sessionId)) {
      throw new Error('유효하지 않은 세션 ID입니다.');
    }
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<ChatMessage>>(
        API_ENDPOINTS.CHAT.MESSAGES(sessionId),
        params
      );

      console.log('✅ 메시지 목록 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 메시지 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 특정 메시지 조회
   */
  async getMessage(sessionId: string, messageId: string): Promise<ChatMessage> {
    try {
      const response = await apiClient.get<ChatMessage>(
        API_ENDPOINTS.CHAT.MESSAGE(sessionId, messageId)
      );

      console.log('✅ 메시지 조회 성공:', messageId);
      return response.data!;
    } catch (error) {
      console.error('❌ 메시지 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 전송
   */
  async sendMessage(
    sessionId: string,
    messageData: SendMessageRequest
  ): Promise<ChatMessage> {
    // sessionId 유효성 검사 (방어 코드)
    if (!isValidUUID(sessionId)) {
      throw new Error('유효하지 않은 세션 ID입니다.');
    }
    try {
      let requestData: any;

      // 파일 첨부가 있는 경우 FormData 사용
      if (messageData.attachments && messageData.attachments.length > 0) {
        const formData = new FormData();
        formData.append('content', messageData.content);
        formData.append('type', messageData.type || 'text');
        
        if (messageData.metadata) {
          formData.append('metadata', JSON.stringify(messageData.metadata));
        }

        messageData.attachments.forEach((file) => {
          formData.append(`attachments`, file);
        });

        requestData = formData;
      } else {
        requestData = {
          content: messageData.content,
          type: messageData.type || 'text',
          metadata: messageData.metadata,
        };
      }

      const response = await apiClient.post<ChatMessage>(
        API_ENDPOINTS.CHAT.MESSAGES(sessionId),
        requestData
      );

      console.log('✅ 메시지 전송 성공:', response.data?.id);
      return response.data!;
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 수정
   */
  async updateMessage(
    sessionId: string,
    messageId: string,
    updateData: UpdateMessageRequest
  ): Promise<ChatMessage> {
    try {
      const response = await apiClient.put<ChatMessage>(
        API_ENDPOINTS.CHAT.MESSAGE(sessionId, messageId),
        updateData
      );

      console.log('✅ 메시지 수정 성공:', messageId);
      return response.data!;
    } catch (error) {
      console.error('❌ 메시지 수정 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 삭제
   */
  async deleteMessage(sessionId: string, messageId: string): Promise<void> {
    try {
      await apiClient.delete(API_ENDPOINTS.CHAT.MESSAGE(sessionId, messageId));
      console.log('✅ 메시지 삭제 성공:', messageId);
    } catch (error) {
      console.error('❌ 메시지 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 타이핑 상태 전송
   */
  async sendTypingStatus(sessionId: string, isTyping: boolean): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.CHAT.TYPING(sessionId), {
        is_typing: isTyping,
      });

      console.log(`✅ 타이핑 상태 전송: ${isTyping ? '입력 중' : '입력 중지'}`);
    } catch (error) {
      console.error('❌ 타이핑 상태 전송 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 검색
   */
  async searchMessages(
    query: string,
    sessionId?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<ChatMessage>> {
    try {
      const params = {
        q: query,
        session_id: sessionId,
        page,
        limit,
      };

      const response = await apiClient.get<PaginatedResponse<ChatMessage>>(
        API_ENDPOINTS.MESSAGES.SEARCH,
        params
      );

      console.log('✅ 메시지 검색 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 메시지 검색 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 통계 조회
   */
  async getChatStats(sessionId?: string): Promise<ChatStats> {
    try {
      const params = sessionId ? { session_id: sessionId } : {};
      
      const response = await apiClient.get<ChatStats>(
        '/chat/stats',
        params
      );

      console.log('✅ 채팅 통계 조회 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 통계 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 읽음 처리
   */
  async markMessagesAsRead(sessionId: string, messageIds?: string[]): Promise<void> {
    try {
      const data = messageIds ? { message_ids: messageIds } : {};
      
      await apiClient.post(`/chat/sessions/${sessionId}/read`, data);
      console.log('✅ 메시지 읽음 처리 완료');
    } catch (error) {
      console.error('❌ 메시지 읽음 처리 실패:', error);
      throw error;
    }
  }

  /**
   * 세션 참가자 추가
   */
  async addParticipant(sessionId: string, userId: string): Promise<void> {
    try {
      await apiClient.post(`/chat/sessions/${sessionId}/participants`, {
        user_id: userId,
      });
      console.log('✅ 참가자 추가 성공');
    } catch (error) {
      console.error('❌ 참가자 추가 실패:', error);
      throw error;
    }
  }

  /**
   * 세션 참가자 제거
   */
  async removeParticipant(sessionId: string, userId: string): Promise<void> {
    try {
      await apiClient.delete(`/chat/sessions/${sessionId}/participants/${userId}`);
      console.log('✅ 참가자 제거 성공');
    } catch (error) {
      console.error('❌ 참가자 제거 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지에 반응 추가
   */
  async addReaction(
    sessionId: string,
    messageId: string,
    emoji: string
  ): Promise<void> {
    try {
      await apiClient.post(
        `/chat/sessions/${sessionId}/messages/${messageId}/reactions`,
        { emoji }
      );
      console.log('✅ 반응 추가 성공');
    } catch (error) {
      console.error('❌ 반응 추가 실패:', error);
      throw error;
    }
  }

  /**
   * 메시지 반응 제거
   */
  async removeReaction(
    sessionId: string,
    messageId: string,
    emoji: string
  ): Promise<void> {
    try {
      await apiClient.delete(
        `/chat/sessions/${sessionId}/messages/${messageId}/reactions/${emoji}`
      );
      console.log('✅ 반응 제거 성공');
    } catch (error) {
      console.error('❌ 반응 제거 실패:', error);
      throw error;
    }
  }

  /**
   * AI 응답 생성 요청
   */
  async generateAIResponse(
    sessionId: string,
    prompt?: string,
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<ChatMessage> {
    try {
      const response = await apiClient.post<ChatMessage>(
        `/chat/sessions/${sessionId}/ai-response`,
        {
          prompt,
          ...options,
        }
      );

      console.log('✅ AI 응답 생성 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ AI 응답 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 대화 내보내기
   */
  async exportConversation(
    sessionId: string,
    format: 'json' | 'txt' | 'pdf' = 'json'
  ): Promise<Blob> {
    try {
      const response = await apiClient.get(
        `/chat/sessions/${sessionId}/export`,
        { format },
        { 
          headers: { 
            Accept: format === 'json' ? 'application/json' : 
                   format === 'pdf' ? 'application/pdf' : 'text/plain'
          }
        }
      );

      console.log('✅ 대화 내보내기 성공');
      return response.data as Blob;
    } catch (error) {
      console.error('❌ 대화 내보내기 실패:', error);
      throw error;
    }
  }

  /**
   * 채팅 세션 복제
   */
  async duplicateChatSession(sessionId: string, title?: string): Promise<ChatSession> {
    try {
      const response = await apiClient.post<ChatSession>(
        `/chat/sessions/${sessionId}/duplicate`,
        { title }
      );

      console.log('✅ 채팅 세션 복제 성공');
      return response.data!;
    } catch (error) {
      console.error('❌ 채팅 세션 복제 실패:', error);
      throw error;
    }
  }

  /**
   * OpenAI API 프록시로 메시지 전송 및 답변 받기
   * @param messages   대화 메시지 배열
   * @param model      AI 모델명
   * @param agentId    에이전트 ID(선택)
   * @param temperature 온도(선택, 기본값 0.7)
   * @returns 답변 텍스트
   */
  async askOpenAI(
    messages: { role: string; content: string }[],
    model: string = 'gpt-3.5-turbo',
    agentId?: string,
    temperature: number = 0.7
  ): Promise<string> {
    try {
      const response = await apiClient.post<{ answer: string }>(
        '/chat/ask',
        { messages, model, agent_id: agentId, temperature }
      );
      if (!response.data) {
        throw new Error('No response data from OpenAI API');
      }
      return response.data.answer;
    } catch (error) {
      console.error('❌ OpenAI 답변 요청 실패:', error);
      throw error;
    }
  }

  /**
   * 에이전트 목록 조회
   */
  async getAgents() {
    const response = await apiClient.get('/agents');
    return response.data;
  }

  /**
   * AI 모델 목록 조회
   */
  async getModels() {
    const response = await apiClient.get('/models');
    return response.data;
  }
}

// 채팅 서비스 인스턴스 생성 및 내보내기
export const chatService = new ChatService();

export default chatService;
