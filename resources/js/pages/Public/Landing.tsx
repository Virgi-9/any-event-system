import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { Calendar, MapPin, QrCode, Clock, Trophy, Radio, ArrowRight } from 'lucide-react';
import { MatchSpotlight, type FeaturedMatch } from '@/components/MatchSpotlight';

interface Activity { id: number; title: string; venue: string | null; speaker: string | null; starts_at: string | null; ends_at: string | null; }
interface Competition { id: number; name: string; game_label: string; model: string; status: string; }
interface EventData { name: string; slug: string; status: string; location: string | null; description: string | null; start_date: string | null; end_date: string | null; }

interface LandingProps {
    event: EventData | null;
    activities?: Activity[];
    competitions?: Competition[];
    featuredMatches?: FeaturedMatch[];
}

function fmtTime(iso: string | null): string {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';
}

function fmtDate(iso: string | null): string {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
}

const STATUS_LABEL: Record<string, string> = { ready: 'Segera Dimulai', live: 'LIVE EVENT', completed: 'Selesai', setup: 'Persiapan' };
const MODEL_LABEL: Record<string, string> = { head_to_head: 'Head-to-Head', multi_entrant_lobby: 'Multi Entrant', ranked_performance: 'Ranked' };

export default function PublicLanding({ event, activities = [], competitions = [], featuredMatches = [] }: LandingProps) {
    const { t } = useTranslation();
    const { currentEvent } = usePage<{
        currentEvent?: { id: string; name: string; slug: string; client: string } | null;
    }>().props;
    const activeSlug = event?.slug || currentEvent?.slug;
    const eventTitle = event?.name || currentEvent?.name || 'Event Management System Adaro-Alamtri';
    const eventDesc = event?.description || t('landing.heroSubtitle', 'Sistem manajemen operasional acara internal, kompetisi olahraga, agenda sesi, dan presensi kedatangan.');

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
            <Head title={eventTitle} />

            {/* Header Navbar Utama */}
            <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-[10px] shrink-0">
                            EMS
                        </div>
                        <div className="leading-tight min-w-0">
                            <span className="font-semibold text-sm tracking-tight block truncate max-w-[140px] xs:max-w-[200px] sm:max-w-none">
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
                        <Link href="/portal" className="sm:hidden">
                            <Button variant="default" size="icon" aria-label={t('nav.myPass', 'My Pass')}>
                                <QrCode className="h-4 w-4" />
                            </Button>
                        </Link>
                        <LanguageToggle />
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="border-b border-border py-12 sm:py-16 bg-muted/20">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
                        <div className="inline-flex items-center gap-2">
                            <Badge variant="primary" icon={<Radio className="h-3 w-3 animate-pulse" />}>
                                {STATUS_LABEL[event?.status || 'live'] || t('landing.badge', 'LIVE EVENT')}
                            </Badge>
                            <span className="text-xs text-muted-foreground font-mono">Asia/Jakarta (UTC+7)</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground font-sans">
                            {eventTitle}
                        </h1>

                        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            {eventDesc}
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-muted-foreground pt-1">
                            {(event?.start_date || event?.end_date) && (
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4 text-foreground shrink-0" />
                                    <span>
                                        {fmtDate(event.start_date)}
                                        {event.end_date && event.end_date !== event.start_date ? ` - ${fmtDate(event.end_date)}` : ''}
                                    </span>
                                </div>
                            )}
                            {event?.location && (
                                <>
                                    <span className="text-border">·</span>
                                    <div className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4 text-foreground shrink-0" />
                                        <span>{event.location}</span>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link href="/portal" className="w-full sm:w-auto">
                                <Button variant="default" size="lg" className="w-full sm:w-auto justify-center">
                                    <QrCode className="mr-2 h-4 w-4" />
                                    {t('landing.openPass', 'Buka Tiket Digital')}
                                </Button>
                            </Link>
                            {activities.length > 0 ? (
                                <a href="#schedule" className="w-full sm:w-auto">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto justify-center">
                                        {t('landing.browseSchedule', 'Lihat Jadwal Kegiatan')}
                                    </Button>
                                </a>
                            ) : activeSlug ? (
                                <Link href={`/e/${activeSlug}/agenda`} className="w-full sm:w-auto">
                                    <Button variant="secondary" size="lg" className="w-full sm:w-auto justify-center">
                                        {t('landing.browseSchedule', 'Lihat Agenda Publik')}
                                    </Button>
                                </Link>
                            ) : null}
                        </div>
                    </div>
                </section>

                {/* Jadwal Kegiatan dari Database */}
                {activities.length > 0 && (
                    <section id="schedule" className="py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                                    {t('landing.scheduleTitle', 'Jadwal Kegiatan')}
                                </h2>
                                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                    {t('landing.scheduleSubtitle', 'Waktu ditampilkan dalam zona waktu acara (WIB / UTC+7).')}
                                </p>
                            </div>
                            <Badge variant="outline">{activities.length} Sesi Terjadwal</Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activities.map((act) => (
                                <Card key={act.id}>
                                    <div className="p-4 space-y-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-muted-foreground flex items-center gap-1.5">
                                                <Clock className="h-3 w-3" />
                                                {fmtTime(act.starts_at)}
                                            </span>
                                            {act.speaker && <Badge variant="secondary">{act.speaker}</Badge>}
                                        </div>
                                        <p className="text-sm font-semibold text-foreground pt-1 leading-snug">{act.title}</p>
                                        {act.venue && (
                                            <div className="flex items-center gap-1.5 pt-1 text-muted-foreground border-t border-border/50 text-[11px]">
                                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                                <span className="truncate">{act.venue}</span>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </section>
                )}

                {/* Cabang Kompetisi dari Database */}
                {competitions.length > 0 && (
                    <section className="py-12 sm:py-16 border-t border-border bg-muted/10">
                        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
                                        <Trophy className="h-5 w-5 text-primary" />
                                        {t('landing.arenaTitle', 'Cabang Kompetisi')}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                                        {t('landing.arenaSubtitle', 'Bagan pertandingan publik. Password lobi dan kontak pemain tetap rahasia.')}
                                    </p>
                                </div>
                                <Link href="/competitions" className="w-full sm:w-auto">
                                    <Button variant="ghost" className="min-h-[44px] text-xs w-full sm:w-auto justify-between sm:justify-start">
                                        {t('landing.viewFullBrackets', 'Lihat Bagan Lengkap')} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                    </Button>
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {competitions.map((comp) => (
                                    <Card key={comp.id}>
                                        <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                            <span className="font-mono font-medium">{comp.game_label}</span>
                                            <Badge variant={comp.status === 'live' ? 'primary' : 'neutral'}>
                                                {comp.status === 'live' ? 'LIVE' : STATUS_LABEL[comp.status] || comp.status}
                                            </Badge>
                                        </div>
                                        <CardContent className="p-4 space-y-1.5">
                                            <p className="text-sm font-semibold text-foreground truncate">{comp.name}</p>
                                            <p className="text-xs text-muted-foreground">Format: {MODEL_LABEL[comp.model] || comp.model}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* Cuplikan Sorotan Laga & Hasil Pertandingan */}
                {featuredMatches.length > 0 && (
                    <MatchSpotlight matches={featuredMatches} />
                )}

                {/* Akses Tiket & Verifikasi */}
                <section className="py-12 sm:py-16 border-t border-border">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">
                        <div className="rounded-xl border border-border bg-card p-4 sm:p-8 space-y-3">
                            <h3 className="text-lg font-bold text-foreground">{t('landing.accessCardTitle', 'Akses Acara & Verifikasi Tiket')}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {t('landing.accessCardDesc', 'Semua peserta terdaftar wajib menunjukkan pass acara pribadi di pemindai kedatangan (Pintu A atau Pintu B). Pass diterbitkan dengan token kriptografi khusus tujuan dan tidak menampilkan data kontak pribadi di lencana QR fisik.')}
                            </p>
                            <div className="pt-2 flex flex-col sm:flex-row gap-3">
                                <Link href="/portal" className="w-full sm:w-auto">
                                    <Button variant="default" size="default" className="w-full sm:w-auto justify-center min-h-[44px]">
                                        <QrCode className="mr-2 h-4 w-4" />
                                        {t('landing.viewMyPass', 'Lihat Tiket Saya')}
                                    </Button>
                                </Link>
                                <Link href="/checkin" className="w-full sm:w-auto">
                                    <Button variant="outline" size="default" className="w-full sm:w-auto justify-center min-h-[44px]">
                                        {t('landing.staffTerminal', 'Terminal Staf Operasional')}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-border py-8 bg-card text-xs text-muted-foreground">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-center sm:text-left">{t('landing.footerRights', '© 2026 Event Management System Adaro-Alamtri. Platform Operasional Internal.')}</p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-4">
                        <Link href="/portal" className="hover:text-foreground transition-colors min-h-[44px] flex items-center">{t('nav.myPass', 'Portal Tamu')}</Link>
                        <Link href="/admin" className="hover:text-foreground transition-colors min-h-[44px] flex items-center">{t('nav.overview', 'Admin Console')}</Link>
                        <Link href="/checkin" className="hover:text-foreground transition-colors min-h-[44px] flex items-center">{t('nav.checkinDesk', 'Meja Presensi')}</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
