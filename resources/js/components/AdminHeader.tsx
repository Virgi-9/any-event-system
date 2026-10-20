import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface AdminHeaderProps {
    collapsed: boolean;
    onToggleCollapse: () => void;
    onOpenMobile: () => void;
}

export function AdminHeader({
    collapsed,
    onToggleCollapse,
    onOpenMobile,
}: AdminHeaderProps) {
    const { url } = usePage();
    const { t } = useTranslation();

    const getBreadcrumbs = (): { label: string; href?: string }[] => {
        const root = { label: t('nav.dashboard', 'Dashboard'), href: '/admin' };

        if (url === '/admin') {
            return [root, { label: t('nav.overview', 'Overview') }];
        }

        if (url.startsWith('/participants/import')) {
            return [
                root,
                { label: t('nav.participants', 'Participants'), href: '/participants' },
                { label: t('nav.importWizard', 'Import Wizard') },
            ];
        }

        const routeMap: Record<string, string> = {
            '/events': t('nav.events', 'Events Hub'),
            '/participants': t('nav.participants', 'Participants'),
            '/agenda': t('nav.agenda', 'Agenda & Sessions'),
            '/competitions': t('nav.competitions', 'Competitions'),
            '/logistics': t('nav.logistics', 'Logistics'),
            '/communications': t('nav.communications', 'Communications'),
            '/reports': t('nav.reports', 'Reports & Exports'),
            '/settings': t('nav.settings', 'Settings'),
            '/checkin': t('nav.checkinDesk', 'Check-in Desk'),
        };

        const matchedPath = Object.keys(routeMap).find((path) =>
            url.startsWith(path),
        );

        if (matchedPath) {
            return [root, { label: routeMap[matchedPath] }];
        }

        return [root];
    };

    const breadcrumbs = getBreadcrumbs();

    return (
        <header className="h-14 border-b border-border bg-card/60 backdrop-blur-xs flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMobile}
                    className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -ml-2 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={t('nav.openMobileMenu', 'Open navigation menu')}
                >
                    <PanelLeftClose className="h-5 w-5" />
                </button>

                <button
                    type="button"
                    onClick={onToggleCollapse}
                    className="hidden md:inline-flex items-center justify-center p-1.5 -ml-1 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={
                        collapsed
                            ? t('nav.expandSidebar', 'Expand sidebar')
                            : t('nav.collapseSidebar', 'Collapse sidebar')
                    }
                    title={
                        collapsed
                            ? t('nav.expandSidebar', 'Expand sidebar')
                            : t('nav.collapseSidebar', 'Collapse sidebar')
                    }
                >
                    {collapsed ? (
                        <PanelLeftOpen className="h-4 w-4" />
                    ) : (
                        <PanelLeftClose className="h-4 w-4" />
                    )}
                </button>

                <nav
                    aria-label="Breadcrumbs"
                    className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm select-none min-w-0"
                >
                    {breadcrumbs.map((crumb, idx) => {
                        const isLast = idx === breadcrumbs.length - 1;
                        const isRoot = idx === 0;
                        const hideOnMobile = !isLast && isRoot && breadcrumbs.length > 1;

                        return (
                            <React.Fragment key={`${crumb.label}-${idx}`}>
                                {idx > 0 && (
                                    <ChevronRight
                                        className={cn(
                                            'h-3.5 w-3.5 text-muted-foreground/60 shrink-0',
                                            idx === 1 && 'hidden sm:inline-block',
                                        )}
                                        aria-hidden="true"
                                    />
                                )}
                                {crumb.href && !isLast ? (
                                    <Link
                                        href={crumb.href}
                                        className={cn(
                                            'text-muted-foreground hover:text-foreground font-medium transition-colors truncate max-w-[90px] sm:max-w-[140px] md:max-w-none',
                                            hideOnMobile && 'hidden sm:inline-block',
                                        )}
                                    >
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span
                                        className={cn(
                                            'truncate max-w-[130px] sm:max-w-none',
                                            isLast
                                                ? 'text-foreground font-semibold'
                                                : 'text-muted-foreground font-medium',
                                            hideOnMobile && 'hidden sm:inline-block',
                                        )}
                                        aria-current={isLast ? 'page' : undefined}
                                    >
                                        {crumb.label}
                                    </span>
                                )}
                            </React.Fragment>
                        );
                    })}
                </nav>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <LanguageToggle />
            </div>
        </header>
    );
}
