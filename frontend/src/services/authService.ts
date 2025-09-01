/**
 * 인증 서비스
 *
 * 사용자 인증, 로그인, 회원가입, 토큰 관리 등의 기능을 제공합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { apiClient } from './api';
import { API_ENDPOINTS } from '../types/api';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  AuthUser,
} from '../types/user';

/**
 * 인증 서비스 클래스
 */
export class AuthService {
  /**
   * 사용자 로그인
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<LoginResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      if (response.data) {
        // 토큰 저장
        this.saveTokens(response.data.access_token, response.data.refresh_token);
        
        // 사용자 정보 저장
        this.saveUser(response.data.user);
        
        // 로그인 이벤트 발생
        this.emitAuthEvent('login', response.data.user);
        
        console.log('✅ 로그인 성공:', response.data.user.username);
      }

      return response.data!;
    } catch (error) {
      console.error('❌ 로그인 실패:', error);
      throw error;
    }
  }

  /**
   * 사용자 회원가입
   */
  async register(userData: RegisterRequest): Promise<AuthUser> {
    try {
      const response = await apiClient.post<AuthUser>(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );

      if (response.data) {
        console.log('✅ 회원가입 성공:', response.data.username);
      }

      return response.data!;
    } catch (error: any) {
      // 서버에서 반환한 상세 오류 메시지 추출
      let detailMsg = '';
      if (error?.response?.data?.detail) {
        if (typeof error.response.data.detail === 'string') {
          detailMsg = error.response.data.detail;
        } else if (typeof error.response.data.detail === 'object') {
          detailMsg = error.response.data.detail.message || JSON.stringify(error.response.data.detail);
        }
      }
      const msg = detailMsg || (error instanceof Error ? error.message : '회원가입 중 오류가 발생했습니다');
      console.error('❌ 회원가입 실패:', msg);
      throw new Error(msg);
    }
  }

  /**
   * 사용자 로그아웃
   */
  async logout(): Promise<void> {
    try {
      // 서버에 로그아웃 요청
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.warn('⚠️ 서버 로그아웃 요청 실패:', error);
    } finally {
      // 로컬 데이터 정리
      this.clearAuthData();
      
      // 로그아웃 이벤트 발생
      this.emitAuthEvent('logout');
      
      console.log('✅ 로그아웃 완료');
    }
  }

  /**
   * 토큰 갱신
   */
  async refreshToken(): Promise<LoginResponse> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      throw new Error('리프레시 토큰이 없습니다.');
    }

    try {
      const response = await apiClient.post<LoginResponse>(
        API_ENDPOINTS.AUTH.REFRESH,
        { refresh_token: refreshToken }
      );

      if (response.data) {
        // 새 토큰 저장
        this.saveTokens(response.data.access_token, response.data.refresh_token);
        
        // 사용자 정보 업데이트
        this.saveUser(response.data.user);
        
        console.log('✅ 토큰 갱신 성공');
      }

      return response.data!;
    } catch (error) {
      console.error('❌ 토큰 갱신 실패:', error);
      
      // 토큰 갱신 실패 시 로그아웃 처리
      this.clearAuthData();
      this.emitAuthEvent('logout');
      
      throw error;
    }
  }

  /**
   * 비밀번호 재설정 요청
   */
  async forgotPassword(email: ForgotPasswordRequest): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, email);
      console.log('✅ 비밀번호 재설정 이메일 전송 완료');
    } catch (error) {
      console.error('❌ 비밀번호 재설정 요청 실패:', error);
      throw error;
    }
  }

  /**
   * 비밀번호 재설정
   */
  async resetPassword(resetData: ResetPasswordRequest): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, resetData);
      console.log('✅ 비밀번호 재설정 완료');
    } catch (error) {
      console.error('❌ 비밀번호 재설정 실패:', error);
      throw error;
    }
  }

  /**
   * 비밀번호 변경
   */
  async changePassword(passwordData: ChangePasswordRequest): Promise<void> {
    try {
      await apiClient.post('/auth/change-password', passwordData);
      console.log('✅ 비밀번호 변경 완료');
    } catch (error) {
      console.error('❌ 비밀번호 변경 실패:', error);
      throw error;
    }
  }

  /**
   * 이메일 인증
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
      console.log('✅ 이메일 인증 완료');
    } catch (error) {
      console.error('❌ 이메일 인증 실패:', error);
      throw error;
    }
  }

  /**
   * 현재 사용자 정보 가져오기
   */
  getCurrentUser(): AuthUser | null {
    const userStr = localStorage.getItem('current_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('❌ 사용자 정보 파싱 실패:', error);
        localStorage.removeItem('current_user');
      }
    }
    return null;
  }

  /**
   * 인증 상태 확인
   */
  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    const user = this.getCurrentUser();
    
    if (!token || !user) {
      return false;
    }

    // 토큰 만료 시간 확인
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      
      if (payload.exp && payload.exp < now) {
        console.log('🔄 토큰 만료됨, 갱신 필요');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('❌ 토큰 검증 실패:', error);
      return false;
    }
  }

  /**
   * 사용자 권한 확인
   */
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    return user.permissions?.includes(permission) || false;
  }

  /**
   * 사용자 역할 확인
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    return user.role === role;
  }

  /**
   * 관리자 권한 확인
   */
  isAdmin(): boolean {
    return this.hasRole('admin') || this.hasRole('super_admin');
  }

  /**
   * 액세스 토큰 가져오기
   */
  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  /**
   * 리프레시 토큰 가져오기
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  /**
   * 토큰 저장
   */
  private saveTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  }

  /**
   * 사용자 정보 저장
   */
  private saveUser(user: AuthUser): void {
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  /**
   * 인증 데이터 삭제
   */
  private clearAuthData(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('current_user');
  }

  /**
   * 인증 이벤트 발생
   */
  private emitAuthEvent(type: 'login' | 'logout', user?: AuthUser): void {
    const event = new CustomEvent(`auth:${type}`, {
      detail: user ? { user } : undefined,
    });
    window.dispatchEvent(event);
  }

  /**
   * 자동 토큰 갱신 설정
   */
  setupAutoRefresh(): void {
    const checkInterval = 5 * 60 * 1000; // 5분마다 확인
    
    setInterval(async () => {
      if (this.isAuthenticated()) {
        const token = this.getAccessToken();
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const now = Date.now() / 1000;
            const timeUntilExpiry = payload.exp - now;
            
            // 만료 10분 전에 갱신
            if (timeUntilExpiry < 10 * 60) {
              console.log('🔄 토큰 자동 갱신 시작');
              await this.refreshToken();
            }
          } catch (error) {
            console.error('❌ 자동 토큰 갱신 실패:', error);
          }
        }
      }
    }, checkInterval);
  }

  /**
   * 소셜 로그인 (추후 구현)
   */
  async socialLogin(provider: 'google' | 'github' | 'discord', code: string): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<LoginResponse>(
        `/auth/social/${provider}`,
        { code }
      );

      if (response.data) {
        this.saveTokens(response.data.access_token, response.data.refresh_token);
        this.saveUser(response.data.user);
        this.emitAuthEvent('login', response.data.user);
        
        console.log(`✅ ${provider} 소셜 로그인 성공:`, response.data.user.username);
      }

      return response.data!;
    } catch (error) {
      console.error(`❌ ${provider} 소셜 로그인 실패:`, error);
      throw error;
    }
  }
}

// 인증 서비스 인스턴스 생성 및 내보내기
export const authService = new AuthService();

// 앱 시작 시 자동 토큰 갱신 설정
authService.setupAutoRefresh();

export default authService;
