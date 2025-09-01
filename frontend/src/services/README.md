# Frontend Services

AI Chat Service 프론트엔드의 서비스 레이어입니다. backend API와의 통신, 실시간 채팅, 파일 관리 등의 기능을 제공합니다.

## 📁 구조

```
src/services/
├── api.ts                    # 기본 API 클라이언트
├── authService.ts           # 인증 서비스
├── chatService.ts           # 채팅 서비스
├── fileService.ts           # 파일 서비스
├── websocketService.ts      # WebSocket 서비스
├── adminService.ts          # 관리자 서비스
└── index.ts                 # 서비스 통합 내보내기
```

## 🚀 사용 방법

### 1. 서비스 초기화

```typescript
import { initializeServices, cleanupServices } from '@/services';

// 앱 시작 시
await initializeServices();

// 앱 종료 시
cleanupServices();
```

### 2. 인증 서비스

```typescript
import { authService } from '@/services';

// 로그인
const loginData = await authService.login({
  email: 'user@example.com',
  password: 'password'
});

// 현재 사용자 정보
const user = authService.getCurrentUser();

// 인증 상태 확인
const isAuthenticated = authService.isAuthenticated();

// 로그아웃
await authService.logout();
```

### 3. 채팅 서비스

```typescript
import { chatService } from '@/services';

// 채팅 세션 목록 조회
const sessions = await chatService.getChatSessions(1, 20);

// 새 채팅 세션 생성
const newSession = await chatService.createChatSession({
  title: '새 채팅',
  type: 'general'
});

// 메시지 전송
const message = await chatService.sendMessage(sessionId, {
  content: '안녕하세요!',
  type: 'text'
});

// 파일과 함께 메시지 전송
const messageWithFile = await chatService.sendMessage(sessionId, {
  content: '파일 첨부합니다.',
  attachments: [file]
});
```

### 4. 파일 서비스

```typescript
import { fileService } from '@/services';

// 파일 업로드
const uploadedFile = await fileService.uploadFile(file, {
  maxSize: 1024 * 1024 * 10, // 10MB
  allowedTypes: ['image/*', 'application/pdf'],
  onProgress: (progress) => console.log(`${progress}% 업로드됨`)
});

// 다중 파일 업로드
const uploadedFiles = await fileService.uploadMultipleFiles(files);

// 파일 다운로드
await fileService.downloadFile(fileId, 'download.pdf');

// 파일 삭제
await fileService.deleteFile(fileId);
```

### 5. WebSocket 서비스

```typescript
import { chatWebSocketService } from '@/services';

// 연결
await chatWebSocketService.connect();

// 이벤트 리스너 등록
chatWebSocketService.on('message_received', (message) => {
  console.log('새 메시지:', message);
});

// 채팅방 참가
chatWebSocketService.joinChatSession(sessionId);

// 타이핑 상태 전송
chatWebSocketService.sendTypingStatus(sessionId, true);

// 연결 해제
chatWebSocketService.disconnect();
```

### 6. 관리자 서비스

```typescript
import { adminService } from '@/services';

// 대시보드 통계
const stats = await adminService.getDashboardStats();

// 사용자 목록 조회
const users = await adminService.getAdminUsers(1, 20);

// 사용자 상태 변경
await adminService.updateUserStatus(userId, 'suspended', '스팸 활동');

// 시스템 건강 상태
const health = await adminService.getSystemHealth();
```

## 🔧 설정

### 환경 변수

`.env.development` 또는 `.env.production` 파일에서 설정:

```bash
# API 서버 URL
VITE_API_BASE_URL=http://localhost:8000/api

# WebSocket 서버 URL
VITE_WS_BASE_URL=ws://localhost:8000/ws

# 파일 업로드 설정
VITE_MAX_FILE_SIZE=10485760
VITE_ALLOWED_FILE_TYPES=image/*,video/*,audio/*,application/pdf
```

### API 클라이언트 설정

```typescript
import { apiClient } from '@/services';

// 요청 인터셉터 추가
apiClient.addRequestInterceptor((config) => {
  config.headers['X-Custom-Header'] = 'value';
  return config;
});

// 응답 인터셉터 추가
apiClient.addResponseInterceptor((response) => {
  console.log('API 응답:', response);
  return response;
});
```

## 🔐 인증 처리

모든 API 요청에는 자동으로 JWT 토큰이 포함됩니다. 토큰이 만료되면 자동으로 갱신을 시도하며, 갱신에 실패하면 로그아웃 처리됩니다.

```typescript
// 인증 이벤트 리스너
window.addEventListener('auth:login', (event) => {
  console.log('로그인됨:', event.detail.user);
});

window.addEventListener('auth:logout', () => {
  console.log('로그아웃됨');
  // 로그인 페이지로 리다이렉트 등
});
```

## 🚨 에러 처리

모든 서비스는 표준화된 에러 객체를 반환합니다:

```typescript
try {
  await chatService.sendMessage(sessionId, messageData);
} catch (error) {
  console.error('에러 코드:', error.code);
  console.error('에러 메시지:', error.message);
  console.error('에러 상세:', error.details);
}
```

## 📱 실시간 기능

WebSocket을 통한 실시간 기능:

- 새 메시지 알림
- 타이핑 상태 표시
- 온라인 사용자 목록
- 시스템 알림

```typescript
// 실시간 이벤트 처리
chatWebSocketService.on('chat:message_received', (event) => {
  // 새 메시지 처리
  updateChatUI(event.data);
});

chatWebSocketService.on('chat:typing_start', (event) => {
  // 타이핑 상태 표시
  showTypingIndicator(event.user_id);
});
```

## 🔄 상태 관리 연동

서비스는 Zustand, Redux 등의 상태 관리 라이브러리와 쉽게 연동됩니다:

```typescript
// Zustand 스토어 예시
import { create } from 'zustand';
import { chatService } from '@/services';

interface ChatStore {
  sessions: ChatSession[];
  loadSessions: () => Promise<void>;
}

export const useChatStore = create<ChatStore>((set) => ({
  sessions: [],
  loadSessions: async () => {
    const response = await chatService.getChatSessions();
    set({ sessions: response.items });
  },
}));
```

## 🧪 테스트

서비스들은 모킹이 쉽도록 설계되었습니다:

```typescript
// 테스트에서 서비스 모킹
jest.mock('@/services', () => ({
  chatService: {
    getChatSessions: jest.fn(),
    sendMessage: jest.fn(),
  },
}));
```

## 📄 라이센스

이 프로젝트는 MIT 라이센스 하에 배포됩니다.
