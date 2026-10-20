import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface DialogProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Dialog({
    open,
    onClose,
    title,
    description,
    children,
    maxWidth = 'md',
}: DialogProps) {
    useEffect(() => {
        if (!open) return;
        document.body.style.overflow = 'hidden';
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    const maxWidthClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-background/80 transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal Surface */}
            <div
                role="dialog"
                aria-modal="true"
                className={cn(
                    'relative w-full max-h-[92vh] flex flex-col rounded-xl border border-border bg-card p-4 sm:p-6 shadow-lg z-10 transition-all',
                    maxWidthClasses[maxWidth],
                )}
            >
                <div className="flex items-start justify-between pb-3 shrink-0">
                    <div className="space-y-1 pr-2">
                        {title && (
                            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 rounded-md flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto mt-2">{children}</div>
            </div>
        </div>
    );
}
