import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { ParticipantLayout } from '@/layouts/ParticipantLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/lib/i18n';
import {
    CheckCircle2,
    Calendar,
    MapPin,
    QrCode,
    Search,
    ShieldAlert,
    Building2,
    LogOut,
    Check,
    X,
} from 'lucide-react';
import { PortalPassCard, PortalGuestData } from './components/PortalPassCard';

interface EnrolledActivity {
    id: string;
    title: string;
    timeRange: string;
    venue: string;
    kind: string;
    status: string;
}

interface RoomAssignmentInfo {
    roomNumber: string;
    propertyName: string;
    checkinDate: string;
    checkoutDate: string;
}

interface PortalIndexProps {
    guest?: PortalGuestData | null;
    isAuthenticated?: boolean;
    enrolledActivities?: EnrolledActivity[];
    roomAssignment?: RoomAssignmentInfo | null;
}

export default function PortalIndex({
    guest,
    isAuthenticated = false,
    enrolledActivities = [],
    roomAssignment = null,
}: PortalIndexProps) {
    const { t } = useTranslation();
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const [tokenInput, setTokenInput] = useState('');
    const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);

    const handleRedeem = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = tokenInput.trim();
        if (!trimmed) return;
        router.get('/portal/redeem', { token: trimmed }, { preserveState: false });
    };

    const handleRsvp = (status: 'accepted' | 'declined') => {
        setIsSubmittingRsvp(true);
        router.post('/portal/rsvp', { rsvp_status: status }, {
            preserveScroll: true,
            onFinish: () => setIsSubmittingRsvp(false),
        });
    };

    const handleLogout = () => {
        router.post('/portal/logout');
    };

    if (!guest || !isAuthenticated) {
        return (
            <ParticipantLayout
                eventName="Portal Akses Peserta"
                guestName="Guest Portal"
            >
                <Head title="Akses E-Pass Peserta" />

                <Card className="max-w-md mx-auto p-6 text-center border shadow-md space-y-4">
                    <div className="p-3 bg-primary/10 rounded-full w-14 h-14 mx-auto flex items-center justify-center text-primary">
                        <QrCode className="h-8 w-8" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-foreground">Portal Akses Peserta</h2>
                        <p className="text-xs text-muted-foreground mt-1">
                            Akses e-Pass dan konfirmasi kehadiran menggunakan tautan resmi token Anda.
                        </p>
                    </div>

                    {flash?.error && (
                        <div className="p-3 text-xs rounded-md bg-destructive/10 text-destructive border border-destructive/20 flex items-center gap-2 text-left">
                            <ShieldAlert className="h-4 w-4 shrink-0" />
                            <span>{flash.error}</span>
                        </div>
                    )}

                    {flash?.success && (
                        <div className="p-3 text-xs rounded-md bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-2 text-left">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{flash.success}</span>
                        </div>
                    )}

                    <form onSubmit={handleRedeem} className="space-y-3 pt-2 text-left">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                                Masukkan Token Akses Portal:
                            </label>
                            <Input
                                placeholder="Masukkan token akses dari email/undangan"
                                value={tokenInput}
                                onChange={(e) => setTokenInput(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="w-full justify-center">
                            <Search className="mr-2 h-4 w-4" />
                            Verifikasi Sesi Portal
                        </Button>
                    </form>

                    <p className="text-[11px] text-muted-foreground pt-2 border-t border-border">
                        Tautan login portal bersifat privat dan hanya dapat diakses melalui token sesi yang sah.
                    </p>
                </Card>
            </ParticipantLayout>
        );
    }

    const eventTitle = guest.event || 'Event Operasional';
    const clientTitle = guest.client || 'Perusahaan Penyelenggara';

    const isAttending = guest?.rsvpStatus === 'attending' || guest?.rsvpStatus === 'accepted';

    return (
        <ParticipantLayout
            eventName={`${eventTitle} · ${clientTitle}`}
            guestName={guest.name || 'Peserta'}
        >
            <Head title={`E-Pass: ${guest.name}`} />

            <div className="max-w-lg mx-auto space-y-4">
                {flash?.error && (
                    <div className="p-3 text-xs rounded-md bg-destructive/10 text-destructive border border-destructive/20 flex items-center gap-2 text-left">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                )}

                {flash?.success && (
                    <div className="p-3 text-xs rounded-md bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-2 text-left">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                <PortalPassCard guest={guest} />

                {/* RSVP Card */}
                <Card className="p-5 border shadow-sm">
                    <CardHeader className="p-0 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center justify-between">
                            <span>Konfirmasi Kehadiran (RSVP)</span>
                            <Badge variant={isAttending ? 'primary' : (guest.rsvpStatus === 'declined' ? 'outline' : 'secondary')}>
                                {isAttending ? 'Hadir' : (guest.rsvpStatus === 'declined' ? 'Tidak Hadir' : 'Menunggu Konfirmasi')}
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <p className="text-xs text-muted-foreground mb-3">
                        Pastikan untuk mengonfirmasi kehadiran Anda agar slot dan fasilitas acara dapat disiapkan panitia.
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant={isAttending ? 'default' : 'outline'}
                            size="sm"
                            className="flex-1 gap-1"
                            disabled={isSubmittingRsvp}
                            onClick={() => handleRsvp('accepted')}
                        >
                            <Check className="h-3.5 w-3.5" />
                            Saya Hadir
                        </Button>
                        <Button
                            variant={guest.rsvpStatus === 'declined' ? 'secondary' : 'outline'}
                            size="sm"
                            className="flex-1 gap-1"
                            disabled={isSubmittingRsvp}
                            onClick={() => handleRsvp('declined')}
                        >
                            <X className="h-3.5 w-3.5" />
                            Tidak Dapat Hadir
                        </Button>
                    </div>
                </Card>

                {/* Sesi & Agenda Terdaftar */}
                <Card className="p-5 border shadow-sm space-y-3">
                    <CardHeader className="p-0 pb-1">
                        <CardTitle className="text-sm font-bold flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-primary" />
                                Agenda & Sesi Kegiatan
                            </span>
                            <Badge variant="outline">{enrolledActivities.length} Terdaftar</Badge>
                        </CardTitle>
                    </CardHeader>
                    {enrolledActivities.length === 0 ? (
                        <p className="text-xs text-muted-foreground py-2 border rounded-md border-dashed text-center">
                            Belum ada jadwal sesi khusus yang ditugaskan ke tiket Anda.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {enrolledActivities.map((act) => (
                                <div key={act.id} className="p-2.5 rounded-lg border bg-muted/30 text-xs space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-foreground">{act.title}</span>
                                        <Badge variant="secondary">{act.kind}</Badge>
                                    </div>
                                    <div className="flex items-center gap-3 text-muted-foreground text-[11px]">
                                        <span>{act.timeRange}</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />
                                            {act.venue}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Informasi Fasilitas & Akomodasi (Jika ada) */}
                {roomAssignment && (
                    <Card className="p-5 border shadow-sm space-y-2">
                        <CardHeader className="p-0 pb-1">
                            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                                <Building2 className="h-4 w-4 text-primary" />
                                Informasi Kamar & Akomodasi
                            </CardTitle>
                        </CardHeader>
                        <div className="p-3 rounded-lg border bg-muted/30 flex items-center justify-between text-xs">
                            <div>
                                <p className="font-semibold text-foreground">{roomAssignment.propertyName}</p>
                                <p className="text-muted-foreground text-[11px]">
                                    Check-in: {roomAssignment.checkinDate} | Check-out: {roomAssignment.checkoutDate}
                                </p>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] text-muted-foreground uppercase font-bold">Kamar</span>
                                <p className="text-sm font-mono font-bold text-primary">{roomAssignment.roomNumber}</p>
                            </div>
                        </div>
                    </Card>
                )}

                <div className="text-center pt-2">
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs text-muted-foreground gap-1">
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar dari Portal
                    </Button>
                </div>
            </div>
        </ParticipantLayout>
    );
}
