import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
    Calendar,
    MapPin,
    QrCode,
    ArrowRight,
    Radio,
} from 'lucide-react';

export default function PublicLanding() {
    const { t } = useTranslation();
    const { currentEvent } = usePage<{
        currentEvent?: { id: string; name: string; slug: string; client: string } | null;
    }>().props;

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
            <Head title="Event Management System Adaro-Alamtri" />

            <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-[10px] shrink-0">
                            EMS
                        </div>
                        <div className="leading-tight min-w-0">
                            <span className="font-semibold text-sm tracking-tight block truncate max-w-[130px] xs:max-w-[190px] sm:max-w-none">
                                Event Management System Adaro-Alamtri
                            </span>
                            <span className="text-[11px] text-muted-foreground hidden sm:block">
                                Official Event Guide & Schedule
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link href="/portal" className="hidden sm:inline-flex">
                            <Button variant="default" size="sm">
                                <QrCode className="mr-1.5 h-3.5 w-3.5" />
                                {t('nav.myPass', 'My Pass')}
                            </Button>
                        </Link>
                        <LanguageToggle />
                    </div>
                </div>
            </header>

            <main className="flex-1">
                <section className="border-b border-border py-14 sm:py-20 bg-muted/20">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
                        <div className="inline-flex items-center gap-2">
                            <Badge variant="primary" icon={<Radio className="h-3 w-3 animate-pulse" />}>
                                {t('landing.badge', 'LIVE EVENT')}
                            </Badge>
                            <span className="text-xs text-muted-foreground font-mono">
                                Asia/Jakarta (UTC+7)
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground font-sans">
                            Event Management System Adaro-Alamtri
                        </h1>

                        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            {t('landing.heroSubtitle', 'A three-day conference bringing together software engineers, cloud architects, and competitive esports teams under one verified platform.')}
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-muted-foreground pt-2">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-foreground shrink-0" />
                                <span>14–16 October 2026</span>
                            </div>
                            <span className="text-border">·</span>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-foreground shrink-0" />
                                <span>Nusantara Convention Center & Virtual Track</span>
                            </div>
                        </div>

                        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link href="/portal" className="w-full sm:w-auto">
                                <Button variant="default" size="lg" className="w-full sm:w-auto justify-center">
                                    <QrCode className="mr-2 h-4 w-4" />
                                    {t('landing.openPass', 'Open Digital Pass & Itinerary')}
                                </Button>
                            </Link>
                            {currentEvent ? (
                                <Link href={`/e/${currentEvent.slug}/agenda`} className="w-full sm:w-auto">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto justify-center">
                                        Lihat Agenda Publik
                                    </Button>
                                </Link>
                            ) : (
                                <a href="#schedule" className="w-full sm:w-auto">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto justify-center">
                                        {t('landing.browseSchedule', 'Browse Public Schedule')}
                                    </Button>
                                </a>
                            )}
                        </div>
                    </div>
                </section>

                <section id="schedule" className="py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                                {t('landing.scheduleTitle', 'Conference Schedule')}
                            </h2>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                {t('landing.scheduleSubtitle', 'Times are displayed in event local timezone (WIB / UTC+7).')}
                            </p>
                        </div>
                        <Badge variant="outline">Day 1 of 3</Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-mono text-muted-foreground">09:00 - 10:30 WIB</span>
                                    <Badge variant="secondary">Keynote Session</Badge>
                                </div>
                                <CardTitle className="text-base mt-2">
                                    Building Resilient Distributed Systems in 2026
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs space-y-2 text-muted-foreground">
                                <p>Speaker: Dr. Hendra Gunawan (Lead Systems Architect, Nusantara Cloud)</p>
                                <div className="flex items-center gap-1.5 pt-1 border-t border-border/50 text-[11px]">
                                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                                    <span>Main Plenary Hall (Capacity: 600 Seats)</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-mono text-muted-foreground">11:00 - 12:30 WIB</span>
                                    <Badge variant="secondary">Engineering Panel</Badge>
                                </div>
                                <CardTitle className="text-base mt-2">
                                    State of Modern Web Stacks: PHP 8.4, Inertia, and React 19
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs space-y-2 text-muted-foreground">
                                <p>Panelists: Dewi Lestari, Budi Santoso, Michael Chen</p>
                                <div className="flex items-center gap-1.5 pt-1 border-t border-border/50 text-[11px]">
                                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                                    <span>Conference Suite 2 & Hybrid Stream</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <section className="py-12 sm:py-16 border-t border-border bg-muted/10">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                                    {t('landing.arenaTitle', 'Esports Arena Spotlight')}
                                </h2>
                                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                    {t('landing.arenaSubtitle', 'Sanitized public bracket. Private match lobby passwords and player contacts remain confidential.')}
                                </p>
                            </div>
                            <Link href="/competitions">
                                <Button variant="ghost" size="sm">
                                    {t('landing.viewFullBrackets', 'View Full Brackets')} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                </Button>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card>
                                <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                    <span className="font-mono font-medium">Match M-QF1</span>
                                    <Badge variant="neutral">Final</Badge>
                                </div>
                                <CardContent className="p-4 space-y-2 text-sm">
                                    <div className="flex justify-between font-semibold">
                                        <span>RRQ Hoshi</span>
                                        <span className="font-mono">2</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Evos Legends</span>
                                        <span className="font-mono">1</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                    <span className="font-mono font-medium">Match M-QF2</span>
                                    <Badge variant="neutral">Final</Badge>
                                </div>
                                <CardContent className="p-4 space-y-2 text-sm">
                                    <div className="flex justify-between font-semibold">
                                        <span>Fnatic ONIC</span>
                                        <span className="font-mono">2</span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Bigetron Alpha</span>
                                        <span className="font-mono">0</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                    <span className="font-mono font-medium">Match M-QF4</span>
                                    <Badge variant="primary" icon={<Radio className="h-3 w-3 animate-pulse" />}>
                                        LIVE
                                    </Badge>
                                </div>
                                <CardContent className="p-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Alter Ego</span>
                                        <span className="font-mono">1</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Rebellion</span>
                                        <span className="font-mono">1</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                <section className="py-12 sm:py-16 border-t border-border">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    {t('landing.accessCardTitle', 'Event Access & Pass Verification')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm text-muted-foreground">
                                <p>
                                    {t('landing.accessCardDesc', 'All admitted attendees must present their personal event pass at arrival scanners (Gate A or Gate B). Passes are issued with purpose-scoped cryptographic tokens and contain zero exposed personal contact details on the physical QR badge.')}
                                </p>
                                <div className="pt-2 flex flex-wrap gap-3">
                                    <Link href="/portal">
                                        <Button variant="default" size="default">
                                            <QrCode className="mr-2 h-4 w-4" />
                                            {t('landing.viewMyPass', 'View My Pass')}
                                        </Button>
                                    </Link>
                                    <Link href="/checkin">
                                        <Button variant="outline" size="default">
                                            {t('landing.staffTerminal', 'Operations Staff Terminal')}
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </main>

            <footer className="border-t border-border py-8 bg-card text-xs text-muted-foreground">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p>{t('landing.footerRights', '© 2026 Event Management System Adaro-Alamtri. Internal Operations Platform.')}</p>
                    <div className="flex items-center gap-4">
                        <Link href="/portal" className="hover:text-foreground transition-colors">
                            {t('nav.myPass', 'Guest Portal')}
                        </Link>
                        <Link href="/admin" className="hover:text-foreground transition-colors">
                            {t('nav.overview', 'Admin Console')}
                        </Link>
                        <Link href="/checkin" className="hover:text-foreground transition-colors">
                            {t('nav.checkinDesk', 'Gate Scanner')}
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
