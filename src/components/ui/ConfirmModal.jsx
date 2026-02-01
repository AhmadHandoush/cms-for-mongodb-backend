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
                <div className={`p-3 rounded-full ${type === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                    <AlertTriangle className="h-8 w-8" />
                </div>
                <div>
                    <p className="text-muted-foreground">
                        {message}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-border">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                    className="px-4 py-2 cursor-pointer text-sm font-medium text-foreground bg-accent hover:bg-accent/80 rounded-lg transition-colors disabled:opacity-50"
                >
                    {cancelLabel}
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isLoading}
                    className={`px-6 py-2 cursor-pointer text-sm font-medium text-white rounded-lg transition-all shadow-lg hover:shadow-none disabled:opacity-50 ${type === 'danger'
                        ? 'bg-destructive hover:bg-destructive/90 shadow-destructive/20'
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
