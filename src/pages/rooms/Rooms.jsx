import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Bed } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../../queries/rooms';
import { getCountries } from '../../queries/countries';
import Modal from '../../components/ui/Modal';
import DynamicForm from '../../components/shared/DynamicForm';
import ConfirmModal from '../../components/ui/ConfirmModal';
import DynamicTable from '../../components/shared/DynamicTable';
import Switch from '../../components/ui/Switch';
import { useDebounce } from '../../hooks/useDebounce';

const validateRoom = (values) => {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Name is required';
  else if (values.name.trim().length < 2) errors.name = 'Name is too short';
  if (!values.description?.trim()) errors.description = 'Description is required';
  else if (values.description.trim().length < 10) errors.description = 'Description is too short';
  if (values.price == null || values.price === '') errors.price = 'Price is required';
  else if (Number(values.price) < 0) errors.price = 'Price must be 0 or more';
  if (values.capacity == null || values.capacity === '') errors.capacity = 'Capacity is required';
  else if (Number(values.capacity) < 1) errors.capacity = 'Capacity must be at least 1';
  if (!values.country) errors.country = 'Country is required';
  return errors;
};

const Rooms = () => {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data: roomsResponse, isLoading } = useQuery({
    queryKey: ['rooms', pagination, sorting, debouncedSearchTerm],
    queryFn: () => getRooms({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      term: debouncedSearchTerm,
      sortBy: sorting[0]?.id || 'createdAt',
      sortDirection: sorting[0]?.desc ? 'desc' : 'asc'
    }),
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ['countries', { limit: 500 }],
    queryFn: () => getCountries({ limit: 500 }),
  });

  const rooms = roomsResponse?.data || [];
  const totalCount = roomsResponse?.totalCount || 0;
  const pageCount = Math.ceil(totalCount / pagination.pageSize);

  const countries = countriesResponse?.data || [];
  const countryOptions = useMemo(() =>
    countries.map(c => ({ value: c._id, label: c.name })),
    [countries]
  );

  const ROOM_FIELDS = useMemo(() => [
    { name: 'name', label: 'Room Name', type: 'text', required: true, placeholder: 'e.g. Standard Room' },
    { name: 'country', label: 'Country', type: 'select', required: true, options: countryOptions },
    { name: 'description', label: 'Description', type: 'text', required: true, fullWidth: true, placeholder: 'Room description...' },
    { name: 'price', label: 'Price', type: 'number', required: true, placeholder: '0' },
    { name: 'capacity', label: 'Capacity', type: 'number', required: true, placeholder: '1' },
    { name: 'isActive', label: 'Active Status', type: 'switch', placeholder: 'Visible on front-end' },
    { name: 'image', label: 'Room Image', type: 'image', fullWidth: true },
  ], [countryOptions]);

  const createMutation = useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(['rooms']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateRoom,
    onSuccess: () => queryClient.invalidateQueries(['rooms']),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(['rooms']);
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    },
  });

  const columns = useMemo(() => [
    {
      header: 'Room',
      accessorKey: 'name',
      cell: (info) => {
        const room = info.row.original;
        const baseUrl = import.meta.env.VITE_API_IMAGE_URL || '';
const imageUrl = room.image?.startsWith('http') ? room.image : (baseUrl ? `${baseUrl}/${room.image || ''}` : room.image);
        return (
          <div className="flex items-center space-x-4">
            <div className="h-12 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border shadow-sm">
              {room.image ? (
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Bed className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <span className="font-bold text-foreground">{room.name}</span>
          </div>
        );
      },
    },
    {
      header: 'Country',
      accessorKey: 'country.name',
      cell: (info) => (
        <p className="max-w-md truncate text-muted-foreground">{info.getValue()}</p>
      ),
    },
    {
      header: 'Price',
      accessorKey: 'price',
      cell: (info) => (
        <span className="font-medium text-foreground">{info.getValue() != null ? `$${info.getValue()}` : '—'}</span>
      ),
    },
    {
      header: 'Capacity',
      accessorKey: 'capacity',
      cell: (info) => <span className="text-foreground">{info.getValue() ?? '—'}</span>,
    },
    {
      header: 'Active',
      accessorKey: 'isActive',
      enableSorting: false,
      cell: (info) => (
        <div className="flex items-center">
          <Switch
            checked={info.getValue()}
            onCheckedChange={(checked) => {
              const formData = new FormData();
              formData.append('_id', info.row.original._id);
              formData.append('isActive', checked);
              updateMutation.mutate(formData);
            }}
          />
        </div>
      ),
    },
    {
      header: 'Actions',
      id: 'actions',
      enableSorting: false,
      cell: (info) => (
        <div className="flex items-center space-x-2">
          {hasPermission('rooms', 'access_edit') && (
            <button
              onClick={() => navigate(`/rooms/${info.row.original._id}`)}
              className="p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-lg transition-colors"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {hasPermission('rooms', 'access_delete') && (
            <button
              onClick={() => {
                setItemToDelete(info.row.original);
                setIsDeleteModalOpen(true);
              }}
              className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ], [hasPermission, navigate, updateMutation]);

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (['createdAt', 'isDeleted', '_id', 'weeklySlots'].includes(key)) return;
      if (key === 'image') {
        if (data[key] instanceof File) formData.append(key, data[key]);
      } else {
        formData.append(key, data[key] ?? '');
      }
    });
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Rooms</h1>
          <p className="text-sm text-muted-foreground">Manage rooms and their details</p>
        </div>
        {hasPermission('rooms', 'access_write') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg cursor-pointer  hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            <Plus className="h-5 w-5" />
            <span>Add Room</span>
          </button>
        )}
      </div>

      <DynamicTable
        columns={columns}
        data={rooms}
        isLoading={isLoading}
        searchPlaceholder="Search rooms..."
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
        title="Add New Room"
      >
        <DynamicForm
          validate={validateRoom}
          fields={ROOM_FIELDS}
          defaultValues={{ isActive: true, capacity: 1, price: 0 }}
          isLoading={createMutation.isLoading}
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
        title={Array.isArray(itemToDelete) ? 'Delete Selected Rooms' : 'Delete Room'}
        message={
          Array.isArray(itemToDelete)
            ? `Are you sure you want to delete ${itemToDelete.length} selected rooms?`
            : `Are you sure you want to delete "${itemToDelete?.name}"?`
        }
        confirmLabel={Array.isArray(itemToDelete) ? `Delete ${itemToDelete.length} Rooms` : 'Delete Room'}
        isLoading={deleteMutation.isLoading}
      />
    </div>
  );
};

export default Rooms;
