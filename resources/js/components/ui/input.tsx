import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    isInvalid?: boolean;
    touchSize?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type = 'text', isInvalid, touchSize = false, ...props }, ref) => {
        return (
            <input
                type={type}
                className={cn(
                    'flex w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm transition-colors',
                    'file:border-0 file:bg-transparent file:text-sm file:font-medium',
                    'placeholder:text-muted-foreground',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    touchSize ? 'h-11 text-base' : 'h-9',
                    isInvalid && 'border-destructive focus-visible:ring-destructive',
                    className,
                )}
                ref={ref}
                aria-invalid={isInvalid}
                {...props}
            />
        );
    },
);

Input.displayName = 'Input';
