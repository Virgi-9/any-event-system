import React from 'react';
import { cn } from '@/lib/utils';

export interface PageHeaderProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    breadcrumbs?: { label: string; href?: string }[];
    className?: string;
}

export function PageHeader({
    title,
    description,
    action,
    breadcrumbs,
    className,
}: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 pb-6 border-b border-border mb-6',
                className,
            )}
        >
            {breadcrumbs && breadcrumbs.length > 0 && (
                <nav
                    aria-label="Breadcrumbs"
                    className="flex items-center gap-1.5 text-xs text-muted-foreground select-none"
                >
                    {breadcrumbs.map((crumb, idx) => (
                        <React.Fragment key={idx}>
                            {idx > 0 && <span>/</span>}
                            {crumb.href ? (
                                <a
                                    href={crumb.href}
                                    className="hover:text-foreground transition-colors"
                                >
                                    {crumb.label}
                                </a>
                            ) : (
                                <span className="text-foreground font-medium">
                                    {crumb.label}
                                </span>
                            )}
                        </React.Fragment>
                    ))}
                </nav>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground font-sans">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-muted-foreground max-w-2xl leading-normal">
                            {description}
                        </p>
                    )}
                </div>

                {action && (
                    <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto shrink-0 [&>div]:flex-wrap [&>div]:w-full sm:[&>div]:w-auto">
                        {action}
                    </div>
                )}
            </div>
        </div>
    );
}
