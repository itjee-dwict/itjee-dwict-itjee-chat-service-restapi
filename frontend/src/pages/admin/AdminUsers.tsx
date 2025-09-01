// 사용자 관리 데이터 그리드 페이지
// ITJEE/DB 가이드라인에 따라 모든 주석, 텍스트, 로깅은 한국어로 작성
import React, { useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

import DataGrid from '@/components/common/DataGrid';
import UserEdit from '@/components/admin/UserEdit';
import { useToast } from '@/contexts/ToastContext';
import { User } from '@/types/user';
import * as userService from '@/services/userService';

/**
 * 사용자 관리 페이지 (공통 DataGrid 적용)
 * - 사용자 목록 조회, 추가, 수정, 삭제 기능 제공
 * - ITJEE 가이드라인: 한글 주석, 설명, 네이밍
 */
const AdminUsers: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [form, setForm] = useState<any>({ username: '', full_name: '', email: '', role: 'user', status: 'active' });
  const { showToast } = useToast();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션 (isLoading 체크 추가)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  // 인증 체크 중에는 아무것도 렌더링하지 않음
  if (isLoading) return null;

  // 사용자 목록 불러오기 (실제 DB 연동)
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getUsers();
      setUsers(res);
    } catch (err) {
      showToast('사용자 목록을 불러오지 못했습니다.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 조회 버튼 클릭 시만 목록 조회 (최초 마운트 시 자동 조회 제거)
  // useEffect(() => { fetchUsers(); }, []);

  // 폼 모달 핸들러 (실제 DB 연동)
  const handleFormSubmit = async (formData: any) => {
    try {
      if (editUser) {
        await userService.updateUser(editUser.id, formData);
        showToast('사용자가 수정되었습니다.', 'success');
      } else {
        await userService.createUser(formData);
        showToast('사용자가 추가되었습니다.', 'success');
      }
      setShowForm(false);
      setEditUser(null);
      setForm({ username: '', full_name: '', email: '', role: 'user', status: 'active' });
      fetchUsers();
    } catch (err) {
      showToast('사용자 저장에 실패했습니다.', 'error');
    }
  };

  // 사용자 삭제 (실제 DB 연동)
  const handleDelete = async (id: string) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      await userService.deleteUser(id);
      showToast('사용자가 삭제되었습니다.', 'success');
      fetchUsers();
    } catch (err) {
      showToast('사용자 삭제에 실패했습니다.', 'error');
    }
  };

  // 수정 폼 열기
  const handleEdit = (user: User) => {
    setEditUser(user);
    setForm({
      username: user.username,
      full_name: user.full_name || '',
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setShowForm(true);
  };

  // 추가 폼 열기
  const handleAdd = () => {
    setEditUser(null);
    setForm({ username: '', full_name: '', email: '', role: 'user', status: 'active' });
    setShowForm(true);
  };

  // DataGrid 컬럼 정의 (순서, 이름 클릭 시 모달, 이메일, 권한, 상태, 활성화, 최종 수정일시, 가운데 정렬, 액션 컬럼 제거)
  const columns = [
    {
      header: '순서',
      id: 'order',
      cell: (info: any) => (
        <span className="text-center w-full block">{info.row.index + 1}</span>
      ),
      meta: { align: 'center' },
    },
    {
      header: '아이디',
      accessorKey: 'username',
      // 아이디 클릭 시 수정 모달 오픈
      cell: (info: any) => (
        <button
          className="font-semibold text-blue-700 dark:text-blue-200 hover:underline focus:outline-none"
          onClick={() => handleEdit(info.row.original)}
          title="사용자 상세/수정"
        >
          {info.getValue() as string}
        </button>
      ),
    },
    {
      header: '이름',
      accessorKey: 'full_name',
      cell: (info: any) => <span className="text-gray-700 dark:text-gray-300">{info.getValue() as string}</span>,
    },
    {
      header: '이메일',
      accessorKey: 'email',
      cell: (info: any) => <span className="text-center w-full block">{info.getValue() as string}</span>,
      meta: { align: 'center' },
    },
    {
      header: '권한',
      accessorKey: 'role',
      cell: (info: any) => <span className="text-center w-full block">{info.getValue() as string}</span>,
      meta: { align: 'center' },
    },
    {
      header: '상태',
      accessorKey: 'status',
      cell: (info: any) => <span className="text-center w-full block">{info.getValue() as string}</span>,
      meta: { align: 'center' },
    },
    {
      header: '활성화',
      accessorKey: 'is_verified',
      cell: (info: any) => (
        <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold text-center w-full ${info.getValue() ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>{info.getValue() ? '활성' : '비활성'}</span>
      ),
      meta: { align: 'center' },
    },
    {
      header: '최종 수정일시',
      accessorKey: 'updated_at',
      // updated_at이 없으면 created_at 사용, YYYY-MM-DD HH:mm:ss 포맷, 가운데 정렬
      cell: (info: any) => {
        const row = info.row.original;
        const dateStr = row.updated_at || row.created_at;
        // 날짜 포맷 함수
        const formatDate = (date: string) => {
          if (!date) return '-';
          const d = new Date(date);
          if (isNaN(d.getTime())) return '-';
          const pad = (n: number) => n.toString().padStart(2, '0');
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        };
        return <span className="text-gray-500 dark:text-gray-400 text-sm text-center w-full block">{formatDate(dateStr)}</span>;
      },
      meta: { align: 'center' },
    },
  ];

  return (
    <div className="flex flex-col items-center p-8 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-5xl flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">사용자 관리</h1>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold shadow" onClick={fetchUsers}><PlusIcon className="w-5 h-5" /> 조회</button>
        </div>
        <DataGrid data={users} columns={columns} loading={loading} />
        <UserEdit open={showForm} onClose={() => { setShowForm(false); setEditUser(null); }} onSubmit={handleFormSubmit} form={form} setForm={setForm} editMode={!!editUser} />
      </div>
    </div>
  );
};

export default AdminUsers;
