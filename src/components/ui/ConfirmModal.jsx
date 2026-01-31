import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = "Confirm Action",
    message = "Are you sure you want to proceed? This action cannot be undone.",
    confirmLabel = "Discard",
    cancelLabel = "Cancel",
    type = "danger", // 'danger' or 'info'
    isLoading = false
}) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            className="max-w-md"
        >
            <div className="flex flex-col items-center text-center space-y-4 py-4">
                <div className={`p-3 rounded-full ${type === 'danger' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                    <AlertTriangle className="h-8 w-8" />
                </div>
                <div>
                    <p className="text-gray-600">
                        {message}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                >
                    {cancelLabel}
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isLoading}
                    className={`px-6 py-2 text-sm font-medium text-white rounded-lg transition-all shadow-lg hover:shadow-none disabled:opacity-50 ${type === 'danger'
                            ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                            : 'bg-primary hover:bg-primary/90 shadow-primary/20'
                        }`}
                >
                    {isLoading ? (
                        <div className="flex items-center space-x-2">
                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Processing...</span>
                        </div>
                    ) : (
                        confirmLabel
                    )}
                </button>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
