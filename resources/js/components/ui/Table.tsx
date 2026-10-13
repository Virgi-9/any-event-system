import React from 'react';
import { cn } from '@/lib/utils';

export function Table({
    className,
    ...props
}: React.HTMLAttributes<HTMLTableElement>) {
    return (
        <div className="relative w-full overflow-auto rounded-lg border border-border">
            <table
                className={cn('w-full caption-bottom text-sm text-foreground', className)}
                {...props}
            />
        </div>
    );
}

export function TableHeader({
    className,
    ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
    return (
        <thead
            className={cn('border-b border-border bg-muted/40 font-medium', className)}
            {...props}
        />
    );
}

export function TableBody({
    className,
    ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
    return (
        <tbody
            className={cn('[&_tr:last-child]:border-0', className)}
            {...props}
        />
    );
}

export function TableRow({
    className,
    ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
    return (
        <tr
            className={cn(
                'border-b border-border transition-colors hover:bg-muted/30 data-[state=selected]:bg-muted min-h-[48px]',
                className,
            )}
            {...props}
        />
    );
}

export function TableHead({
    className,
    ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            className={cn(
                'h-11 px-4 text-left align-middle font-medium text-muted-foreground text-xs uppercase tracking-wider select-none',
                className,
            )}
            {...props}
        />
    );
}

export function TableCell({
    className,
    ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td
            className={cn('p-4 align-middle text-sm text-foreground', className)}
            {...props}
        />
    );
}
