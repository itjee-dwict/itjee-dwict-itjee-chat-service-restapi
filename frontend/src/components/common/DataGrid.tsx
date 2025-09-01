import React from 'react';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';

/**
 * 공통 데이터 그리드 컴포넌트
 * - TanStack Table 기반, 컬럼/데이터/로딩/에러/액션 등 props로 전달
 * - ITJEE 가이드라인: 한글 주석, 설명, 네이밍
 */
export interface DataGridProps<T> {
  data: T[];
  columns: any[];
  loading?: boolean;
  error?: string | null;
}

function DataGrid<T>({ data, columns, loading, error }: DataGridProps<T>) {
  // TanStack Table 인스턴스 생성
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-x-auto bg-white dark:bg-gray-800 mt-6">
      {error && <div className="text-red-600 text-center mb-4">{error}</div>}
      {loading ? (
        <div className="text-center text-gray-400 py-8">로딩 중...</div>
      ) : (
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className={`px-4 py-2 font-bold text-gray-500 dark:text-gray-400 uppercase ${header.column.columnDef.meta?.align === 'center' ? 'text-center' : 'text-left'}`}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-8 text-gray-400">데이터가 없습니다.</td></tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  {row.getVisibleCells().map(cell => (
                    <td
                      key={cell.id}
                      className={`px-4 py-2 ${cell.column.columnDef.meta?.align === 'center' ? 'text-center' : 'text-left'}`}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DataGrid;
