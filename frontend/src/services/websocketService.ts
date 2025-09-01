/**
 * WebSocket 서비스
 *
 * 실시간 통신을 위한 WebSocket 연결 관리 및 이벤트 처리를 담당합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { authService } from './authService';
import { ChatEvent, ChatEventType } from '../types/chat';
import { ConnectionStatus } from '../types/api';

/**
 * WebSocket 이벤트 리스너 타입
 */
type EventListener<T = any> = (data: T) => void;

/**
 * WebSocket 연결 옵션
 */
interface WebSocketOptions {
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  debug?: boolean;
}

/**
 * WebSocket 서비스 클래스
 */
export class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number;
  private maxReconnectAttempts: number;
  private heartbeatInterval: number;
  private debug: boolean;
  
  private reconnectAttempts: number = 0;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  
  private status: ConnectionStatus = 'disconnected';
  private eventListeners: Map<string, EventListener[]> = new Map();
  
  constructor(url: string, options: WebSocketOptions = {}) {
    this.url = url;
    this.reconnectInterval = options.reconnectInterval || 3000;
    this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
    this.heartbeatInterval = options.heartbeatInterval || 30000;
    this.debug = options.debug || false;
  }

  /**
   * WebSocket 연결
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.setStatus('connecting');
        
        const token = authService.getAccessToken();
        if (!token) {
          throw new Error('인증 토큰이 없습니다.');
        }

        // WebSocket URL에 토큰 추가
        const wsUrl = `${this.url}?token=${encodeURIComponent(token)}`;
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          this.log('✅ WebSocket 연결 성공');
          this.setStatus('connected');
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event);
        };

        this.ws.onclose = (event) => {
          this.log(`🔌 WebSocket 연결 종료: ${event.code} - ${event.reason}`);
          this.setStatus('disconnected');
          this.stopHeartbeat();
          
          // 정상 종료가 아닌 경우 재연결 시도
          if (event.code !== 1000 && event.code !== 1001) {
            this.attemptReconnect();
          }
        };

        this.ws.onerror = (error) => {
          this.log('❌ WebSocket 오류:', error);
          this.setStatus('error');
          reject(error);
        };

        // 연결 타임아웃 설정
        setTimeout(() => {
          if (this.status === 'connecting') {
            this.ws?.close();
            reject(new Error('WebSocket 연결 타임아웃'));
          }
        }, 10000);

      } catch (error) {
        this.setStatus('error');
        reject(error);
      }
    });
  }

  /**
   * WebSocket 연결 해제
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    
    this.stopHeartbeat();
    this.stopReconnect();
    this.setStatus('disconnected');
    this.log('🔌 WebSocket 연결 해제');
  }

  /**
   * 메시지 전송
   */
  send(type: string, data: any): void {
    if (!this.isConnected()) {
      throw new Error('WebSocket이 연결되지 않았습니다.');
    }

    const message = {
      type,
      data,
      timestamp: new Date().toISOString(),
      id: this.generateMessageId(),
    };

    this.ws!.send(JSON.stringify(message));
    this.log('📤 메시지 전송:', message);
  }

  /**
   * 채팅 이벤트 전송
   */
  sendChatEvent(sessionId: string, eventType: ChatEventType, data: any): void {
    this.send('chat_event', {
      session_id: sessionId,
      event_type: eventType,
      data,
    });
  }

  /**
   * 타이핑 상태 전송
   */
  sendTypingStatus(sessionId: string, isTyping: boolean): void {
    this.sendChatEvent(sessionId, isTyping ? 'typing_start' : 'typing_stop', {
      is_typing: isTyping,
    });
  }

  /**
   * 이벤트 리스너 추가
   */
  on<T = any>(eventType: string, listener: EventListener<T>): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    
    this.eventListeners.get(eventType)!.push(listener);
    this.log(`📡 이벤트 리스너 추가: ${eventType}`);
  }

  /**
   * 이벤트 리스너 제거
   */
  off(eventType: string, listener?: EventListener): void {
    const listeners = this.eventListeners.get(eventType);
    if (!listeners) return;

    if (listener) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    } else {
      // 리스너가 지정되지 않으면 모든 리스너 제거
      this.eventListeners.set(eventType, []);
    }

    this.log(`📡 이벤트 리스너 제거: ${eventType}`);
  }

  /**
   * 일회성 이벤트 리스너 추가
   */
  once<T = any>(eventType: string, listener: EventListener<T>): void {
    const onceListener = (data: T) => {
      listener(data);
      this.off(eventType, onceListener);
    };
    
    this.on(eventType, onceListener);
  }

  /**
   * 연결 상태 확인
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * 연결 상태 가져오기
   */
  getStatus(): ConnectionStatus {
    return this.status;
  }

  /**
   * 메시지 처리
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const message = JSON.parse(event.data);
      this.log('📥 메시지 수신:', message);

      // 기본 이벤트 발생
      this.emit('message', message);

      // 타입별 이벤트 발생
      if (message.type) {
        this.emit(message.type, message.data);
      }

      // 채팅 이벤트 처리
      if (message.type === 'chat_event') {
        this.handleChatEvent(message.data);
      }

      // 하트비트 응답 처리
      if (message.type === 'pong') {
        this.log('💓 하트비트 응답 수신');
      }

    } catch (error) {
      this.log('❌ 메시지 파싱 오류:', error);
    }
  }

  /**
   * 채팅 이벤트 처리
   */
  private handleChatEvent(chatEvent: ChatEvent): void {
    this.log('💬 채팅 이벤트 수신:', chatEvent);
    
    // 채팅 이벤트 발생
    this.emit('chat_event', chatEvent);
    
    // 세션별 이벤트 발생
    this.emit(`chat_event:${chatEvent.session_id}`, chatEvent);
    
    // 이벤트 타입별 발생
    this.emit(`chat:${chatEvent.type}`, chatEvent);
  }

  /**
   * 이벤트 발생
   */
  private emit(eventType: string, data: any): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          this.log(`❌ 이벤트 리스너 오류 (${eventType}):`, error);
        }
      });
    }
  }

  /**
   * 연결 상태 설정
   */
  private setStatus(status: ConnectionStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.emit('status_change', status);
      this.log(`🔄 연결 상태 변경: ${status}`);
    }
  }

  /**
   * 재연결 시도
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.log('❌ 최대 재연결 시도 횟수 초과');
      this.setStatus('error');
      return;
    }

    this.reconnectAttempts++;
    this.log(`🔄 재연결 시도 ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        this.log('❌ 재연결 실패:', error);
      });
    }, this.reconnectInterval);
  }

  /**
   * 재연결 중지
   */
  private stopReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  /**
   * 하트비트 시작
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected()) {
        this.send('ping', { timestamp: Date.now() });
      }
    }, this.heartbeatInterval);
  }

  /**
   * 하트비트 중지
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * 메시지 ID 생성
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 로그 출력
   */
  private log(message: string, ...args: any[]): void {
    if (this.debug || import.meta.env.DEV) {
      console.log(`[WebSocket] ${message}`, ...args);
    }
  }

  /**
   * 채팅방 참가
   */
  joinChatSession(sessionId: string): void {
    this.send('join_session', { session_id: sessionId });
    this.log(`🚪 채팅방 참가: ${sessionId}`);
  }

  /**
   * 채팅방 나가기
   */
  leaveChatSession(sessionId: string): void {
    this.send('leave_session', { session_id: sessionId });
    this.log(`🚪 채팅방 나가기: ${sessionId}`);
  }

  /**
   * 연결 정보 가져오기
   */
  getConnectionInfo(): {
    status: ConnectionStatus;
    reconnectAttempts: number;
    url: string;
    connected: boolean;
  } {
    return {
      status: this.status,
      reconnectAttempts: this.reconnectAttempts,
      url: this.url,
      connected: this.isConnected(),
    };
  }
}

// WebSocket 서비스 인스턴스 생성
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000/ws';

export const chatWebSocketService = new WebSocketService(`${WS_BASE_URL}/chat`, {
  debug: import.meta.env.DEV,
});

export const notificationWebSocketService = new WebSocketService(`${WS_BASE_URL}/notifications`, {
  debug: import.meta.env.DEV,
});

export default WebSocketService;
