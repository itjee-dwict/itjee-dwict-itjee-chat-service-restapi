import React, { useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { adminService } from '@/services/adminService';
import DataGrid from '@/components/common/DataGrid';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * DB 테이블 관리 페이지 (공통 DataGrid + adminService 연동)
 * - /api/admin/chat-tables 엔드포인트와 연동하여 테이블 목록 조회
 * - ITJEE 가이드라인: 한글 주석, 설명, 네이밍
 */
const AdminTables: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 인증되지 않은 사용자는 로그인 페이지로 리디렉션 (isLoading 체크 추가)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  // 인증 체크 중에는 아무것도 렌더링하지 않음
  if (isLoading) return null;

  // 테이블 목록 상태
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 날짜 포맷 함수 (YYYY-MM-DD HH:MM:SS)
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr || dateStr === '-') return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  // 테이블 목록 불러오기 (백엔드 연동)
  const fetchTables = async () => {
    setLoading(true);
    try {
      const res = await adminService.getChatTables();
      setTables(res.tables);
    } catch (err) {
      setTables([]);
    } finally {
      setLoading(false);
    }
  };

  // 조회 버튼 클릭 시만 목록 조회 (최초 마운트 시 자동 조회 제거)
  // useEffect(() => { fetchTables(); }, []);

  // DataGrid 컬럼 정의 (order, table_name, desc, rows, columns, updated)
  const columns = [
    { header: '순서', accessorKey: 'order', cell: (info: any) => info.row.index + 1, meta: { align: 'center' } },
    { header: '테이블명', accessorKey: 'table_name' },
    { header: '설명', accessorKey: 'desc' },
    { header: '행 수', accessorKey: 'rows', meta: { align: 'center' } },
    { header: '컬럼 수', accessorKey: 'columns', meta: { align: 'center' } },
    { header: '최종수정일', accessorKey: 'updated', cell: (info: any) => formatDate(info.getValue()), meta: { align: 'center' } },
  ];

  return (
    <div className="flex flex-col items-center p-8 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-5xl flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">DB 테이블 관리</h1>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold shadow" onClick={fetchTables}><PlusIcon className="w-5 h-5" /> 조회</button>
        </div>
        <DataGrid data={tables} columns={columns} loading={loading} />
      </div>
    </div>
  );
};

export default AdminTables;
