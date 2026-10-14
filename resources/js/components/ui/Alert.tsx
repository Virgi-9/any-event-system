import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'destructive' | 'neutral' | 'unverified';
    icon?: React.ReactNode;
    title?: string;
}

export function Alert({
    className,
    variant = 'default',
    icon,
    title,
    children,
    ...props
}: AlertProps) {
    const variantStyles: Record<string, string> = {
        default: 'border-border bg-card text-foreground',
        neutral: 'border-border bg-muted/40 text-foreground',
        destructive: 'border-destructive/40 bg-destructive/10 text-destructive',
        unverified: 'border-border bg-card text-foreground border-dashed',
    };

    const defaultIcon = () => {
        if (icon) return icon;
        switch (variant) {
            case 'destructive':
                return <XCircle className="h-4 w-4 text-destructive shrink-0" />;
            case 'unverified':
                return <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0" />;
            default:
                return <Info className="h-4 w-4 text-muted-foreground shrink-0" />;
        }
    };

    return (
        <div
            role="alert"
            className={cn(
                'relative w-full rounded-lg border p-4 shadow-sm flex items-start gap-3 text-sm',
                variantStyles[variant],
                className,
            )}
            {...props}
        >
            <div className="mt-0.5">{defaultIcon()}</div>
            <div className="flex-1 space-y-1">
                {title && <h5 className="font-semibold leading-none tracking-tight">{title}</h5>}
                <div className="text-sm opacity-90">{children}</div>
            </div>
        </div>
    );
}
