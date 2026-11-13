import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Users, UploadCloud, QrCode, Trophy, Truck, Mail, Settings,
    ExternalLink, X, Calendar, Globe, FileSpreadsheet, FolderKanban, LogOut, ShieldCheck,
} from 'lucide-react';
import { AdminHeader } from '@/components/AdminHeader';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface AdminPageProps extends Record<string, any> {
    auth?: { user?: { id: number; name: string; email: string } | null };
    currentEvent?: { id: string; name: string; slug: string; client: string; status: string; timezone: string } | null;
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const { url, props } = usePage<AdminPageProps>();
    const currentEvent = props.currentEvent;
    const currentUser = props.auth?.user;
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

    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    setMobileOpen(false);
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            return () => {
                document.body.style.overflow = '';
                window.removeEventListener('keydown', handleKeyDown);
            };
        }
    }, [mobileOpen]);

    const navItems = [
        { label: t('nav.overview', 'Overview'), href: '/admin', icon: LayoutDashboard },
        { label: t('nav.events', 'Events Hub'), href: '/events', icon: FolderKanban },
        { label: t('nav.staff', 'Staff & Tim'), href: '/staff', icon: ShieldCheck },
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
                        collapsed ? 'justify-center px-2' : 'px-3.5',
                    )}
                >
                    <div className={cn('flex items-center overflow-hidden', collapsed ? 'justify-center' : 'gap-2.5')}>
                        <div className="h-7 w-7 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs shrink-0 aspect-square select-none">
                            {currentEvent?.name ? currentEvent.name.substring(0, 2).toUpperCase() : 'EP'}
                        </div>
                        {!collapsed && (
                            <div className="leading-tight truncate">
                                <p className="text-xs font-semibold text-sidebar-foreground truncate" title={currentEvent?.name || 'Event Platform'}>
                                    {currentEvent?.name || 'Event Platform'}
                                </p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">
                                    {currentEvent?.client || 'Internal Ops'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {!collapsed && (
                    <div className="p-3 border-b border-sidebar-border bg-muted/20">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Lifecycle</span>
                            <Badge variant={currentEvent?.status === 'live' ? 'primary' : 'outline'} className="uppercase text-[10px]">
                                {currentEvent?.status ? t(`status.${currentEvent.status}`, currentEvent.status.toUpperCase()) : 'READY'}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1.5">
                            <Globe className="h-3 w-3 shrink-0" />
                            <span className="truncate">{currentEvent?.timezone || 'Asia/Jakarta (UTC+7)'}</span>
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
                                prefetch="hover"
                                cacheFor="2m"
                                preserveScroll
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
                            prefetch="hover"
                            cacheFor="2m"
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

                <div className={cn('p-3 border-t border-sidebar-border flex items-center justify-between', collapsed ? 'justify-center' : 'gap-2')}>
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs shrink-0 aspect-square text-secondary-foreground">
                            {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'OP'}
                        </div>
                        {!collapsed && (
                            <div className="truncate text-xs leading-tight min-w-0">
                                <p className="font-medium text-sidebar-foreground truncate">{currentUser?.name || 'Event Manager'}</p>
                                <p className="text-muted-foreground text-[10px] truncate">{currentUser?.email || 'ops@adaro-alamtri.id'}</p>
                            </div>
                        )}
                    </div>
                    {!collapsed && (
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                            title="Keluar dari sesi"
                            aria-label="Keluar dari sesi"
                        >
                            <LogOut className="h-4 w-4" />
                        </Link>
                    )}
                </div>
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="fixed inset-0 bg-background/80" onClick={() => setMobileOpen(false)} />
                    <div className="relative flex flex-col w-64 bg-sidebar border-r border-sidebar-border p-4 h-full z-10">
                        <div className="flex items-center justify-between pb-4 border-b border-sidebar-border">
                            <div className="flex items-center gap-2">
                                <div className="h-7 w-7 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs shrink-0">
                                    {currentEvent?.name ? currentEvent.name.substring(0, 2).toUpperCase() : 'EP'}
                                </div>
                                <span className="font-semibold text-sm truncate">{currentEvent?.name || 'Event Platform'}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="min-h-[44px] min-w-[44px] -mr-2 rounded-md flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                                aria-label="Close navigation menu"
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
                                        prefetch="hover"
                                        cacheFor="2m"
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'min-h-[44px] flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors',
                                            isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50',
                                        )}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                            {externalLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="min-h-[44px] flex items-center gap-3 px-3 py-2 text-sm rounded-md text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
                                >
                                    <ExternalLink className="h-4 w-4 shrink-0" />
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                        </nav>

                        <div className="pt-3 border-t border-sidebar-border flex items-center justify-between gap-2 shrink-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs shrink-0 aspect-square text-secondary-foreground">
                                    {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'OP'}
                                </div>
                                <div className="truncate text-xs leading-tight min-w-0">
                                    <p className="font-medium text-sidebar-foreground truncate">{currentUser?.name || 'Event Manager'}</p>
                                    <p className="text-muted-foreground text-[10px] truncate">{currentUser?.email || 'ops@adaro-alamtri.id'}</p>
                                </div>
                            </div>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="min-h-[44px] min-w-[44px] rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                title="Keluar dari sesi"
                                aria-label="Keluar dari sesi"
                            >
                                <LogOut className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
                <AdminHeader
                    collapsed={collapsed}
                    onToggleCollapse={() => setCollapsed((prev) => !prev)}
                    onOpenMobile={() => setMobileOpen(true)}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
