/**
 * 서비스 모듈 통합 내보내기
 *
 * 모든 서비스를 중앙에서 관리하고 내보냅니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

// API 클라이언트
export { default as apiClient } from './api';

// 인증 서비스
export { authService, AuthService } from './authService';

// 채팅 서비스
export { chatService, ChatService } from './chatService';

// 파일 서비스
export { fileService, FileService } from './fileService';

// WebSocket 서비스
export { 
  chatWebSocketService, 
  notificationWebSocketService,
  WebSocketService 
} from './websocketService';

// 관리자 서비스
export { adminService, AdminService } from './adminService';

// 서비스 인스턴스 import
import { authService } from './authService';
import { chatWebSocketService, notificationWebSocketService } from './websocketService';

// 서비스 초기화 함수
export const initializeServices = async () => {
  console.log('🚀 서비스 초기화 시작');
  
  try {
    // 인증 상태 확인
    if (authService.isAuthenticated()) {
      console.log('✅ 사용자 인증됨');
      
      // WebSocket 연결 시도
      try {
        await chatWebSocketService.connect();
        console.log('✅ 채팅 WebSocket 연결 성공');
      } catch (error) {
        console.warn('⚠️ 채팅 WebSocket 연결 실패:', error);
      }
      
      try {
        await notificationWebSocketService.connect();
        console.log('✅ 알림 WebSocket 연결 성공');
      } catch (error) {
        console.warn('⚠️ 알림 WebSocket 연결 실패:', error);
      }
    } else {
      console.log('ℹ️ 사용자 미인증');
    }
    
    console.log('✅ 서비스 초기화 완료');
  } catch (error) {
    console.error('❌ 서비스 초기화 실패:', error);
    throw error;
  }
};

// 서비스 정리 함수
export const cleanupServices = () => {
  console.log('🧹 서비스 정리 시작');
  
  try {
    // WebSocket 연결 해제
    chatWebSocketService.disconnect();
    notificationWebSocketService.disconnect();
    
    console.log('✅ 서비스 정리 완료');
  } catch (error) {
    console.error('❌ 서비스 정리 실패:', error);
  }
};

// 서비스 상태 확인 함수
export const getServiceStatus = () => {
  return {
    auth: {
      authenticated: authService.isAuthenticated(),
      user: authService.getCurrentUser(),
    },
    websocket: {
      chat: chatWebSocketService.getConnectionInfo(),
      notification: notificationWebSocketService.getConnectionInfo(),
    },
  };
};

// 브라우저 종료 시 서비스 정리
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', cleanupServices);
}
