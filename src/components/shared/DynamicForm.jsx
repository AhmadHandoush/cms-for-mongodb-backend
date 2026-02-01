import React, { useState } from 'react';
import { useFormik } from 'formik';
import { Image, Loader2, X } from 'lucide-react';
import { cn } from '../../utils/utils';

/**
 * Field Types:
 * - text
 * - number
 * - date
 * - year
 * - select (options: [])
 * - switch
 * - file
 * - image
 * - images (multiple)
 *
 * Props: validate (function), fields, onSubmit, defaultValues, isLoading, showSubmit, children
 */

const DynamicForm = ({ validate, fields, onSubmit, defaultValues = {}, isLoading = false, showSubmit = true, imageBaseUrl = import.meta.env.VITE_API_IMAGE_URL, onCancel, children }) => {
    const formik = useFormik({
        initialValues: defaultValues,
        validate,
        onSubmit,
        enableReinitialize: true,
    });

    const { setFieldValue, values } = formik;
    const [previews, setPreviews] = useState({});

    // Initialize previews from defaultValues
    React.useEffect(() => {
        const initialPreviews = {};
        fields.forEach(field => {
            if ((field.type === 'image' || field.type === 'images') && defaultValues[field.name]) {
                const value = defaultValues[field.name];
                if (field.type === 'images' && Array.isArray(value)) {
                    initialPreviews[field.name] = value.map(img =>
                        typeof img === 'string' && !img.startsWith('blob:') && !img.startsWith('http')
                            ? `${imageBaseUrl}/${img}`
                            : img
                    );
                } else if (field.type === 'image' && typeof value === 'string') {
                    initialPreviews[field.name] = !value.startsWith('blob:') && !value.startsWith('http')
                        ? `${imageBaseUrl}/${value}`
                        : value;
                }
            }
        });
        setPreviews(initialPreviews);
    }, [defaultValues, fields, imageBaseUrl]);

    const handleFileChange = (e, name, multiple = false) => {
        const files = e.target.files;
        if (!files) return;

        if (multiple) {
            const fileList = Array.from(files);
            const newPreviews = fileList.map(file => URL.createObjectURL(file));
            setPreviews(prev => ({ ...prev, [name]: [...(prev[name] || []), ...newPreviews] }));
            setFieldValue(name, fileList);
        } else {
            const file = files[0];
            const preview = URL.createObjectURL(file);
            setPreviews(prev => ({ ...prev, [name]: preview }));
            setFieldValue(name, file);
        }
    };

    const removePreview = (name, index = null) => {
        if (index !== null) {
            setPreviews(prev => ({
                ...prev,
                [name]: prev[name].filter((_, i) => i !== index)
            }));
            const currentFiles = values[name];
            setFieldValue(name, Array.from(currentFiles || []).filter((_, i) => i !== index));
        } else {
            setPreviews(prev => ({ ...prev, [name]: null }));
            setFieldValue(name, null);
        }
    };

    return (
        <form onSubmit={formik.handleSubmit} className="space-y-4 ">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map((field) => {
                    const error = formik.touched[field.name] && formik.errors[field.name];

                    return (
                        <div key={field.name} className={cn("space-y-1.5", field.fullWidth && "md:col-span-2")}>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {field.label} {field.required && <span className="text-red-500">*</span>}
                            </label>

                            {field.type === 'select' ? (
                                <select
                                    name={field.name}
                                    value={formik.values[field.name] ?? ''}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    className={cn(
                                        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition-all",
                                        "focus:border-primary focus:ring-1 focus:ring-primary",
                                        "dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100",
                                        error && "border-red-500"
                                    )}
                                >
                                    <option value="">Select {field.label}</option>
                                    {field.options?.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            ) : field.type === 'switch' ? (
                                <div className="flex items-center space-x-2 py-2">
                                    <input
                                        type="checkbox"
                                        name={field.name}
                                        checked={!!formik.values[field.name]}
                                        onChange={(e) => formik.setFieldValue(field.name, e.target.checked)}
                                        onBlur={formik.handleBlur}
                                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-700"
                                    />
                                    <span className="text-sm text-gray-600 dark:text-gray-400">{field.placeholder}</span>
                                </div>
                            ) : field.type === 'image' || field.type === 'images' ? (
                                <div className="space-y-2">
                                    <div
                                        className={cn(
                                            "relative border-2 border-dashed border-gray-300 rounded-lg p-4 transition-colors hover:border-primary/50",
                                            "dark:border-gray-700 dark:hover:border-primary/50",
                                            error && "border-red-500"
                                        )}
                                    >
                                        <input
                                            type="file"
                                            id={`file-${field.name}`}
                                            multiple={field.type === 'images'}
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(e, field.name, field.type === 'images')}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center justify-center space-y-1 text-gray-500 dark:text-gray-400">
                                            <Image className="h-8 w-8" />
                                            <span className="text-sm">Click or drag to upload {field.label}</span>
                                        </div>
                                    </div>

                                    {previews[field.name] && (
                                        <div className="flex flex-wrap gap-2">
                                            {field.type === 'images' ? (
                                                previews[field.name].map((src, i) => (
                                                    <div key={i} className="relative group h-20 w-20 rounded-md overflow-hidden border dark:border-gray-700">
                                                        <img src={src} alt="Preview" className="h-full w-full object-cover" />
                                                        <button
                                                            type="button"
                                                            onClick={() => removePreview(field.name, i)}
                                                            className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="relative group h-32 w-full rounded-md overflow-hidden border dark:border-gray-700">
                                                    <img src={previews[field.name]} alt="Preview" className="h-full w-full object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removePreview(field.name)}
                                                        className="absolute cursor-pointer top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X className="h-4 w-4 cursor-pointer" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <input
                                    type={field.type === 'year' ? 'number' : field.type}
                                    name={field.name}
                                    placeholder={field.placeholder}
                                    value={formik.values[field.name] ?? ''}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    className={cn(
                                        "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition-all",
                                        "focus:border-primary focus:ring-1 focus:ring-primary",
                                        "dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 dark:placeholder-gray-500",
                                        error && "border-red-500"
                                    )}
                                />
                            )}

                            {error && <p className="text-xs text-red-500 mt-1">{formik.errors[field.name]}</p>}
                        </div>
                    );
                })}
            </div>

            {children}

            {showSubmit && (
                <div className="sticky bottom-0 z-10 flex justify-end items-center gap-3 pt-4 mt-6 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 pb-2">
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-primary cursor-pointer text-white px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Submit'
                        )}
                    </button>
                </div>
            )}
        </form>
    );
};

export default DynamicForm;
