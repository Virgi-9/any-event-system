import React from 'react';
import QRCode from 'react-qr-code';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2 } from 'lucide-react';

export interface PortalGuestData {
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
}

export function PortalPassCard({ guest }: { guest: PortalGuestData }) {
    const eventTitle = guest.event || 'Event Operasional';
    const clientTitle = guest.client || 'Perusahaan Penyelenggara';

    return (
        <Card className="overflow-hidden border border-border shadow-md">
            <div className="bg-primary p-4 sm:p-6 text-primary-foreground flex flex-col items-center text-center">
                <p className="text-[11px] font-semibold uppercase tracking-widest opacity-90 mb-1">
                    {clientTitle} · {eventTitle}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold font-sans break-words max-w-full px-2">{guest.name}</h2>
                <p className="text-sm opacity-90 mt-0.5">{guest.organization || 'Independent Delegate'}</p>
                <div className="mt-3">
                    <span className="px-3 py-1 rounded-sm text-xs font-semibold bg-primary-foreground/15 border border-primary-foreground/30 text-primary-foreground">
                        {guest.category || 'Peserta'}
                    </span>
                </div>
            </div>

            <CardContent className="p-4 sm:p-6 flex flex-col items-center text-center space-y-4">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-border/80 shadow-md inline-flex flex-col items-center max-w-full">
                    <div className="p-2 bg-white rounded-xl">
                        <QRCode
                            value={guest.passCode || guest.reference || 'INVALID'}
                            size={180}
                            style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                            viewBox="0 0 256 256"
                        />
                    </div>
                    <div className="mt-3 px-3 py-1 bg-zinc-100 rounded-md border border-zinc-200">
                        <p className="font-mono text-xs font-bold text-zinc-800 tracking-widest select-all">
                            {guest.passCode || guest.reference}
                        </p>
                    </div>
                </div>

                <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                        Referensi Pendaftaran: <span className="font-mono text-foreground font-semibold">{guest.reference || '-'}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground max-w-sm">
                        E-Pass resmi acara. QR code memuat kredensial pass terenkripsi.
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
    );
}
