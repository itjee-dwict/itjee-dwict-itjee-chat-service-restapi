import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services';
import { AuthUser, LoginRequest, RegisterRequest } from '../types/user';
import { useToast } from '../contexts/ToastContext';

/**
 * 인증 관련 상태와 함수를 제공하는 커스텀 훅.
 *
 * - 토큰 만료 및 인증 동기화, 멀티탭 동기화, 한글 주석 등 ITJEE 가이드 적용.
 */
export const useAuth = () => {
  // 현재 사용자 정보
  const [user, setUser] = useState<AuthUser | null>(null);
  // 인증 상태
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  /**
   * 토큰 만료 여부를 확인하고, 만료 시 로그아웃 처리합니다.
   */
  const checkTokenAndSync = useCallback(() => {
    try {
      const token = authService.getAccessToken();
      const userData = authService.getCurrentUser();
      if (!token || !userData) {
        setUser(null);
        setIsAuthenticated(false);
        return;
      }
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      if (payload.exp && payload.exp < now) {
        // 토큰 만료 시 로그아웃 처리
        authService.logout();
        setUser(null);
        setIsAuthenticated(false);
        showToast('인증 정보가 만료되었습니다. 다시 로그인해 주세요.', 'error');
        return;
      }
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      // 토큰 파싱 오류 시 로그아웃 처리
      authService.logout();
      setUser(null);
      setIsAuthenticated(false);
      showToast('인증 정보가 유효하지 않습니다. 다시 로그인해 주세요.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  // 초기 로드 및 토큰/사용자 동기화
  useEffect(() => {
    checkTokenAndSync();
    // eslint-disable-next-line
  }, []);

  /**
   * storage, 커스텀 이벤트(auth:login, auth:logout) 기반 인증 상태 동기화
   */
  useEffect(() => {
    // 스토리지 변경(다른 탭) 동기화
    const handleStorage = (e: StorageEvent) => {
      if (['access_token', 'refresh_token', 'current_user'].includes(e.key!)) {
        checkTokenAndSync();
      }
    };
    // 커스텀 이벤트 동기화
    const handleAuthEvent = () => {
      checkTokenAndSync();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('auth:login', handleAuthEvent);
    window.addEventListener('auth:logout', handleAuthEvent);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('auth:login', handleAuthEvent);
      window.removeEventListener('auth:logout', handleAuthEvent);
    };
  }, [checkTokenAndSync]);

  /**
   * 로그인 함수
   */
  const login = useCallback(async (credentials: LoginRequest) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      setUser(response.user);
      setIsAuthenticated(true);
      showToast('로그인에 성공했습니다.', 'success');
      // 로그인 이벤트 발생(멀티탭 동기화)
      window.dispatchEvent(new Event('auth:login'));
      return response;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      showToast('로그인에 실패했습니다.', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  /**
   * 회원가입 함수
   */
  const register = useCallback(async (userData: RegisterRequest) => {
    setIsLoading(true);
    try {
      const response = await authService.register(userData);
      setUser(response);
      setIsAuthenticated(true);
      showToast('회원가입에 성공했습니다.', 'success');
      window.dispatchEvent(new Event('auth:login'));
      return response;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      showToast('회원가입에 실패했습니다.', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  /**
   * 로그아웃 함수
   */
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
      showToast('로그아웃 되었습니다.', 'info');
      // 로그아웃 이벤트 발생(멀티탭 동기화)
      window.dispatchEvent(new Event('auth:logout'));
    } catch (error) {
      showToast('로그아웃 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  /**
   * 사용자 정보 새로고침
   */
  const refreshUser = useCallback(async () => {
    try {
      const userData = authService.getCurrentUser();
      setUser(userData);
      return userData;
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      showToast('사용자 정보 새로고침 실패', 'error');
      throw error;
    }
  }, [showToast]);

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    refreshUser,
  };
};
