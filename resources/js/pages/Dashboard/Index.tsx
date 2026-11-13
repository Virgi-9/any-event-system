import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { OperationalMetrics, EventItem } from '@/mock/events';
import { useTranslation } from '@/lib/i18n';
import {
    Users,
    CheckCircle2,
    Clock,
    UploadCloud,
    QrCode,
    Trophy,
    ArrowUpRight,
    CalendarPlus,
    MapPin,
} from 'lucide-react';

interface DashboardIndexProps {
    activeEvent?: EventItem | null;
    metrics?: OperationalMetrics;
    recentActivities?: any[];
}

export default function DashboardIndex({
    activeEvent,
    metrics = {
        totalParticipants: 0,
        checkedInCount: 0,
        checkInPercentage: 0,
        pendingImports: 0,
        unresolvedMatches: 0,
        activeDisputes: 0,
        pendingApprovals: 0,
    },
    recentActivities = [],
}: DashboardIndexProps) {
    const { t } = useTranslation();

    if (!activeEvent) {
        return (
            <AdminLayout>
                <Head title={t('dashboard.title', 'Event Operations Overview')} />
                <PageHeader
                    title="Operations Dashboard"
                    description="SaaS Event Operations Management System"
                    breadcrumbs={[{ label: 'Dashboard' }]}
                />
                <Card className="p-12 text-center border-dashed mt-6">
                    <div className="flex flex-col items-center justify-center max-w-md mx-auto space-y-3">
                        <div className="p-4 rounded-full bg-primary/10 text-primary">
                            <CalendarPlus className="h-10 w-10" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground">Belum Ada Event Aktif</h3>
                        <p className="text-sm text-muted-foreground">
                            Sistem SaaS siap digunakan. Mulai dengan membuat perusahaan dan event operasional pertama Anda di menu Events.
                        </p>
                        <Link href="/events">
                            <Button className="gap-2 mt-2">
                                Buka Events Hub & Buat Event Baru
                                <ArrowUpRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </Card>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <Head title={t('dashboard.title', 'Event Operations Overview')} />

            <PageHeader
                title={t('dashboard.title', 'Operations Overview')}
                description={`${activeEvent.name} (${activeEvent.client}) · ${t('dashboard.desc', 'Live status tracking across check-in, agenda, and competition fixtures.')}`}
                breadcrumbs={[{ label: 'Events' }, { label: activeEvent.slug }]}
                action={
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <Link href="/participants/import" className="flex-1 sm:flex-initial">
                            <Button variant="outline" className="w-full sm:w-auto min-h-[44px] sm:min-h-0">
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {t('action.import', 'Import List')}
                            </Button>
                        </Link>
                        <Link href="/checkin" className="flex-1 sm:flex-initial">
                            <Button variant="default" className="w-full sm:w-auto min-h-[44px] sm:min-h-0">
                                <QrCode className="mr-2 h-4 w-4" />
                                {t('action.launchScanner', 'Launch Scanner')}
                            </Button>
                        </Link>
                    </div>
                }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
                <Card className="flex flex-col">
                    <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                        <div className="flex items-center justify-between text-muted-foreground gap-1">
                            <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                {t('dashboard.metricAttendance', 'Check-In Rate')}
                            </span>
                            <Users className="h-4 w-4 shrink-0" />
                        </div>
                        <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                            {metrics.checkInPercentage}%
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                            {metrics.checkedInCount} / {metrics.totalParticipants} attendees
                        </p>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                        <div className="flex items-center justify-between text-muted-foreground gap-1">
                            <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                {t('dashboard.metricPending', 'Pending Imports')}
                            </span>
                            <Clock className="h-4 w-4 shrink-0" />
                        </div>
                        <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                            {metrics.pendingImports}
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                            {t('dashboard.metricPendingNote', 'Awaiting batch review')}
                        </p>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                        <div className="flex items-center justify-between text-muted-foreground gap-1">
                            <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                {t('dashboard.metricMatches', 'Unresolved Matches')}
                            </span>
                            <Trophy className="h-4 w-4 shrink-0" />
                        </div>
                        <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                            {metrics.unresolvedMatches}
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                            {metrics.activeDisputes} {t('dashboard.metricDisputes', 'active disputes')}
                        </p>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                        <div className="flex items-center justify-between text-muted-foreground gap-1">
                            <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                {t('dashboard.metricApprovals', 'Pending Approvals')}
                            </span>
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                        </div>
                        <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                            {metrics.pendingApprovals}
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                            {t('dashboard.metricApprovalsNote', 'Staff review required')}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <div>
                            <CardTitle className="text-base">{t('dashboard.liveAgenda', 'Upcoming & Ongoing Agenda')}</CardTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {t('dashboard.liveAgendaDesc', 'Auditorium and breakout stage schedule.')}
                            </p>
                        </div>
                        <Link href="/agenda">
                            <Button variant="outline" size="sm" className="text-xs gap-1">
                                {t('action.viewAll', 'Full Schedule')}
                                <ArrowUpRight className="h-3 w-3" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent className="px-5 md:px-6 pt-0 pb-5 md:pb-6 divide-y divide-border">
                        {recentActivities.length === 0 ? (
                            <div className="py-8 text-center text-xs text-muted-foreground">
                                Belum ada agenda aktivitas yang dijadwalkan untuk event ini.
                            </div>
                        ) : (
                            recentActivities.map((act) => (
                                <div key={act.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                                    <div className="space-y-1.5 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge variant={act.status === 'ongoing' ? 'primary' : 'neutral'} className="font-mono text-[11px]">
                                                {act.timeRange || act.startsAt || 'Schedule'}
                                            </Badge>
                                            {act.dayFormatted && (
                                                <span className="text-[11px] text-muted-foreground font-medium px-2 py-0.5 rounded bg-muted/40 border border-border">
                                                    {act.dayFormatted}
                                                </span>
                                            )}
                                            <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                                                <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" />
                                                {act.venue}
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold text-foreground">{act.title}</p>
                                        <p className="text-xs text-muted-foreground">{act.speaker}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">{t('dashboard.quickActions', 'Operational Shortcuts')}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {t('dashboard.quickActionsDesc', 'Immediate administrative dispatch actions.')}
                        </p>
                    </CardHeader>
                    <CardContent className="px-5 md:px-6 pt-0 pb-5 md:pb-6 space-y-2.5">
                        <Link href="/checkin" className="block">
                            <div className="p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">{t('action.launchScanner', 'Launch Gate Scanner')}</p>
                                    <p className="text-xs text-muted-foreground">Gate check-in pass validation</p>
                                </div>
                                <QrCode className="h-4 w-4 text-muted-foreground" />
                            </div>
                        </Link>
                        <Link href="/participants/import" className="block">
                            <div className="p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">{t('action.import', 'Batch Import Attendees')}</p>
                                    <p className="text-xs text-muted-foreground">5-step idempotent spreadsheet intake</p>
                                </div>
                                <UploadCloud className="h-4 w-4 text-muted-foreground" />
                            </div>
                        </Link>
                        <Link href="/events" className="block">
                            <div className="p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">{t('events.pageTitle', 'Events Hub')}</p>
                                    <p className="text-xs text-muted-foreground">Manage lifecycles and templates</p>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
