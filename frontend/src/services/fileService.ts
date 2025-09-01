/**
 * 파일 서비스
 *
 * 파일 업로드, 다운로드, 관리 등의 기능을 제공합니다.
 *
 * @author AI Chat Service Team
 * @version 1.0.0
 * @since 2025-01-16
 */

import { apiClient } from './api';
import { API_ENDPOINTS } from '../types/api';
import { FileInfo, ImageInfo, VideoInfo, AudioInfo } from '../types/common';
import { PaginatedResponse } from '../types/api';

/**
 * 파일 업로드 옵션
 */
export interface FileUploadOptions {
  onProgress?: (progress: number) => void;
  maxSize?: number;
  allowedTypes?: string[];
  category?: string;
  tags?: string[];
}

/**
 * 파일 검색 필터
 */
export interface FileSearchFilter {
  search?: string;
  type?: string;
  category?: string;
  tags?: string[];
  size_min?: number;
  size_max?: number;
  date_from?: string;
  date_to?: string;
}

/**
 * 파일 서비스 클래스
 */
export class FileService {
  /**
   * 파일 업로드
   */
  async uploadFile(
    file: File,
    options?: FileUploadOptions
  ): Promise<FileInfo> {
    try {
      // 파일 크기 검증
      if (options?.maxSize && file.size > options.maxSize) {
        throw new Error(`파일 크기가 ${this.formatFileSize(options.maxSize)}를 초과합니다.`);
      }

      // 파일 타입 검증
      if (options?.allowedTypes && !options.allowedTypes.includes(file.type)) {
        throw new Error('지원하지 않는 파일 타입입니다.');
      }

      const formData = new FormData();
      formData.append('file', file);
      
      if (options?.category) {
        formData.append('category', options.category);
      }
      
      if (options?.tags) {
        formData.append('tags', JSON.stringify(options.tags));
      }

      const response = await apiClient.upload<FileInfo>(
        API_ENDPOINTS.FILES.UPLOAD,
        file,
        {
          onProgress: options?.onProgress,
          additionalData: {
            category: options?.category,
            tags: options?.tags ? JSON.stringify(options.tags) : undefined,
          },
        }
      );

      console.log('✅ 파일 업로드 성공:', response.data?.id);
      return response.data!;
    } catch (error) {
      console.error('❌ 파일 업로드 실패:', error);
      throw error;
    }
  }

  /**
   * 다중 파일 업로드
   */
  async uploadMultipleFiles(
    files: File[],
    options?: FileUploadOptions
  ): Promise<FileInfo[]> {
    try {
      const uploadPromises = files.map(file => this.uploadFile(file, options));
      const results = await Promise.allSettled(uploadPromises);
      
      const successful: FileInfo[] = [];
      const failed: string[] = [];
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          successful.push(result.value);
        } else {
          failed.push(`${files[index].name}: ${result.reason.message}`);
        }
      });
      
      if (failed.length > 0) {
        console.warn('⚠️ 일부 파일 업로드 실패:', failed);
      }
      
      console.log('✅ 다중 파일 업로드 완료:', successful.length);
      return successful;
    } catch (error) {
      console.error('❌ 다중 파일 업로드 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 목록 조회
   */
  async getFiles(
    page: number = 1,
    limit: number = 20,
    filter?: FileSearchFilter
  ): Promise<PaginatedResponse<FileInfo>> {
    try {
      const params = {
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<FileInfo>>(
        API_ENDPOINTS.FILES.LIST,
        params
      );

      console.log('✅ 파일 목록 조회 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 파일 목록 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 특정 파일 정보 조회
   */
  async getFileInfo(fileId: string): Promise<FileInfo> {
    try {
      const response = await apiClient.get<FileInfo>(`/files/${fileId}`);
      
      console.log('✅ 파일 정보 조회 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 파일 정보 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 다운로드
   */
  async downloadFile(fileId: string, filename?: string): Promise<void> {
    try {
      await apiClient.download(API_ENDPOINTS.FILES.DOWNLOAD(fileId), filename);
      console.log('✅ 파일 다운로드 성공:', fileId);
    } catch (error) {
      console.error('❌ 파일 다운로드 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 삭제
   */
  async deleteFile(fileId: string): Promise<void> {
    try {
      await apiClient.delete(API_ENDPOINTS.FILES.DELETE(fileId));
      console.log('✅ 파일 삭제 성공:', fileId);
    } catch (error) {
      console.error('❌ 파일 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 다중 파일 삭제
   */
  async deleteMultipleFiles(fileIds: string[]): Promise<void> {
    try {
      const deletePromises = fileIds.map(id => this.deleteFile(id));
      await Promise.allSettled(deletePromises);
      console.log('✅ 다중 파일 삭제 완료');
    } catch (error) {
      console.error('❌ 다중 파일 삭제 실패:', error);
      throw error;
    }
  }

  /**
   * 이미지 파일 정보 조회 (메타데이터 포함)
   */
  async getImageInfo(fileId: string): Promise<ImageInfo> {
    try {
      const response = await apiClient.get<ImageInfo>(`/files/${fileId}/image-info`);
      
      console.log('✅ 이미지 정보 조회 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 이미지 정보 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 비디오 파일 정보 조회 (메타데이터 포함)
   */
  async getVideoInfo(fileId: string): Promise<VideoInfo> {
    try {
      const response = await apiClient.get<VideoInfo>(`/files/${fileId}/video-info`);
      
      console.log('✅ 비디오 정보 조회 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 비디오 정보 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 오디오 파일 정보 조회 (메타데이터 포함)
   */
  async getAudioInfo(fileId: string): Promise<AudioInfo> {
    try {
      const response = await apiClient.get<AudioInfo>(`/files/${fileId}/audio-info`);
      
      console.log('✅ 오디오 정보 조회 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 오디오 정보 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 이미지 썸네일 생성
   */
  async generateThumbnail(
    fileId: string,
    width: number = 200,
    height: number = 200,
    quality: number = 80
  ): Promise<string> {
    try {
      const response = await apiClient.post<{ thumbnail_url: string }>(
        `/files/${fileId}/thumbnail`,
        { width, height, quality }
      );
      
      console.log('✅ 썸네일 생성 성공:', fileId);
      return response.data!.thumbnail_url;
    } catch (error) {
      console.error('❌ 썸네일 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 공유 링크 생성
   */
  async createShareLink(
    fileId: string,
    options?: {
      expiry?: string;
      password?: string;
      download_limit?: number;
    }
  ): Promise<{ share_url: string; expires_at?: string }> {
    try {
      const response = await apiClient.post<{ share_url: string; expires_at?: string }>(
        `/files/${fileId}/share`,
        options
      );
      
      console.log('✅ 공유 링크 생성 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 공유 링크 생성 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 태그 업데이트
   */
  async updateFileTags(fileId: string, tags: string[]): Promise<FileInfo> {
    try {
      const response = await apiClient.patch<FileInfo>(
        `/files/${fileId}/tags`,
        { tags }
      );
      
      console.log('✅ 파일 태그 업데이트 성공:', fileId);
      return response.data!;
    } catch (error) {
      console.error('❌ 파일 태그 업데이트 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 검색
   */
  async searchFiles(
    query: string,
    page: number = 1,
    limit: number = 20,
    filter?: Partial<FileSearchFilter>
  ): Promise<PaginatedResponse<FileInfo>> {
    try {
      const params = {
        q: query,
        page,
        limit,
        ...filter,
      };

      const response = await apiClient.get<PaginatedResponse<FileInfo>>(
        '/files/search',
        params
      );

      console.log('✅ 파일 검색 성공:', response.data?.items.length);
      return response.data!;
    } catch (error) {
      console.error('❌ 파일 검색 실패:', error);
      throw error;
    }
  }

  /**
   * 파일 크기 포맷팅
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 파일 타입 확인
   */
  getFileType(file: File | string): string {
    const mimeType = typeof file === 'string' ? file : file.type;
    
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('text/')) return 'text';
    if (mimeType.includes('pdf')) return 'pdf';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    if (mimeType.includes('word') || mimeType.includes('document')) return 'document';
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'spreadsheet';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'presentation';
    
    return 'file';
  }

  /**
   * 파일 타입 아이콘 가져오기
   */
  getFileIcon(file: File | string): string {
    const type = this.getFileType(file);
    
    const icons: Record<string, string> = {
      image: '🖼️',
      video: '🎥',
      audio: '🎵',
      text: '📄',
      pdf: '📕',
      archive: '📦',
      document: '📝',
      spreadsheet: '📊',
      presentation: '📋',
      file: '📎',
    };
    
    return icons[type] || icons.file;
  }

  /**
   * 드래그 앤 드롭 이벤트 처리
   */
  handleDragAndDrop(
    dropZone: HTMLElement,
    onFiles: (files: File[]) => void,
    onError?: (error: string) => void
  ): () => void {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('drag-over');
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('drag-over');
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('drag-over');

      const files = Array.from(e.dataTransfer?.files || []);
      
      if (files.length === 0) {
        onError?.('파일을 찾을 수 없습니다.');
        return;
      }

      onFiles(files);
    };

    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);

    // 정리 함수 반환
    return () => {
      dropZone.removeEventListener('dragover', handleDragOver);
      dropZone.removeEventListener('dragleave', handleDragLeave);
      dropZone.removeEventListener('drop', handleDrop);
    };
  }

  /**
   * 파일 유효성 검사
   */
  validateFile(
    file: File,
    options?: {
      maxSize?: number;
      allowedTypes?: string[];
      minWidth?: number;
      minHeight?: number;
    }
  ): { valid: boolean; error?: string } {
    // 크기 검사
    if (options?.maxSize && file.size > options.maxSize) {
      return {
        valid: false,
        error: `파일 크기가 ${this.formatFileSize(options.maxSize)}를 초과합니다.`,
      };
    }

    // 타입 검사
    if (options?.allowedTypes && !options.allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: '지원하지 않는 파일 타입입니다.',
      };
    }

    // 이미지 크기 검사 (비동기이므로 여기서는 생략, 업로드 시 서버에서 처리)
    
    return { valid: true };
  }
}

// 파일 서비스 인스턴스 생성 및 내보내기
export const fileService = new FileService();

export default fileService;
