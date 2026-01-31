import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Shield, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdminTypes, getFunctions, getPrivileges, createAdminType, updateAdminType, deleteAdminType } from '../queries/adminTypes';
import { cn } from '../utils/utils';
import DynamicTable from '../components/shared/DynamicTable';
import Modal from '../components/ui/Modal';
import DynamicForm from '../components/shared/DynamicForm';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useDebounce } from '../hooks/useDebounce';

const validateAdminType = (values) => {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Name is required';
  else if (values.name.trim().length < 2) errors.name = 'Name is required';
  return errors;
};

const ADMIN_TYPE_FIELDS = [
  { name: 'name', label: 'Type Name', type: 'text', required: true, placeholder: 'e.g. Moderator' },
];

const AdminTypes = () => {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [modalPrivileges, setModalPrivileges] = useState([]);

  // Table states
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['adminTypes', pagination, sorting, debouncedSearchTerm],
    queryFn: () => getAdminTypes({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      term: debouncedSearchTerm,
      sortBy: sorting[0]?.id || 'createdAt',
      sortDirection: sorting[0]?.desc ? 'desc' : 'asc'
    }),
  });

  const adminTypes = data?.data || [];
  const pageCount = Math.ceil((data?.totalCount || 0) / pagination.pageSize);

  const { data: functions } = useQuery({
    queryKey: ['functions'],
    queryFn: getFunctions,
  });

  const { data: privileges } = useQuery({
    queryKey: ['privileges', editingType?._id],
    queryFn: () => getPrivileges(editingType._id),
    enabled: !!editingType && isModalOpen,
  });

  // Sync modal privileges when editingType or functions change
  useEffect(() => {
    if (isModalOpen) {
      if (editingType) {
        const existingPrivs = editingType.privileges || {};
        const initialPrivs = (functions?.results || []).map(func => {
          const found = Array.isArray(existingPrivs)
            ? existingPrivs.find(p => (p.function?._id || p.function) === func._id)
            : existingPrivs[func._id];

          return {
            function: func._id,
            name: func.name,
            key: func.key,
            read: found ? !!found.read : false,
            write: found ? !!found.write : false,
            update: found ? !!found.update : false,
            delete: found ? !!found.delete : false,
          };
        });
        setModalPrivileges(initialPrivs);
      } else {
        const initialPrivs = (functions?.results || []).map(func => ({
          function: func._id,
          name: func.name,
          key: func.key,
          read: false,
          write: false,
          update: false,
          delete: false,
        }));
        setModalPrivileges(initialPrivs);
      }
    }
  }, [isModalOpen, editingType, functions]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: createAdminType,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminTypes']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateAdminType,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminTypes']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminType,
    onSuccess: () => {
      queryClient.invalidateQueries(['adminTypes']);
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    },
  });

  const columns = useMemo(() => [
    {
      header: 'Name',
      accessorKey: 'name',
      cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
    },
    {
      header: 'Actions',
      id: 'actions',
      enableSorting: false,
      cell: (info) => (
        <div className="flex items-center space-x-3">
          {hasPermission('adminTypes', 'access_edit') && (
            <button
              onClick={() => {
                setEditingType(info.row.original);
                setIsModalOpen(true);
              }}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {hasPermission('adminTypes', 'access_delete') && (
            <button
              onClick={() => {
                setItemToDelete(info.row.original);
                setIsDeleteModalOpen(true);
              }}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ], [hasPermission]);

  const handleModalPrivilegeChange = (funcId, action) => {
    setModalPrivileges(prev => prev.map(p =>
      p.function === funcId ? { ...p, [action]: !p[action] } : p
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Types</h1>
          <p className="text-sm text-gray-500">Manage admin roles and their specific permissions</p>
        </div>
        {hasPermission('adminTypes', 'access_write') && (
          <button
            onClick={() => {
              setEditingType(null);
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-2 bg-primary text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            <Plus className="h-5 w-5" />
            <span>Add New Type</span>
          </button>
        )}
      </div>

      <DynamicTable
        columns={columns}
        data={adminTypes}
        isLoading={isLoading}
        searchPlaceholder="Filter types..."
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
        enableSelection={true}
        bulkActions={(selectedData) => (
          <button
            onClick={() => {
              setItemToDelete(selectedData);
              setIsDeleteModalOpen(true);
            }}
            className="flex items-center space-x-1 text-sm font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Selected</span>
          </button>
        )}
      />

      {/* CRUD Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingType ? 'Edit Admin Type' : 'Create Admin Type'}
        className="max-w-4xl"
      >
        <DynamicForm
          validate={validateAdminType}
          fields={ADMIN_TYPE_FIELDS}
          defaultValues={editingType || {}}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
          onSubmit={(data) => {
            const privileges = {};
            modalPrivileges.forEach(({ function: funcId, name, key, ...actions }) => {
              privileges[funcId] = actions;
            });

            const payload = {
              name: data.name,
              privileges
            };

            if (editingType) {
              updateMutation.mutate({ ...payload, _id: editingType._id });
            } else {
              createMutation.mutate(payload);
            }
          }}
        >
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Permissions</h3>
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-700 font-semibold border-b">
                  <tr>
                    <th className="px-6 py-4">Module / Function</th>
                    <th className="px-4 py-4 text-center">Read</th>
                    <th className="px-4 py-4 text-center">Write</th>
                    <th className="px-4 py-4 text-center">Update</th>
                    <th className="px-4 py-4 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {modalPrivileges.map((priv) => (
                    <tr key={priv.function} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{priv.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{priv.key}</p>
                      </td>
                      {['read', 'write', 'update', 'delete'].map((action) => (
                        <td key={action} className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleModalPrivilegeChange(priv.function, action)}
                            className={cn(
                              'h-8 w-8 rounded-lg flex items-center justify-center mx-auto transition-all',
                              priv[action]
                                ? 'bg-green-100 text-green-600 border border-green-200'
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                            )}
                          >
                            {priv[action] ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </DynamicForm>
      </Modal>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={() => {
          if (Array.isArray(itemToDelete)) {
            deleteMutation.mutate(itemToDelete.map(item => item._id));
          } else if (itemToDelete) {
            deleteMutation.mutate([itemToDelete._id]);
          }
        }}
        title={Array.isArray(itemToDelete) ? "Delete Selected Admin Types" : "Delete Admin Type"}
        message={
          Array.isArray(itemToDelete)
            ? `Are you sure you want to delete ${itemToDelete.length} selected admin types? This will permanently remove these roles and their permissions.`
            : `Are you sure you want to delete "${itemToDelete?.name}"? This will permanently remove this role and its permissions.`
        }
        confirmLabel={Array.isArray(itemToDelete) ? `Delete ${itemToDelete.length} Admin Types` : "Delete Type"}
        isLoading={deleteMutation.isLoading}
      />
    </div >
  );
};

export default AdminTypes;
