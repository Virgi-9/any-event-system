import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Wifi, QrCode } from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge } from '@/components/ui/Badge';

export interface StaffLayoutProps {
    title: string;
    pointName?: string;
    children: React.ReactNode;
}

export function StaffLayout({
    title,
    pointName = 'Gate A - Arrival Desk',
    children,
}: StaffLayoutProps) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col max-w-md mx-auto border-x border-border shadow-md">
            <header className="border-b border-border bg-card p-3 sticky top-0 z-30 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <Link
                        href="/admin"
                        className="p-2 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground h-11 w-11 flex items-center justify-center shrink-0"
                        title="Back to Admin"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div className="leading-tight min-w-0">
                        <div className="flex items-center gap-1.5">
                            <QrCode className="h-4 w-4 text-primary-foreground bg-primary rounded-xs p-0.5 shrink-0" />
                            <h1 className="text-sm font-semibold truncate max-w-[130px] xs:max-w-none">{title}</h1>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[130px] xs:max-w-none">{pointName}</p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <Badge variant="neutral" icon={<Wifi className="h-3 w-3 text-foreground" />}>
                        Online
                    </Badge>
                    <LanguageToggle />
                </div>
            </header>

            <main className="flex-1 p-4 flex flex-col">{children}</main>
        </div>
    );
}
