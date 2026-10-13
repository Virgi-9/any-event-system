import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
    size?: 'default' | 'sm' | 'lg' | 'icon';
    isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = 'default',
            size = 'default',
            isLoading = false,
            disabled,
            children,
            type = 'button',
            ...props
        },
        ref,
    ) => {
        const baseStyles =
            'inline-flex items-center justify-center font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 rounded-md';

        const variantStyles: Record<string, string> = {
            default:
                'bg-primary text-primary-foreground font-semibold hover:opacity-90 active:opacity-95 shadow-sm',
            secondary:
                'bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border shadow-sm',
            outline:
                'border border-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
            ghost:
                'text-foreground hover:bg-accent hover:text-accent-foreground',
            destructive:
                'border border-destructive/30 bg-card text-destructive hover:bg-destructive/10 shadow-sm',
            link:
                'text-foreground underline-offset-4 hover:underline p-0 h-auto',
        };

        const sizeStyles: Record<string, string> = {
            default: 'h-9 px-4 py-2 text-sm',
            sm: 'h-8 px-3 text-xs rounded-sm',
            lg: 'h-11 px-6 text-base', // 44px min for mobile & staff touch
            icon: 'h-9 w-9 p-0',
        };

        return (
            <button
                ref={ref}
                type={type}
                className={cn(
                    baseStyles,
                    variantStyles[variant],
                    sizeStyles[size],
                    className,
                )}
                disabled={disabled || isLoading}
                aria-busy={isLoading}
                {...props}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin text-current" />
                        <span className="opacity-80">{children}</span>
                    </>
                ) : (
                    children
                )}
            </button>
        );
    },
);

Button.displayName = 'Button';
