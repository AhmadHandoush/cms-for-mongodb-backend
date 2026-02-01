import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useFormik } from 'formik';
import { ArrowLeft, Image, Loader2, X } from 'lucide-react';
import { getRoom, updateRoom } from '../../queries/rooms';
import { getCountries } from '../../queries/countries';
import Switch from '../../components/ui/Switch';
import { cn } from '../../utils/utils';

const IMAGE_BASE_URL = import.meta.env.VITE_API_IMAGE_URL;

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

const SingleRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [imagePreview, setImagePreview] = useState(null);

  const { data: room, isLoading: roomLoading, error: roomError } = useQuery({
    queryKey: ['room', id],
    queryFn: () => getRoom(id),
    enabled: !!id,
  });

  const { data: countriesResponse } = useQuery({
    queryKey: ['countries', { limit: 500 }],
    queryFn: () => getCountries({ limit: 500 }),
  });

  const countries = countriesResponse?.data || [];
  const countryOptions = useMemo(
    () => countries.map((c) => ({ value: c._id, label: c.name })),
    [countries]
  );

  const initialValues = useMemo(() => {
    if (!room) return { name: '', country: '', description: '', price: 0, capacity: 1, isActive: true, image: null };
    const countryId = room.country?._id || room.country;
    return {
      name: room.name ?? '',
      country: countryId ?? '',
      description: room.description ?? '',
      price: room.price ?? 0,
      capacity: room.capacity ?? 1,
      isActive: room.isActive ?? true,
      image: room.image ?? null,
    };
  }, [room]);

  const formik = useFormik({
    initialValues,
    validate: validateRoom,
    enableReinitialize: true,
    onSubmit: (values) => {
      const formData = new FormData();
      Object.keys(values).forEach((key) => {
        if (['createdAt', 'isDeleted', '_id', 'weeklySlots'].includes(key)) return;
        if (key === 'image') {
          if (values[key] instanceof File) formData.append(key, values[key]);
        } else {
          formData.append(key, values[key] ?? '');
        }
      });
      formData.append('_id', id);
      updateMutation.mutate(formData);
    },
  });

  useEffect(() => {
    if (!room?.image) {
      setImagePreview(null);
      return;
    }
    const img = room.image;
    const url = typeof img === 'string' && !img.startsWith('blob:') && !img.startsWith('http')
      ? `${IMAGE_BASE_URL}/${img}`
      : img;
    setImagePreview(url);
  }, [room?.image]);

  const updateMutation = useMutation({
    mutationFn: updateRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(['room', id]);
      queryClient.invalidateQueries(['rooms']);
    },
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      formik.setFieldValue('image', file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    formik.setFieldValue('image', null);
    setImagePreview(null);
  };

  const handleCancel = () => navigate('/rooms');

  const inputClass = (name) =>
    cn(
      'w-full rounded-lg border px-3 py-2 text-sm outline-none transition-all',
      'border-border bg-background text-foreground',
      'focus:border-primary focus:ring-1 focus:ring-primary',
      formik.touched[name] && formik.errors[name] && 'border-destructive'
    );

  if (roomLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (roomError || !room) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/rooms')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Rooms
        </button>
        <p className="text-destructive">Room not found or failed to load.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Rooms
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Room</h1>
        <p className="text-sm text-muted-foreground mt-1">{room.name}</p>
      </div>

      <form onSubmit={formik.handleSubmit} className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Room Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Standard Room"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass('name')}
            />
            {formik.touched.name && formik.errors.name && (
              <p className="text-xs text-destructive">{formik.errors.name}</p>
            )}
          </div>

          {/* Country */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Country <span className="text-destructive">*</span>
            </label>
            <select
              name="country"
              value={formik.values.country}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass('country')}
            >
              <option value="">Select Country</option>
              {countryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {formik.touched.country && formik.errors.country && (
              <p className="text-xs text-destructive">{formik.errors.country}</p>
            )}
          </div>

          {/* Description - full width */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-medium text-foreground">
              Description <span className="text-destructive">*</span>
            </label>
            <textarea
              name="description"
              placeholder="Room description..."
              rows={4}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass('description')}
            />
            {formik.touched.description && formik.errors.description && (
              <p className="text-xs text-destructive">{formik.errors.description}</p>
            )}
          </div>

          {/* Price */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Price <span className="text-destructive">*</span>
            </label>
            <input
              type="number"
              name="price"
              placeholder="0"
              min={0}
              value={formik.values.price}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass('price')}
            />
            {formik.touched.price && formik.errors.price && (
              <p className="text-xs text-destructive">{formik.errors.price}</p>
            )}
          </div>

          {/* Capacity */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Capacity <span className="text-destructive">*</span>
            </label>
            <input
              type="number"
              name="capacity"
              placeholder="1"
              min={1}
              value={formik.values.capacity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass('capacity')}
            />
            {formik.touched.capacity && formik.errors.capacity && (
              <p className="text-xs text-destructive">{formik.errors.capacity}</p>
            )}
          </div>

          {/* Active Status */}
          <div className="space-y-1.5 flex items-center gap-2 pt-2">
            <Switch
              checked={!!formik.values.isActive}
              onCheckedChange={(checked) => formik.setFieldValue('isActive', checked)}
            />
            <span className="text-sm text-muted-foreground">Active</span>
          </div>

          {/* Room Image - full width */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-medium text-foreground">Room Image</label>
            <div
              className={cn(
                'relative border-2 border-dashed rounded-lg p-4 transition-colors hover:border-primary/50 cursor-pointer',
                'border-border',
                formik.touched.image && formik.errors.image && 'border-destructive'
              )}
            >
              <input
                type="file"
                id="room-image"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-1 text-muted-foreground">
                <Image className="h-8 w-8" />
                <span className="text-sm">Click or drag to upload Room Image</span>
              </div>
            </div>
            {imagePreview && (
              <div className="relative group mt-2">
                <img
                  src={imagePreview}
                  alt="Room preview"
                  className="h-32 w-full max-w-xs rounded-md object-cover border border-border"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end items-center gap-3 pt-6 mt-6 border-t border-border">
          <button
            type="button"
            onClick={handleCancel}
            disabled={updateMutation.isLoading}
            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateMutation.isLoading}
            className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {updateMutation.isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SingleRoom;
