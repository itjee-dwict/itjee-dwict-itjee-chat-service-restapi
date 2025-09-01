// 에이전트 관리 API 연동 서비스
// 모든 함수와 주석은 한국어로 작성합니다.
import axios from 'axios';
import { Agent } from '../types/agent';

const API_PREFIX = '/api/agents';

/**
 * 에이전트 관리 서비스 클래스 (CRUD + 내보내기)
 * ITJEE 가이드라인에 따라 한글 주석, 네이밍 적용
 */
export class AgentService {
  // 에이전트 목록 조회
  async getAgents(): Promise<Agent[]> {
    const res = await axios.get(API_PREFIX);
    return res.data;
  }

  // 에이전트 등록
  async createAgent(agent: Omit<Agent, 'id'>): Promise<{ id: string }> {
    const res = await axios.post(API_PREFIX, agent);
    return res.data;
  }

  // 에이전트 삭제
  async deleteAgent(id: string, softDelete = true): Promise<any> {
    const res = await axios.delete(`${API_PREFIX}/${id}`, { params: { soft_delete: softDelete } });
    return res.data;
  }

  // 에이전트 수정
  async updateAgent(id: string, agent: Omit<Agent, 'id'>): Promise<any> {
    const res = await axios.put(`${API_PREFIX}/${id}`, agent);
    return res.data;
  }

  // 에이전트 목록 엑셀/CSV 내보내기
  async exportAgents(format: 'csv' | 'xlsx' = 'csv'): Promise<Blob> {
    // 서버에서 파일 다운로드 API가 /api/agents/export로 구현되어 있다고 가정
    const res = await axios.get(`${API_PREFIX}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return res.data;
  }
}

// 싱글턴 인스턴스 export (권장)
const agentService = new AgentService();
export default agentService;
