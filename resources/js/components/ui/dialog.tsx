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
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    const maxWidthClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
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
                    'relative w-full rounded-xl border border-border bg-card p-6 shadow-lg z-10 transition-all',
                    maxWidthClasses[maxWidth],
                )}
            >
                <div className="flex items-start justify-between pb-3">
                    <div className="space-y-1">
                        {title && (
                            <h2 className="text-lg font-semibold tracking-tight text-foreground">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="text-sm text-muted-foreground">{description}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="mt-2">{children}</div>
            </div>
        </div>
    );
}
