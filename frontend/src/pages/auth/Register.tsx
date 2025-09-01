/**
 * 회원가입 페이지 컴포넌트
 *
 * 새로운 사용자의 계정 생성을 위한 회원가입 폼을 제공합니다.
 * 사용자 정보 입력, 유효성 검증, 계정 생성 등의 기능을 담당합니다.
 *
 * 주요 기능:
 * - 사용자 기본 정보 입력 (이름, 이메일, 비밀번호)
 * - 실시간 입력 유효성 검증
 * - 중복 이메일 확인
 * - 비밀번호 강도 검사
 * - 회원가입 완료 후 로그인 페이지로 리디렉션
 *
 * 보안 고려사항:
 * - 클라이언트 사이드 입력 검증 (서버 사이드 검증 보완용)
 * - 비밀번호 마스킹 처리
 * - CSRF 방지를 위한 토큰 처리
 * - 스팸 방지를 위한 rate limiting
 *
 * UX/접근성 고려사항:
 * - 명확한 오류 메시지 표시
 * - 키보드 네비게이션 지원
 * - 스크린 리더 접근성
 * - 반응형 디자인
 * - 로딩 상태 표시
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc'; // Google 아이콘 추가
import { Eye, EyeOff } from 'lucide-react'; // lucide-react 아이콘 추가

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // 컴포넌트 상태 관리
  const [formData, setFormData] = useState<RegisterFormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 비밀번호 표시 여부
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // 비밀번호 확인 표시 여부

  // 컴포넌트 마운트 시 로그 출력
  useEffect(() => {
    console.log('📝 회원가입 페이지 컴포넌트 로드됨');

    // 페이지 방문 추적
    console.log('📊 회원가입 페이지 방문 기록:', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      referrer: document.referrer || 'direct',
    });
  }, []);

  /**
   * 입력 필드 값 변경 핸들러
   *
   * @param {keyof RegisterFormData} field - 변경된 필드명
   * @param {string} value - 새로운 값
   */
  const handleInputChange = (field: keyof RegisterFormData, value: string) => {
    console.debug(`📝 회원가입 폼 입력 변경: ${field}`, {
      fieldLength: value.length,
      hasValue: value.length > 0,
    });

    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // 실시간 유효성 검증 (해당 필드만)
    if (isSubmitted) {
      validateField(field, value);
    }
  };

  /**
   * 개별 필드 유효성 검증
   *
   * @param {keyof RegisterFormData} field - 검증할 필드
   * @param {string} value - 검증할 값
   */
  const validateField = (field: keyof RegisterFormData, value: string) => {
    const newErrors = { ...errors };

    switch (field) {
      case 'username':
        if (!value.trim()) {
          newErrors.username = '아이디(닉네임)를 입력해주세요';
        } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(value)) {
          newErrors.username = '아이디는 3~20자 영문, 숫자, 언더스코어만 가능합니다';
        } else {
          delete newErrors.username;
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value.trim()) {
          newErrors.email = '이메일을 입력해주세요';
        } else if (!emailRegex.test(value)) {
          newErrors.email = '올바른 이메일 형식을 입력해주세요';
        } else if (value.length > 255) {
          newErrors.email = '이메일이 너무 깁니다';
        } else {
          delete newErrors.email;
        }
        break;

      case 'password':
        if (!value) {
          newErrors.password = '비밀번호를 입력해주세요';
        } else if (value.length < 8) {
          newErrors.password = '비밀번호는 8글자 이상이어야 합니다';
        } else if (value.length > 128) {
          newErrors.password = '비밀번호가 너무 깁니다';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          newErrors.password =
            '비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다';
        } else {
          delete newErrors.password;
        }
        break;

      case 'confirmPassword':
        if (!value) {
          newErrors.confirmPassword = '비밀번호 확인을 입력해주세요';
        } else if (value !== formData.password) {
          newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
        } else {
          delete newErrors.confirmPassword;
        }
        break;
    }

    setErrors(newErrors);
  };

  /**
   * 전체 폼 유효성 검증
   *
   * @returns {boolean} 폼이 유효한지 여부
   */
  const validateForm = (): boolean => {
    console.debug('🔍 회원가입 폼 전체 유효성 검증 시작');

    const newErrors: FormErrors = {};

    // 모든 필드 검증
    Object.keys(formData).forEach(field => {
      validateField(
        field as keyof RegisterFormData,
        formData[field as keyof RegisterFormData],
      );
    });

    // 추가 검증 로직
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
    }
    if (!formData.username) {
      newErrors.username = '아이디(닉네임)를 입력해주세요';
    }
    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;

    console.debug('✅ 폼 유효성 검증 완료:', {
      isValid,
      errorCount: Object.keys(newErrors).length,
      errors: newErrors,
    });

    return isValid;
  };

  /**
   * 회원가입 폼 제출 핸들러
   *
   * @param {React.FormEvent} e - 폼 제출 이벤트
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);

    console.log('📤 회원가입 폼 제출 시도:', {
      timestamp: new Date().toISOString(),
      formData: {
        email: formData.email,
        passwordLength: formData.password.length,
      },
    });

    // 클라이언트 사이드 유효성 검증
    if (!validateForm()) {
      console.warn('⚠️ 폼 유효성 검증 실패 - 서버 요청 중단');
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      console.log('🔄 회원가입 API 호출 시작');

      // 커스텀 훅을 통한 회원가입 처리
      await register({
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        terms_accepted: true,
      });

      console.log('✅ 회원가입 성공');

      // 성공 시 로그인 페이지로 리디렉션
      console.log('🔄 로그인 페이지로 리디렉션');
      navigate('/login', {
        state: {
          message: '회원가입이 완료되었습니다. 로그인해주세요.',
          email: formData.email,
        },
      });
    } catch (error) {
      console.error('❌ 회원가입 실패:', error);

      const errorMessage =
        error instanceof Error
          ? `회원가입 중 오류가 발생했습니다.\n${error.message}`
          : '회원가입 중 오류가 발생했습니다';

      setErrors({
        general: errorMessage,
      });
    } finally {
      setIsLoading(false);
      console.log('🏁 회원가입 처리 완료');
    }
  };

  /**
   * 로그인 페이지로 이동 핸들러
   */
  const handleGoToLogin = () => {
    console.log('🔐 로그인 페이지로 이동');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-950 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white/80 dark:bg-gray-900/80 rounded-2xl shadow-2xl p-8 border border-white/30 dark:border-gray-800/60 backdrop-blur-md">
        {/* 헤더 섹션 */}
        <div className="text-center flex flex-col items-center gap-2">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 tracking-tight">
            회원가입
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            대원 AI 비서에 오신 것을 환영합니다
          </p>
        </div>

        {/* 전체 오류 메시지 */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="text-red-400 mr-3">⚠️</div>
              <div className="text-red-700 text-sm">{errors.general}</div>
            </div>
          </div>
        )}

        {/* 회원가입 폼 */}
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* 아이디(닉네임) 입력 */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              아이디(닉네임) *
            </label>
            <Input
              id="username"
              type="text"
              placeholder="아이디 또는 닉네임"
              value={formData.username}
              onChange={e => handleInputChange('username', e.target.value)}
              error={errors.username}
              disabled={isLoading}
              required
              aria-describedby={errors.username ? 'username-error' : undefined}
              className="w-full"
            />
            {errors.username && (
              <p
                id="username-error"
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors.username}
              </p>
            )}
          </div>

          {/* 이메일 입력 */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              이메일 주소 *
            </label>
            <Input
              id="email"
              type="email"
              placeholder="hong@example.com"
              value={formData.email}
              onChange={e => handleInputChange('email', e.target.value)}
              error={errors.email}
              disabled={isLoading}
              required
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="w-full"
            />
            {errors.email && (
              <p
                id="email-error"
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* 비밀번호 입력 */}
          <div className="relative">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              비밀번호 *
            </label>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="8글자 이상, 대소문자·숫자 포함"
              value={formData.password}
              onChange={e => handleInputChange('password', e.target.value)}
              error={errors.password}
              disabled={isLoading}
              required
              aria-describedby={
                errors.password ? 'password-error' : 'password-help'
              }
              className="w-full pr-10"
            />
            {/* 비밀번호 표시/숨김 토글 버튼 - Google 아이콘 또는 Eye/EyeOff */}
            <button
              type="button"
              tabIndex={-1}
              className="absolute top-9 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none"
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
            {errors.password ? (
              <p
                id="password-error"
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors.password}
              </p>
            ) : (
              <p
                id="password-help"
                className="mt-1 text-sm text-gray-500 dark:text-gray-400"
              >
                8글자 이상, 대문자·소문자·숫자를 포함해야 합니다
              </p>
            )}
          </div>

          {/* 비밀번호 확인 입력 */}
          <div className="relative">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              비밀번호 확인 *
            </label>
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="비밀번호를 다시 입력하세요"
              value={formData.confirmPassword}
              onChange={e => handleInputChange('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
              disabled={isLoading}
              required
              aria-describedby={
                errors.confirmPassword ? 'confirmPassword-error' : undefined
              }
              className="w-full pr-10"
            />
            {/* 비밀번호 확인 표시/숨김 토글 버튼 - Google 아이콘 또는 Eye/EyeOff */}
            <button
              type="button"
              tabIndex={-1}
              className="absolute top-9 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none"
              onClick={() => setShowConfirmPassword(v => !v)}
              aria-label={showConfirmPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
            {errors.confirmPassword && (
              <p
                id="confirmPassword-error"
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* 제출 버튼 */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 text-lg font-semibold bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
            aria-describedby="submit-help"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                가입 처리 중...
              </>
            ) : (
              '회원가입'
            )}
          </Button>

          <p
            id="submit-help"
            className="text-sm text-gray-500 dark:text-gray-400 text-center"
          >
            가입하시면{' '}
            <Link to="/terms" className="text-blue-600 hover:underline">
              이용약관
            </Link>{' '}
            및{' '}
            <Link to="/privacy" className="text-blue-600 hover:underline">
              개인정보처리방침
            </Link>
            에 동의하는 것으로 간주됩니다.
          </p>
        </form>

        {/* 로그인 링크 */}
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">
            이미 계정이 있으신가요?{' '}
            <button
              type="button"
              onClick={handleGoToLogin}
              className="text-blue-600 hover:text-blue-700 font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
            >
              로그인하기
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
