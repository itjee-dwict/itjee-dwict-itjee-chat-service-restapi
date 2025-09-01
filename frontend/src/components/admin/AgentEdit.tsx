import React from 'react';
import { Agent } from '@/types/agent';

/**
 * 에이전트 생성/수정 모달 폼 컴포넌트
 * - ITJEE 가이드라인: 한글 주석, 설명, 네이밍
 */
interface AgentEditProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (form: any) => void;
  onDelete?: () => void;
  form: any;
  setForm: (form: any) => void;
  editMode?: boolean;
}

const AgentEdit: React.FC<AgentEditProps> = ({ open, onClose, onSubmit, onDelete, form, setForm, editMode }) => {
  if (!open) return null;

  // 입력 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setForm({ ...form, [name]: (e.target as HTMLInputElement).checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">{editMode ? '에이전트 수정' : '에이전트 추가'}</h2>
        <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">이름</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              placeholder="에이전트 이름 입력"
              title="에이전트 이름"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">Provider</label>
            <input
              name="provider"
              value={form.provider}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              placeholder="예: openai, custom 등"
              title="Provider"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-300">설명</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
              placeholder="에이전트 설명 입력"
              title="에이전트 설명"
            />
          </div>
          <div className="mb-6 flex items-center gap-2">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              id="is_active"
              className="mr-2"
              title="활성화 여부"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700 dark:text-gray-300">활성화</label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600"
              onClick={onClose}
            >
              취소
            </button>
            {editMode && onDelete && (
              <button
                type="button"
                className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700"
                onClick={onDelete}
              >
                삭제
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgentEdit;
