// 사용자 등록/수정 모달 컴포넌트
// ITJEE 가이드라인: 한글 주석, 설명, 네이밍
import React from 'react';
import { AdminUserInfo } from '@/types/admin';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (form: Partial<AdminUserInfo>) => void;
  onDelete?: () => void;
  form: Partial<AdminUserInfo>;
  setForm: (form: Partial<AdminUserInfo>) => void;
  editMode: boolean;
}

const UserEdit: React.FC<Props> = ({ open, onClose, onSubmit, onDelete, form, setForm, editMode }) => {
  if (!open) return null;

  // 입력값 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // 폼 제출
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md animate-fade-in">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">{editMode ? '사용자 수정' : '사용자 등록'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">아이디</label>
            <input name="username" value={form.username || ''} onChange={handleChange} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" required disabled={editMode} />
          </div>
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">이름</label>
            <input name="full_name" value={form.full_name || ''} onChange={handleChange} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
          </div>
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">이메일</label>
            <input name="email" type="email" value={form.email || ''} onChange={handleChange} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" required />
          </div>
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">권한</label>
            <select name="role" value={form.role || 'user'} onChange={handleChange} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100">
              <option value="user">일반</option>
              <option value="admin">관리자</option>
              <option value="super_admin">최고관리자</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">상태</label>
            <select name="status" value={form.status || 'active'} onChange={handleChange} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100">
              <option value="active">활성</option>
              <option value="inactive">비활성</option>
              <option value="suspended">정지</option>
              <option value="deleted">삭제</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            {editMode && onDelete && (
              <button type="button" onClick={onDelete} className="px-4 py-2 rounded bg-red-500 text-white font-semibold hover:bg-red-600">삭제</button>
            )}
            <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-700">취소</button>
            <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700">{editMode ? '수정' : '등록'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEdit;
