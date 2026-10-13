import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { mockEvent, mockMetrics, mockRecentActivities } from '@/mock/events';
import { useTranslation } from '@/lib/i18n';
import {
    Users,
    CheckCircle2,
    Clock,
    AlertTriangle,
    UploadCloud,
    QrCode,
    Trophy,
    ArrowUpRight,
} from 'lucide-react';

export default function DashboardIndex() {
    const { t } = useTranslation();

    return (
        <AdminLayout>
            <Head title={t('dashboard.title', 'Event Operations Overview')} />

            <PageHeader
                title={t('dashboard.title', 'Operations Overview')}
                description={`${mockEvent.name} · ${t('dashboard.desc', 'Live status tracking across check-in, agenda, and competition fixtures.')}`}
                breadcrumbs={[{ label: 'Events' }, { label: mockEvent.slug }]}
                action={
                    <div className="flex items-center gap-2">
                        <Link href="/participants/import">
                            <Button variant="outline" size="default">
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {t('action.import', 'Import List')}
                            </Button>
                        </Link>
                        <Link href="/checkin">
                            <Button variant="default" size="default">
                                <QrCode className="mr-2 h-4 w-4" />
                                {t('action.launchScanner', 'Launch Scanner')}
                            </Button>
                        </Link>
                    </div>
                }
            />

            <div className="mb-6 space-y-3">
                <Alert
                    variant="neutral"
                    title={t('dashboard.actionRequired', 'Action Required: Unresolved Match Result')}
                    icon={<AlertTriangle className="h-4 w-4 text-foreground" />}
                >
                    Match <span className="font-mono font-medium">M-QF4</span> is currently in Game 3 with an active line dispute. Official review is pending confirmation before Semi Finals qualification can progress.
                </Alert>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {t('dashboard.totalRegistrations', 'Total Registrations')}
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-sans">
                            {mockMetrics.totalParticipants.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {mockMetrics.pendingApprovals} submissions awaiting review
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {t('dashboard.arrivalCheckIn', 'Arrival Check-In')}
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-sans">
                            {mockMetrics.checkInPercentage}%
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {mockMetrics.checkedInCount} of {mockMetrics.totalParticipants} attendees verified
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {t('dashboard.activeTournaments', 'Active Tournaments')}
                        </CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-sans">
                            {mockMetrics.unresolvedMatches} Pending
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            1 match awaiting referee sign-off
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Pending Imports
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-sans">
                            {mockMetrics.pendingImports} Batch
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Ready for change review before commit
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Event Operations Modules</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Link
                                href="/participants"
                                className="group flex flex-col justify-between p-4 rounded-md border border-border bg-card hover:bg-muted/40 transition-colors"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">Participant Directory</span>
                                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Multi-status filters, profile snapshots, pass reissuance.
                                    </p>
                                </div>
                                <div className="mt-3">
                                    <Badge variant="neutral">1,250 Profiles</Badge>
                                </div>
                            </Link>

                            <Link
                                href="/participants/import"
                                className="group flex flex-col justify-between p-4 rounded-md border border-border bg-card hover:bg-muted/40 transition-colors"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">5-Step Import Wizard</span>
                                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Excel/CSV column mapping, deduplication preview, batch review.
                                    </p>
                                </div>
                                <div className="mt-3">
                                    <Badge variant="secondary">Zero Auto-Messages</Badge>
                                </div>
                            </Link>

                            <Link
                                href="/checkin"
                                className="group flex flex-col justify-between p-4 rounded-md border border-border bg-card hover:bg-muted/40 transition-colors"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">Staff Check-in Scanner</span>
                                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Simulated QR validation, manual lookup, 8 distinct verification outcomes.
                                    </p>
                                </div>
                                <div className="mt-3">
                                    <Badge variant="primary">50 Scanner Envelope</Badge>
                                </div>
                            </Link>

                            <Link
                                href="/competitions"
                                className="group flex flex-col justify-between p-4 rounded-md border border-border bg-card hover:bg-muted/40 transition-colors"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">Tournament Engine</span>
                                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Single elimination with byes, round robin tables, and lobby rankings.
                                    </p>
                                </div>
                                <div className="mt-3">
                                    <Badge variant="neutral">3 Models Active</Badge>
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <div>
                    <Card className="h-full flex flex-col">
                        <CardHeader className="pb-3 border-b border-border">
                            <CardTitle className="text-base">{t('dashboard.recentActivity', 'Recent Operations Log')}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 flex-1 divide-y divide-border">
                            {mockRecentActivities.map((act) => (
                                <div key={act.id} className="p-3.5 space-y-1 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-foreground">{act.action}</span>
                                        <span className="text-muted-foreground">{act.time}</span>
                                    </div>
                                    <p className="text-muted-foreground">{act.detail}</p>
                                    <p className="text-[11px] text-muted-foreground/80 font-mono">By: {act.actor}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
