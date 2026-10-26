import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
    Calendar,
    MapPin,
    QrCode,
    Clock,
    Trophy,
    Layers,
} from 'lucide-react';

interface Activity {
    id: number;
    title: string;
    venue: string | null;
    speaker: string | null;
    starts_at: string | null;
    ends_at: string | null;
}

interface Competition {
    id: number;
    name: string;
    game_label: string;
    model: string;
    status: string;
}

interface EventData {
    name: string;
    slug: string;
    status: string;
    location: string | null;
    description: string | null;
    start_date: string | null;
    end_date: string | null;
}

interface LandingProps {
    event: EventData | null;
    activities?: Activity[];
    competitions?: Competition[];
}

/** Format ISO string ke "HH:mm WIB" tanpa library */
function fmtTime(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    }) + ' WIB';
}

/** Format ISO string ke "d MMM yyyy" */
function fmtDate(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    });
}

/** Singkat venue agar tidak terlalu panjang */
function truncateVenue(venue: string | null, max = 36): string {
    if (!venue) return '';
    return venue.length > max ? venue.slice(0, max) + '...' : venue;
}

const STATUS_LABEL: Record<string, string> = {
    ready: 'Segera Dimulai',
    live: 'BERLANGSUNG',
    completed: 'Selesai',
    setup: 'Persiapan',
};

const MODEL_LABEL: Record<string, string> = {
    head_to_head: 'Head-to-Head',
    multi_entrant_lobby: 'Multi Entrant',
    ranked_performance: 'Ranked',
};

export default function PublicLanding({
    event,
    activities = [],
    competitions = [],
}: LandingProps) {
    const { t } = useTranslation();
    const isLive = event?.status === 'live';

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Head title={event ? event.name : t('landing.noEvent', 'Tidak Ada Event Aktif')} />

            {/* Header */}
            <header className="sticky top-0 z-40 w-full border-b border-border bg-card/95 backdrop-blur-xs">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-[9px] shrink-0">
                            EMS
                        </div>
                        <span className="font-semibold text-sm tracking-tight truncate max-w-[160px] sm:max-w-none">
                            {event ? event.name : 'Event Management System Adaro-Alamtri'}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href="/portal">
                            <Button variant="default" size="sm" className="hidden sm:inline-flex">
                                <QrCode className="mr-1.5 h-3.5 w-3.5" />
                                {t('nav.myPass', 'Tiket Saya')}
                            </Button>
                        </Link>
                        <LanguageToggle />
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {event ? (
                    <>
                        {/* Hero: Info Event */}
                        <section className="border-b border-border py-10 sm:py-14 bg-muted/20">
                            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                    <div className="space-y-3 max-w-xl">
                                        <Badge
                                            variant={isLive ? 'primary' : 'secondary'}
                                        >
                                            {isLive ? '● LIVE' : STATUS_LABEL[event.status] ?? event.status}
                                        </Badge>
                                        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                                            {event.name}
                                        </h1>
                                        {event.description && (
                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                {event.description}
                                            </p>
                                        )}
                                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground pt-1">
                                            {(event.start_date || event.end_date) && (
                                                <span className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 shrink-0 text-foreground" />
                                                    {fmtDate(event.start_date)}
                                                    {event.end_date && event.end_date !== event.start_date
                                                        ? ` s.d. ${fmtDate(event.end_date)}`
                                                        : ''}
                                                </span>
                                            )}
                                            {event.location && (
                                                <span className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-foreground" />
                                                    {event.location}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-row sm:flex-col gap-2 shrink-0">
                                        <Link href="/portal" className="flex-1 sm:flex-none">
                                            <Button variant="default" size="default" className="w-full justify-center">
                                                <QrCode className="mr-2 h-4 w-4" />
                                                {t('landing.openPass', 'Buka Tiket Digital')}
                                            </Button>
                                        </Link>
                                        {activities.length > 0 && (
                                            <a href="#jadwal" className="flex-1 sm:flex-none">
                                                <Button variant="outline" size="default" className="w-full justify-center">
                                                    {t('landing.browseSchedule', 'Lihat Jadwal')}
                                                </Button>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Jadwal Pertandingan */}
                        {activities.length > 0 && (
                            <section id="jadwal" className="py-10 sm:py-14 border-b border-border">
                                <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
                                    <div className="flex items-end justify-between border-b border-border pb-3">
                                        <div>
                                            <h2 className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2">
                                                <Layers className="h-4 w-4 text-primary" />
                                                {t('landing.scheduleTitle', 'Jadwal Kegiatan')}
                                            </h2>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {t('landing.scheduleSubtitle', 'Waktu ditampilkan dalam WIB (UTC+7).')}
                                            </p>
                                        </div>
                                        <span className="text-xs font-mono text-muted-foreground">
                                            {activities.length} sesi
                                        </span>
                                    </div>

                                    <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                                        {activities.map((act) => (
                                            <div
                                                key={act.id}
                                                className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3 bg-card hover:bg-muted/30 transition-colors"
                                            >
                                                {/* Waktu */}
                                                <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground shrink-0 w-28">
                                                    <Clock className="h-3 w-3 shrink-0" />
                                                    <span>{fmtTime(act.starts_at)}</span>
                                                </div>

                                                {/* Judul + Venue */}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-foreground leading-snug truncate">
                                                        {act.title}
                                                    </p>
                                                    {act.venue && (
                                                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                                                            <MapPin className="h-3 w-3 shrink-0" />
                                                            {truncateVenue(act.venue)}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Speaker/Wasit */}
                                                {act.speaker && (
                                                    <span className="text-[11px] text-muted-foreground shrink-0 hidden sm:block">
                                                        {act.speaker}
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* Kompetisi */}
                        {competitions.length > 0 && (
                            <section className="py-10 sm:py-14 bg-muted/10">
                                <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
                                    <div className="flex items-end justify-between border-b border-border pb-3">
                                        <div>
                                            <h2 className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2">
                                                <Trophy className="h-4 w-4 text-primary" />
                                                {t('landing.arenaTitle', 'Cabang Kompetisi')}
                                            </h2>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {t('landing.arenaSubtitle', 'Hasil pertandingan resmi tersedia setelah dikonfirmasi wasit.')}
                                            </p>
                                        </div>
                                        <span className="text-xs font-mono text-muted-foreground">
                                            {competitions.length} cabang
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {competitions.map((comp) => (
                                            <Card key={comp.id} className="border-border">
                                                <CardContent className="p-4 flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-foreground leading-snug">
                                                            {comp.game_label}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                                            {comp.name}
                                                        </p>
                                                        <p className="text-[11px] text-muted-foreground mt-1">
                                                            {MODEL_LABEL[comp.model] ?? comp.model}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant={comp.status === 'live' ? 'primary' : 'secondary'}
                                                        className="shrink-0 mt-0.5"
                                                    >
                                                        {STATUS_LABEL[comp.status] ?? comp.status}
                                                    </Badge>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>

                                    <p className="text-xs text-muted-foreground pt-1">
                                        {t('landing.arenaPrivacy', 'Identitas peserta, kontak, dan data lokasi bersifat rahasia. Hanya hasil resmi yang ditampilkan di halaman ini.')}
                                    </p>
                                </div>
                            </section>
                        )}

                        {/* Akses Pass */}
                        <section className="py-10 sm:py-14 border-t border-border">
                            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                                <div className="rounded-xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div>
                                        <h3 className="text-base font-bold text-foreground">
                                            {t('landing.accessCardTitle', 'Akses Tiket Digital')}
                                        </h3>
                                        <p className="text-sm text-muted-foreground mt-1 max-w-md">
                                            {t('landing.accessCardDesc', 'Tunjukkan tiket digital Anda di pintu masuk. Tidak ada data kontak yang tercetak di QR badge.')}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2 shrink-0">
                                        <Link href="/portal">
                                            <Button variant="default" size="default">
                                                <QrCode className="mr-2 h-4 w-4" />
                                                {t('landing.viewMyPass', 'Buka Tiket Saya')}
                                            </Button>
                                        </Link>
                                        <Link href="/checkin">
                                            <Button variant="outline" size="default">
                                                {t('landing.staffTerminal', 'Terminal Staf')}
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                ) : (
                    /* State: tidak ada event aktif */
                    <section className="flex-1 flex items-center justify-center py-20 px-4">
                        <div className="text-center max-w-sm space-y-3">
                            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto">
                                <Calendar className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <h2 className="text-lg font-bold text-foreground">
                                {t('landing.noEvent', 'Belum Ada Event Aktif')}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {t('landing.noEventDesc', 'Informasi event akan ditampilkan di sini setelah event dipublikasikan oleh tim operasional.')}
                            </p>
                        </div>
                    </section>
                )}
            </main>

            <footer className="border-t border-border py-6 bg-card text-xs text-muted-foreground">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p>{t('landing.footerRights', '© 2026 Event Management System Adaro-Alamtri. Internal Operations Platform.')}</p>
                    <div className="flex items-center gap-4">
                        <Link href="/portal" className="hover:text-foreground transition-colors">
                            {t('nav.myPass', 'Portal Tamu')}
                        </Link>
                        <Link href="/admin" className="hover:text-foreground transition-colors">
                            {t('nav.overview', 'Admin')}
                        </Link>
                        <Link href="/checkin" className="hover:text-foreground transition-colors">
                            {t('nav.checkinDesk', 'Scanner')}
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
