import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, User, Activity, Database } from 'lucide-react';
import { getLogs } from '../queries/logs';
import { useAuth } from '../context/AuthContext';
import DynamicTable from '../components/shared/DynamicTable';
import { useDebounce } from '../hooks/useDebounce';
import { format } from 'date-fns';

export default function Logs() {
  const { hasPermission } = useAuth();

  // Table states
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data, isLoading } = useQuery({
    queryKey: ['logs', pagination, sorting, debouncedSearchTerm],
    queryFn: () => getLogs({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      term: debouncedSearchTerm,
      sortBy: sorting[0]?.id || 'createdAt',
      sortDirection: sorting[0]?.desc ? 'desc' : 'asc'
    }),
  });

  const logs = data?.data || [];
  const pageCount = data?.totalPages || 0;

  const columns = [
    {
      header: 'User',
      accessorKey: 'user',
      cell: (info) => (
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
          <span className="font-medium text-gray-900">{info.getValue()}</span>
        </div>
      ),
    },
    {
      header: 'Action',
      accessorKey: 'action',
      cell: (info) => {
        const action = info.getValue()?.toLowerCase();
        let color = 'bg-gray-100 text-gray-800';
        if (action === 'delete') color = 'bg-red-100 text-red-800';
        if (action === 'post' || action === 'create') color = 'bg-green-100 text-green-800';
        if (action === 'put' || action === 'update' || action === 'patch') color = 'bg-blue-100 text-blue-800';

        return (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
            {info.getValue()}
          </span>
        );
      },
    },
    {
      header: 'Description',
      accessorKey: 'description',
      cell: (info) => (
        <p className="max-w-xs truncate text-gray-600 font-medium">{info.getValue()}</p>
      ),
    },
    {
      header: 'Table',
      accessorKey: 'table',
      cell: (info) => (
        <div className="flex items-center space-x-1 text-gray-500">
          <Database className="h-3.5 w-3.5" />
          <span className="text-sm">{info.getValue()}</span>
        </div>
      ),
    },
    {
      header: 'Date',
      accessorKey: 'createdAt',
      cell: (info) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-900">
            {format(new Date(info.getValue()), 'MMM dd, yyyy')}
          </span>
          <span className="text-xs text-gray-500 flex items-center mt-0.5">
            <Clock className="h-3 w-3 mr-1" />
            {format(new Date(info.getValue()), 'HH:mm:ss')}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Logs</h1>
          <p className="text-sm text-gray-500">Track all administrative actions across the platform</p>
        </div>
      </div>

      {hasPermission('userLogs', 'access_read') ? (
        <DynamicTable
          columns={columns}
          data={logs}
          isLoading={isLoading}
          searchPlaceholder="Search logs..."
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          manualPagination={true}
          pageCount={pageCount}
          pageIndex={pagination.pageIndex}
          pageSize={pagination.pageSize}
          onPaginationChange={setPagination}
          manualSorting={true}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      ) : (
        <div className="bg-white rounded-2xl border p-12 text-center">
          <div className="h-16 w-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Access Denied</h3>
          <p className="text-gray-500">You do not have permission to view the system logs.</p>
        </div>
      )}
    </div>
  );
}