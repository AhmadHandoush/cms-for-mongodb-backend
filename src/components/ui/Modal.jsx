import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../utils/utils';

const Modal = ({ isOpen, onClose, title, children, className }) => {
    return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in duration-200 dark:bg-background/80" />
                <Dialog.Content
                    className={cn(
                        "fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] rounded-xl bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200 dark:bg-gray-800 dark:border dark:border-gray-100",
                        className
                    )}
                >
                    <div className="flex items-center justify-between mb-4">
                        <Dialog.Title className="text-xl font-semibold text-gray-900 dark:text-white">
                            {title}
                        </Dialog.Title>
                        <Dialog.Close className="rounded-full p-1.5 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors dark:hover:bg-gray-800 dark:hover:text-gray-300">
                            <X className="h-5 w-5" />
                        </Dialog.Close>
                    </div>
                    <div className="max-h-[80vh] overflow-y-auto pr-2">
                        {children}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default Modal;
