import React from 'react';
import { cn } from '@/lib/utils';

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
    label?: string;
    required?: boolean;
}

export function FormField({
    className,
    label,
    required,
    children,
    ...props
}: FormFieldProps) {
    return (
        <div className={cn('flex flex-col space-y-1.5', className)} {...props}>
            {label && <Label required={required}>{label}</Label>}
            {children}
        </div>
    );
}

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    required?: boolean;
}

export function Label({
    className,
    required = false,
    children,
    ...props
}: LabelProps) {
    return (
        <label
            className={cn(
                'text-sm font-medium leading-none text-foreground select-none',
                className,
            )}
            {...props}
        >
            {children}
            {required && (
                <span className="text-destructive ml-1" aria-hidden="true">
                    *
                </span>
            )}
        </label>
    );
}

export function InputError({
    message,
    className,
}: {
    message?: string;
    className?: string;
}) {
    if (!message) return null;
    return (
        <p className={cn('text-xs font-medium text-destructive mt-1', className)}>
            {message}
        </p>
    );
}

export function HelperText({
    children,
    className,
}: {
    children?: React.ReactNode;
    className?: string;
}) {
    if (!children) return null;
    return (
        <p className={cn('text-xs text-muted-foreground mt-1', className)}>
            {children}
        </p>
    );
}
