import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, User, Mail, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdmins, createAdmin, updateAdmin, deleteAdmin } from '../queries/admins';
import { getAdminTypes } from '../queries/adminTypes';
import DynamicTable from '../components/shared/DynamicTable';
import Modal from '../components/ui/Modal';
import DynamicForm from '../components/shared/DynamicForm';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useDebounce } from '../hooks/useDebounce';

const validateAdmin = (values, isEditing) => {
  const errors = {};
  if (!values.firstName?.trim()) errors.firstName = 'First name is required';
  else if (values.firstName.trim().length < 2) errors.firstName = 'First name is required';
  if (!values.lastName?.trim()) errors.lastName = 'Last name is required';
  else if (values.lastName.trim().length < 2) errors.lastName = 'Last name is required';
  if (!values.email?.trim()) errors.email = 'Email is required';
  else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)) errors.email = 'Invalid email address';
  if (!isEditing && (!values.password || values.password.length < 6)) errors.password = 'Password must be at least 6 characters';
  if (!values.type) errors.type = 'Admin type is required';
  return errors;
};

const Admins = () => {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Table states
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['admins', pagination, sorting, debouncedSearchTerm],
    queryFn: () => getAdmins({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      term: debouncedSearchTerm,
      sortBy: sorting[0]?.id || 'createdAt',
      sortDirection: sorting[0]?.desc ? 'desc' : 'asc'
    }),
  });

  const admins = data?.data || [];
  const pageCount = Math.ceil((data?.totalCount || 0) / pagination.pageSize);

  const { data: adminTypes } = useQuery({
    queryKey: ['adminTypes'],
    queryFn: () => getAdminTypes({ limit: 100 }), // Fetch all logic might be needed if many types
  });

  const typeOptions = adminTypes?.data?.map(t => ({ value: t._id, label: t.name })) || adminTypes?.map?.(t => ({ value: t._id, label: t.name })) || [];

  const ADMIN_FIELDS = [
    { name: 'firstName', label: 'First Name', type: 'text', required: true, placeholder: 'John' },
    { name: 'lastName', label: 'Last Name', type: 'text', required: true, placeholder: 'Doe' },
    { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'john@example.com' },
    { name: 'password', label: 'Password', type: 'password', required: !editingAdmin, placeholder: editingAdmin ? 'Leave blank to keep current' : '????????' },
    { name: 'type', label: 'Admin Role', type: 'select', required: true, options: typeOptions },
    { name: 'isActive', label: 'Active Status', type: 'switch', placeholder: 'Account is active' },
    { name: 'image', label: 'Profile Picture', type: 'image', fullWidth: true },
  ];

  // Mutations
  const createMutation = useMutation({
    mutationFn: createAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries(['admins']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries(['admins']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries(['admins']);
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    },
  });

  const columns = useMemo(() => [
    {
      header: 'Admin',
      accessorKey: 'firstName',
      cell: (info) => {
        const admin = info.row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border">
              {admin.image ? (
                <img src={`${import.meta.env.VITE_API_IMAGE_URL}/${admin.image}`} alt="" className="h-full w-full object-cover" />
              ) : (
                <User className="h-5 w-5 text-gray-400" />
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{admin.firstName} {admin.lastName}</p>
              <div className="flex items-center text-xs text-gray-500">
                <Mail className="h-3 w-3 mr-1" />
                {admin.email}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Type',
      accessorKey: 'type.name',
      cell: (info) => (
        <div className="flex items-center text-gray-700">
          <Shield className="h-3.5 w-3.5 mr-1.5 text-primary" />
          <span className="font-medium">{info.getValue() || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      enableSorting: false,
      cell: (info) => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${info.getValue() ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {info.getValue() ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      id: 'actions',
      enableSorting: false,
      cell: (info) => (
        <div className="flex items-center space-x-2">
          {hasPermission('admins', 'access_edit') && (
            <button
              onClick={() => {
                setEditingAdmin(info.row.original);
                setIsModalOpen(true);
              }}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {hasPermission('admins', 'access_delete') && (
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

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'image' && data[key]) {
        formData.append(key, data[key]);
      } else if (data[key] !== undefined && data[key] !== '') {
        formData.append(key, data[key]);
      }
    });

    if (editingAdmin) {
      formData.append('_id', editingAdmin._id);
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Management</h1>
          <p className="text-sm text-gray-500">Control who has access to the CMS</p>
        </div>
        {hasPermission('admins', 'access_write') && (
          <button
            onClick={() => {
              setEditingAdmin(null);
              setIsModalOpen(true);
            }}
            className="flex items-center cursor-pointer space-x-2 bg-primary text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            <Plus className="h-5 w-5" />
            <span>Create Admin</span>
          </button>
        )}
      </div>

      <DynamicTable
        columns={columns}
        data={admins}
        isLoading={isLoading}
        searchPlaceholder="Search admins..."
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAdmin ? 'Edit Admin' : 'Register New Admin'}
      >
        <DynamicForm
          validate={(values) => validateAdmin(values, !!editingAdmin)}
          fields={ADMIN_FIELDS}
          defaultValues={editingAdmin ? { ...editingAdmin, type: editingAdmin.type?._id } : { isActive: true }}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
          imageBaseUrl={import.meta.env.VITE_API_IMAGE_URL}
          onSubmit={handleFormSubmit}
        />
      </Modal>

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
        title={Array.isArray(itemToDelete) ? "Delete Selected Admins" : "Delete Admin"}
        message={
          Array.isArray(itemToDelete)
            ? `Are you sure you want to delete ${itemToDelete.length} selected admins? This action cannot be undone.`
            : `Are you sure you want to delete admin "${itemToDelete?.firstName} ${itemToDelete?.lastName}"? This action cannot be undone.`
        }
        confirmLabel={Array.isArray(itemToDelete) ? `Delete ${itemToDelete.length} Admins` : "Delete Admin"}
        isLoading={deleteMutation.isLoading}
      />
    </div >
  );
};

export default Admins;
