// AI 모델 관리 API 연동 서비스
// 모든 함수와 주석은 한국어로 작성합니다.
import axios from 'axios';
import { Model } from '../types/model';

const API_PREFIX = '/api/models';

// 모델 목록 조회
export async function getModels(): Promise<Model[]> {
    const res = await axios.get(API_PREFIX);
    return res.data;
}

// 모델 등록
export async function createModel(model: Omit<Model, 'id'>): Promise<{ id: string }> {
    const res = await axios.post(API_PREFIX, model);
    return res.data;
}

// 모델 삭제
export async function deleteModel(id: string, softDelete = true): Promise<any> {
    const res = await axios.delete(`${API_PREFIX}/${id}`, { params: { soft_delete: softDelete } });
    return res.data;
}
