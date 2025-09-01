/**
 * 사용자 프로필 페이지 컴포넌트
 *
 * 사용자의 개인 정보를 조회하고 수정할 수 있는 프로필 관리 페이지입니다.
 * 프로필 이미지, 기본 정보, 계정 설정 등을 관리할 수 있습니다.
 *
 * 주요 기능:
 * - 사용자 기본 정보 조회 및 수정 (이름, 이메일, 자기소개)
 * - 프로필 이미지 업로드 및 변경
 * - 비밀번호 변경
 * - 계정 설정 관리 (알림 설정, 프라이버시 설정)
 * - 계정 탈퇴
 *
 * 보안 고려사항:
 * - 본인 계정만 수정 가능
 * - 비밀번호 변경 시 현재 비밀번호 확인
 * - 이메일 변경 시 이메일 인증 필요
 * - 민감한 정보 마스킹 처리
 *
 * UX/접근성 고려사항:
 * - 변경사항 자동 저장 또는 저장 확인
 * - 이미지 업로드 드래그 앤 드롭 지원
 * - 키보드 네비게이션 지원
 * - 스크린 리더 접근성
 * - 반응형 디자인
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-08-16
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

/**
 * 사용자 프로필 데이터 타입
 */
interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  bio: string;
  profile_image: string | null;
  timezone?: string;
  language?: string;
  country_code?: string;
  birth_date?: string | null;
  occupation?: string | null;
  created_at: string;
  updated_at?: string | null;
}

/**
 * 프로필 수정 폼 데이터 타입
 */
interface ProfileFormData {
  full_name: string;
  bio: string;
  profile_image: File | null;
  timezone?: string;
  language?: string;
  country_code?: string;
  birth_date?: string | null;
  occupation?: string | null;
}

/**
 * 폼 유효성 검증 오류 타입
 */
interface FormErrors {
  fullName?: string;
  bio?: string;
  profileImage?: string;
  general?: string;
}

/**
 * 프로필 페이지 메인 컴포넌트
 *
 * @returns {JSX.Element} 렌더링된 프로필 페이지
 */
const Profile: React.FC = () => {
  const { user, isAuthenticated, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, navigate, location]);

  // 컴포넌트 상태 관리
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    full_name: '',
    bio: '',
    profile_image: null,
    timezone: 'Asia/Seoul',
    language: 'ko',
    country_code: '',
    birth_date: null,
    occupation: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // 컴포넌트 마운트 시 사용자 프로필 로드
  useEffect(() => {
    console.log('👤 프로필 페이지 컴포넌트 로드됨');
    loadUserProfile();
  }, []);

  // 폼 데이터 변경 감지
  useEffect(() => {
    if (userProfile) {
      const hasFormChanges =
        formData.full_name !== userProfile.full_name ||
        formData.bio !== userProfile.bio ||
        formData.profile_image !== null ||
        formData.timezone !== userProfile.timezone ||
        formData.language !== userProfile.language ||
        formData.country_code !== userProfile.country_code ||
        formData.birth_date !== userProfile.birth_date ||
        formData.occupation !== userProfile.occupation;

      setHasChanges(hasFormChanges);
      console.debug('📝 프로필 폼 변경 감지:', { hasChanges: hasFormChanges });
    }
  }, [formData, userProfile]);

  /**
   * 사용자 프로필 데이터 로드
   */
  const loadUserProfile = async () => {
    try {
      console.log('🔄 사용자 프로필 로드 시작');
      setIsLoading(true);

      // TODO: 실제 API 호출로 사용자 프로필 조회
      // const response = await getUserProfile()

      // 임시 데이터 (실제 구현 시 교체 필요)
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockProfile: UserProfile = {
        id: 'user123',
        user_id: 'user123',
        full_name: '홍길동',
        bio: '안녕하세요! 대원 AI 비서를 사용하고 있습니다.',
        profile_image: null,
        timezone: 'Asia/Seoul',
        language: 'ko',
        country_code: 'KOR',
        birth_date: null,
        occupation: '',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-15T10:30:00Z',
      };

      setUserProfile(mockProfile);
      setFormData({
        full_name: mockProfile.full_name,
        bio: mockProfile.bio,
        profile_image: null,
        timezone: mockProfile.timezone,
        language: mockProfile.language,
        country_code: mockProfile.country_code,
        birth_date: mockProfile.birth_date,
        occupation: mockProfile.occupation,
      });

      console.log('✅ 사용자 프로필 로드 완료:', {
        userId: mockProfile.id,
        username: mockProfile.username,
      });
    } catch (error) {
      console.error('❌ 사용자 프로필 로드 실패:', error);
      setErrors({
        general: '프로필 정보를 불러오는 중 오류가 발생했습니다',
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 입력 필드 변경 핸들러
   */
  const handleInputChange = (field: keyof ProfileFormData, value: string) => {
    console.debug(`📝 프로필 입력 변경: ${field}`, {
      fieldLength: value.length,
    });

    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // 실시간 오류 제거
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  /**
   * 프로필 이미지 선택 핸들러
   */
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      console.debug('📷 프로필 이미지 선택 취소됨');
      return;
    }

    console.log('📷 프로필 이미지 선택됨:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });

    // 파일 유효성 검증
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    if (file.size > maxSize) {
      setErrors(prev => ({
        ...prev,
        profileImage: '이미지 크기는 5MB 이하여야 합니다',
      }));
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({
        ...prev,
        profileImage: 'JPEG, PNG, GIF, WebP 형식만 지원됩니다',
      }));
      return;
    }

    // 미리보기 이미지 생성
    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result as string;
      setPreviewImage(result);
      console.debug('🖼️ 프로필 이미지 미리보기 생성 완료');
    };
    reader.readAsDataURL(file);

    setFormData(prev => ({
      ...prev,
      profileImage: file,
    }));

    // 이미지 관련 오류 제거
    setErrors(prev => ({
      ...prev,
      profileImage: undefined,
    }));
  };

  /**
   * 프로필 이미지 제거 핸들러
   */
  const handleImageRemove = () => {
    console.log('🗑️ 프로필 이미지 제거');

    setFormData(prev => ({
      ...prev,
      profileImage: null,
    }));
    setPreviewImage(null);

    // 파일 입력 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * 폼 유효성 검증
   */
  const validateForm = (): boolean => {
    console.debug('🔍 프로필 폼 유효성 검증 시작');

    const newErrors: FormErrors = {};

    // 이름 검증
    if (!formData.full_name.trim()) {
      newErrors.fullName = '이름을 입력해주세요';
    } else if (formData.full_name.trim().length < 2) {
      newErrors.fullName = '이름은 2글자 이상이어야 합니다';
    } else if (formData.full_name.trim().length > 50) {
      newErrors.fullName = '이름은 50글자 이하여야 합니다';
    }

    // 자기소개 검증
    if (formData.bio.length > 500) {
      newErrors.bio = '자기소개는 500글자 이하여야 합니다';
    }

    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;

    console.debug('✅ 폼 유효성 검증 완료:', {
      isValid,
      errorCount: Object.keys(newErrors).length,
    });

    return isValid;
  };

  /**
   * 프로필 저장 핸들러
   */
  const handleSave = async () => {
    console.log('💾 프로필 저장 시작');

    if (!validateForm()) {
      console.warn('⚠️ 폼 유효성 검증 실패');
      return;
    }

    setIsSaving(true);
    setErrors({});

    try {
      // TODO: 실제 프로필 업데이트 API 호출
      // const response = await updateUserProfile(formData)

      // 임시 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 2000));

      console.log('✅ 프로필 저장 성공');

      // 사용자 프로필 상태 업데이트
      if (userProfile) {
        setUserProfile(prev =>
          prev
            ? {
                ...prev,
                full_name: formData.full_name,
                bio: formData.bio,
              }
            : null,
        );
      }

      setHasChanges(false);

      // 성공 알림 (실제 구현에서는 Toast 컴포넌트 사용)
      alert('프로필이 성공적으로 저장되었습니다!');
    } catch (error) {
      console.error('❌ 프로필 저장 실패:', error);
      setErrors({
        general: '프로필 저장 중 오류가 발생했습니다',
      });
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * 변경사항 취소 핸들러
   */
  const handleCancel = () => {
    console.log('↩️ 프로필 변경사항 취소');

    if (userProfile) {
      setFormData({
        full_name: userProfile.full_name,
        bio: userProfile.bio,
        profile_image: null,
        timezone: userProfile.timezone,
        language: userProfile.language,
        country_code: userProfile.country_code,
        birth_date: userProfile.birth_date,
        occupation: userProfile.occupation,
      });
    }

    setPreviewImage(null);
    setErrors({});
    setHasChanges(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * 비밀번호 변경 페이지로 이동
   */
  const handleChangePassword = () => {
    console.log('🔑 비밀번호 변경 페이지로 이동');
    navigate('/profile/change-password');
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-gray-600 dark:text-gray-400">
              프로필 정보를 불러오는 중...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 프로필 데이터가 없는 경우
  if (!userProfile) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            프로필을 찾을 수 없습니다
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            프로필 정보를 불러올 수 없습니다.
          </p>
          <Button onClick={() => navigate('/')}>홈으로 돌아가기</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-main-bg flex items-center justify-center py-8 px-2">
      <div className="w-full max-w-5xl space-y-8">
        {/* 페이지 헤더 */}
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
            프로필
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            개인 정보를 관리하고 계정 설정을 변경하세요
          </p>
        </div>

        {/* 전체 오류 메시지 */}
        {errors.general && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 shadow">
            <div className="flex">
              <div className="text-red-400 mr-3">⚠️</div>
              <div className="text-red-700 text-sm">{errors.general}</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 프로필 이미지 섹션 */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8 flex flex-col items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                프로필 이미지
              </h2>
              <div className="relative mb-4">
                <div className="h-32 w-32 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex items-center justify-center">
                  {previewImage || userProfile.profile_image ? (
                    <img
                      src={
                        previewImage || userProfile.profile_image || undefined
                      }
                      alt="프로필 이미지"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400 text-4xl">👤</div>
                  )}
                </div>
                {(previewImage || userProfile.profile_image) && (
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                    aria-label="프로필 이미지 제거"
                  >
                    ✕
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="profile-image-input"
              />
              <label
                htmlFor="profile-image-input"
                className="inline-block px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                📷 이미지 선택
              </label>
              {errors.profileImage && (
                <p className="mt-2 text-sm text-red-600" role="alert">
                  {errors.profileImage}
                </p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                JPEG, PNG, GIF, WebP (최대 5MB)
              </p>
            </div>
          </div>

          {/* 기본 정보 섹션 */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                기본 정보
              </h2>
              <div className="space-y-6">
                {/* 사용자명 (읽기 전용) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    사용자명
                  </label>
                  <Input
                    type="text"
                    value={userProfile.username}
                    disabled
                    className="w-full bg-gray-50 dark:bg-gray-700 border-none"
                    aria-describedby="username-help"
                  />
                  <p id="username-help" className="mt-1 text-sm text-gray-500">
                    사용자명은 변경할 수 없습니다
                  </p>
                </div>

                {/* 이메일 (읽기 전용) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    이메일 주소
                  </label>
                  <Input
                    type="email"
                    value={userProfile.email}
                    disabled
                    className="w-full bg-gray-50 dark:bg-gray-700 border-none"
                    aria-describedby="email-help"
                  />
                  <p id="email-help" className="mt-1 text-sm text-gray-500">
                    이메일 변경은 고객지원팀에 문의하세요
                  </p>
                </div>

                {/* 이름 */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    이름 *
                  </label>
                  <Input
                    id="fullName"
                    type="text"
                    value={formData.full_name}
                    onChange={e => handleInputChange('full_name', e.target.value)}
                    error={errors.fullName}
                    placeholder="홍길동"
                    className="w-full"
                    aria-describedby={
                      errors.fullName ? 'fullName-error' : undefined
                    }
                  />
                  {errors.fullName && (
                    <p
                      id="fullName-error"
                      className="mt-1 text-sm text-red-600"
                      role="alert"
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* 자기소개 */}
                <div>
                  <label
                    htmlFor="bio"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    자기소개
                  </label>
                  <textarea
                    id="bio"
                    rows={4}
                    value={formData.bio}
                    onChange={e => handleInputChange('bio', e.target.value)}
                    placeholder="자신을 소개해주세요..."
                    className={`w-full px-3 py-2 border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 ${
                      errors.bio
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-300 focus:border-blue-500'
                    }`}
                    maxLength={500}
                    aria-describedby={errors.bio ? 'bio-error' : 'bio-help'}
                  />
                  <div className="flex justify-between mt-1">
                    <div>
                      {errors.bio ? (
                        <p
                          id="bio-error"
                          className="text-sm text-red-600"
                          role="alert"
                        >
                          {errors.bio}
                        </p>
                      ) : (
                        <p id="bio-help" className="text-sm text-gray-500">
                          자신을 간단히 소개해주세요
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {formData.bio.length}/500
                    </p>
                  </div>
                </div>
              </div>

              {/* 액션 버튼들 */}
              <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                <Button
                  onClick={handleSave}
                  disabled={!hasChanges || isSaving}
                  className="flex-1 sm:flex-none rounded-xl shadow-md"
                >
                  {isSaving ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span>
                      저장 중...
                    </>
                  ) : (
                    '💾 변경사항 저장'
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={!hasChanges || isSaving}
                  className="flex-1 sm:flex-none rounded-xl shadow-md"
                >
                  취소
                </Button>

                <Button
                  variant="outline"
                  onClick={handleChangePassword}
                  disabled={isSaving}
                  className="flex-1 sm:flex-none rounded-xl shadow-md"
                >
                  🔑 비밀번호 변경
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 계정 정보 */}
        <div className="mt-8 bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            계정 정보
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">가입일:</span>
              <span className="ml-2 font-medium">
                {new Date(userProfile.created_at).toLocaleDateString('ko-KR')}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">마지막 로그인:</span>
              <span className="ml-2 font-medium">
                {new Date(userProfile.updated_at || '').toLocaleDateString('ko-KR')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
