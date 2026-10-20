import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface SheetProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    side?: 'right' | 'left';
    width?: 'default' | 'wide';
}

export function Sheet({
    open,
    onClose,
    title,
    description,
    children,
    side = 'right',
    width = 'default',
}: SheetProps) {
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

    const widthClasses = {
        default: 'w-full md:max-w-md lg:max-w-lg', // ~480-512px
        wide: 'w-full md:max-w-xl lg:max-w-2xl',   // ~576-672px
    };

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div
                className="fixed inset-0 bg-background/80 transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            <div className={cn('fixed inset-y-0 flex max-w-full', side === 'right' ? 'right-0 pl-0 sm:pl-10' : 'left-0 pr-0 sm:pr-10')}>
                <div
                    role="dialog"
                    aria-modal="true"
                    className={cn(
                        'relative flex flex-col bg-card border-l border-border shadow-xl h-full',
                        widthClasses[width],
                    )}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between p-4 sm:p-6 border-b border-border">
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
                            aria-label="Close sheet"
                            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 rounded-md flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
