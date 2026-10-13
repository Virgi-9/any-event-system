import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    UploadCloud,
    QrCode,
    Trophy,
    Truck,
    Mail,
    Settings,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    Menu,
    X,
    Calendar,
    Globe,
    FileSpreadsheet,
    FolderKanban,
} from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const { url } = usePage();
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState<boolean>(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebar_collapsed') === 'true';
        }
        return false;
    });
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('sidebar_collapsed', String(collapsed));
        }
    }, [collapsed]);

    const navItems = [
        { label: t('nav.overview', 'Overview'), href: '/admin', icon: LayoutDashboard },
        { label: t('nav.events', 'Events Hub'), href: '/events', icon: FolderKanban },
        { label: t('nav.participants', 'Participants'), href: '/participants', icon: Users },
        { label: t('nav.importWizard', 'Import Wizard'), href: '/participants/import', icon: UploadCloud },
        { label: t('nav.agenda', 'Agenda & Sessions'), href: '/agenda', icon: Calendar },
        { label: t('nav.checkinDesk', 'Check-in Desk'), href: '/checkin', icon: QrCode },
        { label: t('nav.competitions', 'Competitions'), href: '/competitions', icon: Trophy },
        { label: t('nav.logistics', 'Logistics'), href: '/logistics', icon: Truck },
        { label: t('nav.communications', 'Communications'), href: '/communications', icon: Mail },
        { label: t('nav.reports', 'Reports & Exports'), href: '/reports', icon: FileSpreadsheet },
        { label: t('nav.settings', 'Settings'), href: '/settings', icon: Settings },
    ];

    const externalLinks = [
        { label: t('nav.publicPage', 'Public Event Page'), href: '/' },
        { label: t('nav.register', 'Registration Form'), href: '/register' },
        { label: t('nav.guestPortal', 'Guest Portal View'), href: '/portal' },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground flex">
            <aside
                className={cn(
                    'hidden md:flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200 select-none z-30 sticky top-0 h-screen',
                    collapsed ? 'w-16' : 'w-60',
                )}
            >
                <div
                    className={cn(
                        'h-14 border-b border-sidebar-border flex items-center',
                        collapsed ? 'justify-center px-1.5 gap-1' : 'justify-between px-3.5',
                    )}
                >
                    {!collapsed ? (
                        <>
                            <div className="flex items-center gap-2 overflow-hidden">
                                <div className="h-7 w-7 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs shrink-0 aspect-square">
                                    EP
                                </div>
                                <div className="leading-tight truncate">
                                    <p className="text-xs font-semibold text-sidebar-foreground truncate">
                                        Summit 2026
                                    </p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                                        Internal Ops
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setCollapsed(true)}
                                className="rounded-md p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hidden md:flex shrink-0"
                                aria-label="Collapse sidebar"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="h-7 w-7 min-w-[1.75rem] min-h-[1.75rem] rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs shrink-0 aspect-square select-none">
                                EP
                            </div>
                            <button
                                type="button"
                                onClick={() => setCollapsed(false)}
                                className="rounded-md p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hidden md:flex shrink-0"
                                aria-label="Expand sidebar"
                                title="Expand sidebar"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </>
                    )}
                </div>

                {!collapsed && (
                    <div className="p-3 border-b border-sidebar-border bg-muted/20">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Lifecycle</span>
                            <Badge variant="primary">{t('status.live', 'LIVE')}</Badge>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1.5">
                            <Globe className="h-3 w-3 shrink-0" />
                            <span className="truncate">Asia/Jakarta (UTC+7)</span>
                        </div>
                    </div>
                )}

                <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.href === '/admin' ? url === '/admin' : url.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center text-sm rounded-md transition-colors relative group',
                                    collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-2.5 py-2',
                                    isActive
                                        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                                        : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                                )}
                                title={collapsed ? item.label : undefined}
                            >
                                {isActive && (
                                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-sidebar-primary" />
                                )}
                                <Icon className="h-4 w-4 shrink-0 text-current" />
                                {!collapsed && <span className="truncate">{item.label}</span>}
                            </Link>
                        );
                    })}

                    <div className="pt-3 my-2 border-t border-sidebar-border" />

                    {externalLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                'flex items-center text-sm rounded-md transition-colors text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                                collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-2.5 py-2',
                            )}
                            title={collapsed ? link.label : undefined}
                        >
                            <ExternalLink className="h-4 w-4 shrink-0 text-current" />
                            {!collapsed && <span>{link.label}</span>}
                        </Link>
                    ))}
                </nav>

                <div className={cn('p-3 border-t border-sidebar-border flex items-center', collapsed ? 'justify-center' : 'gap-2')}>
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs shrink-0 aspect-square">
                        OP
                    </div>
                    {!collapsed && (
                        <div className="truncate text-xs leading-tight">
                            <p className="font-medium text-sidebar-foreground truncate">Event Manager</p>
                            <p className="text-muted-foreground text-[10px] truncate">ops@eventplatform.internal</p>
                        </div>
                    )}
                </div>
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="fixed inset-0 bg-background/80" onClick={() => setMobileOpen(false)} />
                    <div className="relative flex flex-col w-64 bg-sidebar border-r border-sidebar-border p-4 h-full z-10">
                        <div className="flex items-center justify-between pb-4 border-b border-sidebar-border">
                            <div className="flex items-center gap-2">
                                <div className="h-7 w-7 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs">
                                    EP
                                </div>
                                <span className="font-semibold text-sm">Event Platform</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="p-1 rounded-md text-muted-foreground hover:bg-accent"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = item.href === '/admin' ? url === '/admin' : url.startsWith(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-colors',
                                            isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50',
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                            {externalLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-md text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                        </nav>
                    </div>
                </div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-14 border-b border-border bg-card/60 backdrop-blur-xs flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                            aria-label="Open mobile menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground hidden sm:flex">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Oct 14-16, 2026</span>
                            <span className="text-border">|</span>
                            <span>Main Hall & Online Track</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
