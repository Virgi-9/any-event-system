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
} from 'lucide-react';

interface PortalIndexProps {
    guest?: {
        name?: string;
        email?: string;
        organization?: string;
        category?: string;
        event?: string;
        client?: string;
        passCode?: string;
        reference?: string;
        isRevoked?: boolean;
    } | null;
    queriedToken?: string;
}

export default function PortalIndex({ guest, queriedToken }: PortalIndexProps) {
    const { t } = useTranslation();
    const [tokenInput, setTokenInput] = useState('');

    const handleLookup = (e: React.FormEvent) => {
        e.preventDefault();
        if (!tokenInput.trim()) return;
        router.get('/portal', { token: tokenInput.trim() }, { preserveState: false });
    };

    if (!guest) {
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
                        <h2 className="text-xl font-bold text-foreground">Portal Akses Peserta & E-Pass</h2>
                        <p className="text-xs text-muted-foreground mt-1">
                            Buka tiket pass digital dan jadwal resmi acara perusahaan Anda.
                        </p>
                    </div>

                    {queriedToken && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-xs text-destructive">
                            Tiket atau token "<strong>{queriedToken}</strong>" tidak ditemukan. Pastikan kode pass benar.
                        </div>
                    )}

                    <form onSubmit={handleLookup} className="space-y-3 pt-2 text-left">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">
                                Masukkan Kode Pass / Referensi Tiket:
                            </label>
                            <Input
                                placeholder="Contoh: PASS-ABC12345 atau EP-..."
                                value={tokenInput}
                                onChange={(e) => setTokenInput(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="w-full justify-center">
                            <Search className="mr-2 h-4 w-4" />
                            Buka E-Pass Saya
                        </Button>
                    </form>

                    <p className="text-[11px] text-muted-foreground pt-2 border-t border-border">
                        Kode pass didapatkan setelah nama Anda didaftarkan atau diimpor oleh panitia event.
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
            <Head title={`E-Pass — ${guest.name}`} />

            <Card className="overflow-hidden border border-border shadow-md max-w-lg mx-auto">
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
                            Registration Ref: <span className="font-mono text-foreground font-semibold">{guest.reference || '—'}</span>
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

            <div className="max-w-lg mx-auto mt-4 text-center">
                <Button variant="ghost" size="sm" onClick={() => router.get('/portal')}>
                    Cari Tiket Lain
                </Button>
            </div>
        </ParticipantLayout>
    );
}
