import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCountries, createCountry, updateCountry, deleteCountry } from '../queries/countries';
import Modal from '../components/ui/Modal';
import DynamicForm from '../components/shared/DynamicForm';
import ConfirmModal from '../components/ui/ConfirmModal';
import DynamicTable from '../components/shared/DynamicTable';
import Switch from '../components/ui/Switch';

import { useDebounce } from '../hooks/useDebounce';

const validateCountry = (values) => {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Name is required';
  else if (values.name.trim().length < 2) errors.name = 'Name is required';
  if (!values.description?.trim()) errors.description = 'Description is required';
  else if (values.description.trim().length < 10) errors.description = 'Description is too short';
  return errors;
};

const COUNTRY_FIELDS = [
  { name: 'name', label: 'Country Name', type: 'text', required: true, placeholder: 'e.g. United Kingdom' },
  { name: 'description', label: 'Description', type: 'text', required: true, fullWidth: true, placeholder: 'Brief overview of the country...' },
  { name: 'isActive', label: 'Active Status', type: 'switch', placeholder: 'Visible on front-end' },
  { name: 'image', label: 'Country Flag / Banner', type: 'image', fullWidth: true },
];

const Countries = () => {
  const { hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Table states
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState([{ id: 'createdAt', desc: true }]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data, isLoading } = useQuery({
    queryKey: ['countries', pagination, sorting, debouncedSearchTerm],
    queryFn: () => getCountries({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      term: debouncedSearchTerm,
      sortBy: sorting[0]?.id || 'createdAt',
      sortDirection: sorting[0]?.desc ? 'desc' : 'asc'
    }),
  });

  const countries = data?.data || [];
  const pageCount = Math.ceil((data?.totalCount || 0) / pagination.pageSize);

  const createMutation = useMutation({
    mutationFn: createCountry,
    onSuccess: () => {
      queryClient.invalidateQueries(['countries']);
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateCountry,
    onSuccess: () => {
      queryClient.invalidateQueries(['countries']);
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCountry,
    onSuccess: () => {
      queryClient.invalidateQueries(['countries']);
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    },
  });

  const columns = useMemo(() => [
    {
      header: 'Country',
      accessorKey: 'name',
      cell: (info) => {
        const country = info.row.original;
        return (
          <div className="flex items-center space-x-4">
            <div className="h-12 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border shadow-sm">
              {country.image ? (
                <img src={`${import.meta.env.VITE_API_IMAGE_URL}/${country.image}`} alt="" className="h-full w-full object-cover" />
              ) : (
                <Globe className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <span className="font-bold text-foreground">{country.name}</span>
          </div>
        );
      },
    },
    {
      header: 'Description',
      accessorKey: 'description',
      cell: (info) => (
        <p className="max-w-md truncate text-muted-foreground">{info.getValue()}</p>
      ),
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
              updateMutation.mutate({ _id: info.row.original._id, isActive: checked });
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
          {hasPermission('countries', 'access_edit') && (
            <button
              onClick={() => {
                setEditingCountry(info.row.original);
                setIsModalOpen(true);
              }}
              className="p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-lg transition-colors"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {hasPermission('countries', 'access_delete') && (
            <button
              onClick={() => {
                setItemToDelete(info.row.original);
                setIsDeleteModalOpen(true);
              }}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
      if (['createdAt', 'isDeleted', '_id'].includes(key)) return;
      if (key === 'image') {
        if (data[key] instanceof File) {
          formData.append(key, data[key]);
        }
      } else {
        formData.append(key, data[key] ?? '');
      }
    });

    if (editingCountry) {
      formData.append('_id', editingCountry._id);
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Countries</h1>
          <p className="text-sm text-muted-foreground">Manage global regions and their details</p>
        </div>
        {hasPermission('countries', 'access_write') && (
          <button
            onClick={() => {
              setEditingCountry(null);
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg  hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            <Plus className="h-5 w-5" />
            <span>Add Country</span>
          </button>
        )}
      </div>

      <DynamicTable
        columns={columns}
        data={countries}
        isLoading={isLoading}
        searchPlaceholder="Search countries..."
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
              setItemToDelete(selectedData); // Pass the array of selected items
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
        title={editingCountry ? 'Edit Country' : 'Add New Country'}
      >
        <DynamicForm
          validate={validateCountry}
          fields={COUNTRY_FIELDS}
          defaultValues={editingCountry || { isActive: true }}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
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
        title={Array.isArray(itemToDelete) ? "Delete Selected Countries" : "Delete Country"}
        message={
          Array.isArray(itemToDelete)
            ? `Are you sure you want to delete ${itemToDelete.length} selected countries? All related data will be removed.`
            : `Are you sure you want to delete "${itemToDelete?.name}"? All related data for this country will be removed.`
        }
        confirmLabel={Array.isArray(itemToDelete) ? `Delete ${itemToDelete.length} Countries` : "Delete Country"}
        isLoading={deleteMutation.isLoading}
      />
    </div >
  );
};

export default Countries;
