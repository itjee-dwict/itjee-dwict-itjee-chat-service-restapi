/**
 * 기본 API 클라이언트
 *
 * HTTP 요청을 처리하는 기본 API 클라이언트입니다.
 * 인증, 에러 처리, 요청/응답 인터셉터 등의 기능을 제공합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import {
  ApiResponse,
  ApiError,
  ApiRequestConfig,
  HTTP_STATUS,
  API_TIMEOUTS,
  CONTENT_TYPES,
} from '../types/api';

/**
 * API 클라이언트 설정
 */
interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

/**
 * 요청 인터셉터 함수 타입
 */
type RequestInterceptor = (config: ApiRequestConfig) => ApiRequestConfig | Promise<ApiRequestConfig>;

/**
 * 응답 인터셉터 함수 타입
 */
type ResponseInterceptor = (response: any) => any | Promise<any>;

/**
 * 에러 인터셉터 함수 타입
 */
type ErrorInterceptor = (error: ApiError) => ApiError | Promise<ApiError>;

/**
 * API 클라이언트 클래스
 */
class ApiClient {
  private baseURL: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  constructor(config: ApiClientConfig) {
    this.baseURL = config.baseURL.replace(/\/$/, '');
    this.timeout = config.timeout || API_TIMEOUTS.DEFAULT;
    this.defaultHeaders = {
      'Content-Type': CONTENT_TYPES.JSON,
      'Accept': CONTENT_TYPES.JSON,
      ...config.headers,
    };

    // 기본 요청 인터셉터 추가
    this.addRequestInterceptor(this.addAuthHeader.bind(this));
    this.addRequestInterceptor(this.addRequestId.bind(this));

    // 기본 응답 인터셉터 추가
    this.addResponseInterceptor(this.logResponse.bind(this));

    // 기본 에러 인터셉터 추가
    this.addErrorInterceptor(this.handleAuthError.bind(this));
  }

  /**
   * 요청 인터셉터 추가
   */
  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * 응답 인터셉터 추가
   */
  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * 에러 인터셉터 추가
   */
  addErrorInterceptor(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor);
  }

  /**
   * 인증 헤더 추가 인터셉터
   */
  private addAuthHeader(config: ApiRequestConfig): ApiRequestConfig {
    const token = this.getAuthToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  }

  /**
   * 요청 ID 추가 인터셉터
   */
  private addRequestId(config: ApiRequestConfig): ApiRequestConfig {
    config.headers = {
      ...config.headers,
      'X-Request-ID': this.generateRequestId(),
    };
    return config;
  }

  /**
   * 응답 로깅 인터셉터
   */
  private logResponse(response: any): any {
    if (import.meta.env.DEV) {
      console.log('🌐 API 응답:', {
        url: response.url,
        status: response.status,
        data: response.data,
      });
    }
    return response;
  }

  /**
   * 인증 에러 처리 인터셉터
   * 401(만료/유효하지 않은 토큰) 응답 시 즉시 로그인 페이지로 이동합니다.
   */
  private async handleAuthError(error: ApiError): Promise<ApiError> {
    if (error.code === HTTP_STATUS.UNAUTHORIZED.toString()) {
      // 토큰 만료 또는 인증 실패 시 즉시 로그아웃 및 로그인 페이지 이동
      this.handleLogout();
      // 아래 코드는 더 이상 실행되지 않음 (window.location.href로 이동)
    }
    return error;
  }

  /**
   * 인증 토큰 가져오기
   */
  private getAuthToken(): string | null {
    return localStorage.getItem('access_token');
  }

  /**
   * 리프레시 토큰 가져오기
   */
  private getRefreshToken(): string | null {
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
   * 토큰 삭제
   */
  private clearTokens(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  /**
   * 요청 ID 생성
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 토큰 리프레시
   */
  private async refreshToken(): Promise<void> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('리프레시 토큰을 찾을 수 없습니다');
    }

    const response = await this.request({
      method: 'POST',
      url: '/auth/refresh',
      data: { refresh_token: refreshToken },
    });

    if (response.data.access_token && response.data.refresh_token) {
      this.saveTokens(response.data.access_token, response.data.refresh_token);
    } else {
      throw new Error('유효하지 않은 리프레시 응답');
    }
  }

  /**
   * 로그아웃 처리
   */
  private handleLogout(): void {
    this.clearTokens();
    // 로그아웃 이벤트 발생 (다른 컴포넌트에서 감지할 수 있도록)
    window.dispatchEvent(new CustomEvent('auth:logout'));
    // 로그인 페이지로 리다이렉트
    window.location.href = '/login';
  }

  /**
   * URL 구성
   */
  private buildUrl(url: string, params?: Record<string, any>): string {
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      return queryString ? `${fullUrl}?${queryString}` : fullUrl;
    }
    
    return fullUrl;
  }

  /**
   * 요청 설정 처리
   */
  private async processRequestConfig(config: ApiRequestConfig): Promise<ApiRequestConfig> {
    let processedConfig: ApiRequestConfig = {
      ...config,
      headers: {
        ...this.defaultHeaders,
        ...config.headers,
      },
      timeout: config.timeout || this.timeout,
    };

    // 요청 인터셉터 실행
    for (const interceptor of this.requestInterceptors) {
      processedConfig = await interceptor(processedConfig);
    }

    return processedConfig;
  }

  /**
   * 응답 처리
   */
  private async processResponse(response: Response, config: ApiRequestConfig): Promise<any> {
    let processedResponse = {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: null as any,
      url: config.url,
    };

    // Content-Type에 따른 응답 파싱
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      processedResponse.data = await response.json();
    } else if (contentType?.includes('text/')) {
      processedResponse.data = await response.text();
    } else {
      processedResponse.data = await response.blob();
    }

    // 응답 인터셉터 실행
    for (const interceptor of this.responseInterceptors) {
      processedResponse = await interceptor(processedResponse);
    }

    return processedResponse;
  }

  /**
   * 에러 처리
   */
  private async processError(error: any): Promise<never> {
    let apiError: ApiError;

    if (error.name === 'AbortError') {
      apiError = {
        code: 'REQUEST_TIMEOUT',
        message: '요청 시간이 초과되었습니다.',
        timestamp: new Date().toISOString(),
      };
    } else if (error instanceof TypeError && error.message.includes('fetch')) {
      apiError = {
        code: 'NETWORK_ERROR',
        message: '네트워크 연결을 확인해주세요.',
        timestamp: new Date().toISOString(),
      };
    } else if (error.status) {
      // HTTP 에러
      apiError = {
        code: error.status.toString(),
        message: error.data?.message || error.statusText || '요청 처리 중 오류가 발생했습니다.',
        details: error.data,
        timestamp: new Date().toISOString(),
      };
    } else {
      // 기타 에러
      apiError = {
        code: 'UNKNOWN_ERROR',
        message: error.message || '알 수 없는 오류가 발생했습니다.',
        timestamp: new Date().toISOString(),
      };
    }

    // 에러 인터셉터 실행
    for (const interceptor of this.errorInterceptors) {
      apiError = await interceptor(apiError);
    }

    throw apiError;
  }

  /**
   * 기본 HTTP 요청 메서드
   */
  async request<T = any>(config: ApiRequestConfig): Promise<ApiResponse<T>> {
    try {
      const processedConfig = await this.processRequestConfig(config);
      const url = this.buildUrl(processedConfig.url, processedConfig.params);

      // AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), processedConfig.timeout);

      const fetchOptions: RequestInit = {
        method: processedConfig.method,
        headers: processedConfig.headers,
        signal: controller.signal,
      };

      // GET 요청이 아닌 경우 body 추가
      if (processedConfig.method !== 'GET' && processedConfig.data) {
        if (processedConfig.data instanceof FormData) {
          fetchOptions.body = processedConfig.data;
          // FormData 사용 시 Content-Type 헤더 제거 (브라우저가 자동 설정)
          delete (fetchOptions.headers as Record<string, string>)['Content-Type'];
        } else {
          fetchOptions.body = JSON.stringify(processedConfig.data);
        }
      }

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      if (!response.ok) {
        const processedResponse = await this.processResponse(response, processedConfig);
        await this.processError(processedResponse);
      }

      const processedResponse = await this.processResponse(response, processedConfig);

      return {
        success: true,
        data: processedResponse.data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      await this.processError(error);
      throw error; // 에러를 다시 throw하여 호출자가 처리할 수 있도록 함
    }
  }

  /**
   * GET 요청
   */
  async get<T = any>(url: string, params?: Record<string, any>, config?: Partial<ApiRequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'GET',
      url,
      params,
      ...config,
    });
  }

  /**
   * POST 요청
   */
  async post<T = any>(url: string, data?: any, config?: Partial<ApiRequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'POST',
      url,
      data,
      ...config,
    });
  }

  /**
   * PUT 요청
   */
  async put<T = any>(url: string, data?: any, config?: Partial<ApiRequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'PUT',
      url,
      data,
      ...config,
    });
  }

  /**
   * PATCH 요청
   */
  async patch<T = any>(url: string, data?: any, config?: Partial<ApiRequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'PATCH',
      url,
      data,
      ...config,
    });
  }

  /**
   * DELETE 요청
   */
  async delete<T = any>(url: string, config?: Partial<ApiRequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'DELETE',
      url,
      ...config,
    });
  }

  /**
   * 파일 업로드
   */
  async upload<T = any>(
    url: string, 
    file: File, 
    config?: Partial<ApiRequestConfig> & {
      onProgress?: (progress: number) => void;
      additionalData?: Record<string, any>;
    }
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (config?.additionalData) {
      Object.entries(config.additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    return this.request<T>({
      method: 'POST',
      url,
      data: formData,
      timeout: API_TIMEOUTS.UPLOAD,
      ...config,
    });
  }

  /**
   * 파일 다운로드
   */
  async download(url: string, filename?: string): Promise<void> {
    try {
      const response = await this.request({
        method: 'GET',
        url,
        timeout: API_TIMEOUTS.DOWNLOAD,
      });

      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('파일 다운로드 실패:', error);
      throw error;
    }
  }
}

// API 클라이언트 인스턴스 생성 및 내보내기
const API_BASE_URL = 'http://localhost:8001/api';

export const apiClient = new ApiClient({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUTS.DEFAULT,
});

export default apiClient;
