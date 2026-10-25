import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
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

interface PortalIndexProps {
    guest?: {
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
        organization?: string;
        category?: string;
        event?: string;
        client?: string;
        passCode?: string;
        reference?: string;
        rsvpStatus?: string;
        attendanceStatus?: string;
        isRevoked?: boolean;
    } | null;
    isAuthenticated?: boolean;
}

export default function PortalIndex({ guest, isAuthenticated = false }: PortalIndexProps) {
    const { t } = useTranslation();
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

    return (
        <ParticipantLayout
            eventName={`${eventTitle} · ${clientTitle}`}
            guestName={guest.name || 'Peserta'}
        >
            <Head title={`E-Pass: ${guest.name}`} />

            <div className="max-w-lg mx-auto space-y-4">
                <Card className="overflow-hidden border border-border shadow-md">
                    <div className="bg-primary p-6 text-primary-foreground flex flex-col items-center text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-widest opacity-90 mb-1">
                            {clientTitle} · {eventTitle}
                        </p>
                        <h2 className="text-2xl font-bold font-sans">{guest.name}</h2>
                        <p className="text-sm opacity-90 mt-0.5">{guest.organization || 'Independent Delegate'}</p>
                        <div className="mt-3">
                            <span className="px-3 py-1 rounded-sm text-xs font-semibold bg-primary-foreground/15 border border-primary-foreground/30 text-primary-foreground">
                                {guest.category || 'Peserta'}
                            </span>
                        </div>
                    </div>

                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <div className="bg-white p-4 rounded-xl border border-border/80 shadow-xs inline-flex flex-col items-center">
                            <div className="w-48 h-48 bg-white flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-lg p-2">
                                <QrCode className="w-36 h-36 text-black" />
                                <p className="font-mono text-xs font-bold text-gray-900 tracking-wider mt-1">
                                    {guest.passCode}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Referensi Pendaftaran: <span className="font-mono text-foreground font-semibold">{guest.reference || '-'}</span>
                            </p>
                            <p className="text-[11px] text-muted-foreground max-w-sm">
                                {t('portal.securityNotice', 'Confidential Event Pass. QR code contains only a secure pass identifier. Never share in public groups.')}
                            </p>
                        </div>

                        <div className="w-full pt-4 border-t border-border flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Status Tiket:</span>
                            {guest.isRevoked ? (
                                <Badge variant="outline">Revoked / Non-Aktif</Badge>
                            ) : (
                                <Badge variant="primary" icon={<CheckCircle2 className="h-3 w-3" />}>
                                    Terdaftar & Siap Masuk
                                </Badge>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* RSVP Card */}
                <Card className="p-5 border shadow-sm">
                    <CardHeader className="p-0 pb-3">
                        <CardTitle className="text-sm font-bold flex items-center justify-between">
                            <span>Konfirmasi Kehadiran (RSVP)</span>
                            <Badge variant={guest.rsvpStatus === 'accepted' ? 'primary' : (guest.rsvpStatus === 'declined' ? 'outline' : 'secondary')}>
                                {guest.rsvpStatus === 'accepted' ? 'Hadir' : (guest.rsvpStatus === 'declined' ? 'Tidak Hadir' : 'Menunggu Konfirmasi')}
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <p className="text-xs text-muted-foreground mb-3">
                        Pastikan untuk mengonfirmasi kehadiran Anda agar slot dan fasilitas acara dapat disiapkan panitia.
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant={guest.rsvpStatus === 'accepted' ? 'default' : 'outline'}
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
