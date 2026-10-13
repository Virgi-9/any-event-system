import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'neutral' | 'secondary' | 'outline' | 'destructive' | 'primary';
    icon?: React.ReactNode;
}

export function Badge({
    className,
    variant = 'neutral',
    icon,
    children,
    ...props
}: BadgeProps) {
    const variantStyles: Record<string, string> = {
        neutral:
            'border border-border bg-card text-foreground font-medium',
        secondary:
            'border border-transparent bg-secondary text-secondary-foreground font-medium',
        outline:
            'border border-border bg-transparent text-foreground',
        destructive:
            'border border-destructive/30 bg-destructive/10 text-destructive font-medium',
        primary:
            'border border-primary/40 bg-primary/20 text-foreground font-semibold',
    };

    return (
        <div
            className={cn(
                'inline-flex items-center gap-1.5 px-2 py-0.5 text-xs rounded-sm tracking-normal transition-colors select-none',
                variantStyles[variant],
                className,
            )}
            {...props}
        >
            {icon && <span className="shrink-0 flex items-center">{icon}</span>}
            <span>{children}</span>
        </div>
    );
}
