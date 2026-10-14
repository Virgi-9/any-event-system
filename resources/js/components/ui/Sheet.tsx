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
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && open) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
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

            <div className={cn('fixed inset-y-0 flex max-w-full', side === 'right' ? 'right-0 pl-10' : 'left-0 pr-10')}>
                <div
                    role="dialog"
                    aria-modal="true"
                    className={cn(
                        'relative flex flex-col bg-card border-l border-border shadow-xl h-full',
                        widthClasses[width],
                    )}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between p-6 border-b border-border">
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
                            aria-label="Close sheet"
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
