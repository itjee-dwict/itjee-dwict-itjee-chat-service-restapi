/**
 * 로그인 페이지 컴포넌트 (버튼/입력창 테두리만 오렌지, 나머지 기본 테마)
 *
 * Ubuntu 오렌지 계열(#E95420) 테두리 강조, 배경/카드/텍스트는 기본값.
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isValidEmail } from '@/utils/helpers';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';

/**
 * 로그인 폼 데이터 인터페이스
 */
interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

/**
 * 로그인 에러 상태 인터페이스
 */
interface LoginErrors {
  email?: string;
  password?: string;
  general?: string;
}

/**
 * 로그인 페이지 메인 컴포넌트
 *
 * @returns 로그인 폼 JSX 요소
 */
const Login: React.FC = () => {
  // 라우팅 관련
  const navigate = useNavigate();
  const location = useLocation();

  // 폼 상태 관리
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  // 에러 상태 관리
  const [errors, setErrors] = useState<LoginErrors>({});

  // UI 상태 관리
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);

  const { showToast } = useToast();
  const { login } = useAuth(); // 인증 훅에서 login 함수 사용

  // 리디렉션 경로 (로그인 후 이동할 페이지)
  let redirectPath = (location.state as any)?.from;
  if (!redirectPath || redirectPath === '/login') {
    redirectPath = '/'; // 이전 페이지 정보가 없거나 /login이면 Home으로 이동
  }

  // 인증 체크 중에는 아무것도 렌더링하지 않음
  // if (authIsLoading) return null;

  console.debug('🔐 Login 컴포넌트 렌더링');

  /**
   * 컴포넌트 마운트 시 이메일 필드에 포커스
   */
  useEffect(() => {
    // URL 쿼리에서 이메일 파라미터 확인 (이메일 인증 후 리디렉션 등)
    const urlParams = new URLSearchParams(location.search);
    const emailParam = urlParams.get('email');

    if (emailParam && isValidEmail(emailParam)) {
      setFormData(prev => ({ ...prev, email: emailParam }));
      console.debug(`📧 URL에서 이메일 자동 입력: ${emailParam}`);
    }
  }, [location.search]);

  /**
   * 이미 인증된 사용자는 로그인 페이지 접근 시 원래 페이지(혹은 /chat)로 리디렉션
   */
  useEffect(() => {
    // isAuthenticated가 false일 때는 아무 동작도 하지 않음
  }, []);

  /**
   * 입력 필드 변경 핸들러
   */
  const handleInputChange = useCallback(
    (field: keyof LoginFormData) => {
      return (e: React.ChangeEvent<HTMLInputElement>) => {
        const value =
          field === 'rememberMe' ? e.target.checked : e.target.value;

        setFormData(prev => ({
          ...prev,
          [field]: value,
        }));

        // 입력 시 해당 필드의 에러 제거
        if (errors[field as keyof LoginErrors]) {
          setErrors(prev => ({
            ...prev,
            [field]: undefined,
          }));
        }

        console.debug(`📝 입력 필드 변경: ${field} = ${value}`);
      };
    },
    [errors],
  );

  /**
   * 폼 유효성 검증
   */
  const validateForm = useCallback((): boolean => {
    const newErrors: LoginErrors = {};

    // 이메일 검증
    if (!formData.email.trim()) {
      newErrors.email = '이메일을 입력해주세요.';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = '올바른 이메일 형식을 입력해주세요.';
    }

    // 비밀번호 검증
    if (!formData.password) {
      newErrors.password = '비밀번호를 입력해주세요.';
    } else if (formData.password.length < 6) {
      newErrors.password = '비밀번호는 최소 6자 이상이어야 합니다.';
    }

    setErrors(newErrors);

    const isValid = Object.keys(newErrors).length === 0;
    console.debug(`✅ 폼 유효성 검증 결과: ${isValid}`);

    return isValid;
  }, [formData]);

  /**
   * 로그인 처리 함수
   */
  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      console.debug('🚀 로그인 시도 시작');

      // 폼 유효성 검증
      if (!validateForm()) {
        console.warn('⚠️ 폼 유효성 검증 실패');
        return;
      }

      // 로그인 시도 제한 확인 (브루트 포스 방지)
      if (loginAttempts >= 5) {
        setErrors({
          general: '로그인 시도 횟수가 초과되었습니다. 잠시 후 다시 시도해주세요.',
        });
        console.warn('🚫 로그인 시도 횟수 초과');
        return;
      }

      setIsLoading(true);
      setErrors({});

      try {
        // 커스텀 훅을 통한 로그인 처리
        await login({
          email: formData.email,
          password: formData.password,
          remember_me: formData.rememberMe,
        });

        // 성공 메시지 Toast
        showToast('로그인되었습니다!', 'success');

        // 원래 페이지로 리디렉션
        navigate(redirectPath, { replace: true });
      } catch (error: any) {
        setLoginAttempts(prev => prev + 1);
        setErrors({
          general: error?.message || '이메일 또는 비밀번호가 올바르지 않습니다.',
        });
        console.warn('❌ 로그인 실패', error);
      } finally {
        setIsLoading(false);
      }
    },
    [formData, validateForm, loginAttempts, navigate, "/Home", showToast, login],
    //redirectPath
  );

  /**
   * 비밀번호 표시/숨김 토글
   */
  const togglePasswordVisibility = useCallback(() => {
    setShowPassword(prev => !prev);
    console.debug(`👁️ 비밀번호 표시 토글: ${!showPassword}`);
  }, [showPassword]);

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900"
    >
      <div
        className="max-w-md w-full space-y-8 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
      >
        {/* 헤더 */}
        <div className="text-center flex flex-col items-center gap-2">
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
            로그인
          </h1>
          <p className="text-gray-700 dark:text-gray-300">
            Ubuntu AI 비서에 로그인하세요
          </p>
        </div>

        {/* 전체 에러 메시지 */}
        {errors.general && (
          <div className="rounded-lg p-4 bg-orange-50 border border-[#E95420]">
            <div className="flex">
              <div className="mr-3 text-[#E95420]">⚠️</div>
              <div className="text-sm text-[#E95420]">{errors.general}</div>
            </div>
          </div>
        )}

        {/* 로그인 폼 */}
        <form className="mt-8 space-y-6" onSubmit={handleLogin} noValidate>
          <div className="space-y-4">
            {/* 이메일 입력 */}
            <Input
              label="이메일 주소"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              error={errors.email}
              placeholder="user@example.com"
              autoComplete="email"
              required
              disabled={isLoading}
              className="w-full border-2 border-[#E95420] focus:ring-2 focus:ring-[#E95420] focus:border-[#E95420]"
            />

            {/* 비밀번호 입력 */}
            <div className="relative">
              <Input
                label="비밀번호"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange('password')}
                error={errors.password}
                placeholder="비밀번호를 입력하세요"
                autoComplete="current-password"
                required
                disabled={isLoading}
                className="w-full border-2 border-[#E95420] focus:ring-2 focus:ring-[#E95420] focus:border-[#E95420]"
              />
              {/* 비밀번호 표시/숨김 버튼 */}
              <button
                type="button"
                className="absolute right-3 top-9"
                style={{ color: '#E95420' }}
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="#E95420" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="#E95420" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* 추가 옵션 */}
          <div className="flex items-center justify-between">
            {/* 로그인 유지 체크박스 */}
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleInputChange('rememberMe')}
                className="h-4 w-4 rounded border-2 border-[#E95420] focus:ring-2 focus:ring-[#E95420] accent-[#E95420]"
                disabled={isLoading}
              />
              <span className="ml-2 text-sm text-[#E95420]">
                로그인 유지
              </span>
            </label>

            {/* 비밀번호 찾기 링크 */}
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-[#E95420] hover:underline"
            >
              비밀번호를 잊으셨나요?
            </Link>
          </div>

          {/* 로그인 버튼 */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            disabled={isLoading}
            className="w-full py-3 text-lg font-semibold rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed border-2 border-[#E95420]"
            style={{
              background: isLoading ? '#F6A800' : '',
              color: '#fff',
              borderColor: '#E95420',
              boxShadow: '0 2px 8px 0 rgba(233,84,32,0.10)',
            }}
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                로그인 중...
              </>
            ) : (
              '로그인'
            )}
          </Button>

          {/* 회원가입 링크 */}
          <div className="text-center">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              아직 계정이 없으신가요?{' '}
              <Link
                to="/register"
                className="font-medium text-[#F6A800] hover:underline"
              >
                회원가입
              </Link>
            </p>
          </div>
        </form>

        {/* 소셜 로그인 (추후 구현) */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E95420]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-[#E95420]">
                또는
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              className="w-full inline-flex justify-center py-2 px-4 rounded-md shadow-sm text-sm font-medium transition-colors border-2 border-[#E95420] bg-white dark:bg-gray-800 text-[#E95420]"
              disabled={isLoading}
            >
              <svg className="w-5 h-5" fill="#E95420" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="ml-2">GitHub</span>
            </button>

            <button
              type="button"
              className="w-full inline-flex justify-center py-2 px-4 rounded-md shadow-sm text-sm font-medium transition-colors border-2 border-[#E95420] bg-white dark:bg-gray-800 text-[#E95420]"
              disabled={isLoading}
            >
              <svg className="w-5 h-5" fill="#E95420" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span className="ml-2">Google</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
