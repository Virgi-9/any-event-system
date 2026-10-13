import React from 'react';
import { Head } from '@inertiajs/react';
import { ParticipantLayout } from '@/layouts/ParticipantLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/lib/i18n';
import {
    CheckCircle2,
    Calendar,
    MapPin,
    QrCode,
    Hotel,
    Bus,
} from 'lucide-react';

export default function PortalIndex() {
    const { t } = useTranslation();

    return (
        <ParticipantLayout
            eventName="Global Tech Summit 2026"
            guestName="Budi Santoso"
        >
            <Head title={t('portal.title', 'Guest Event Pass & Itinerary')} />

            <Card className="overflow-hidden border border-border shadow-md">
                <div className="bg-primary p-6 text-primary-foreground flex flex-col items-center text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest opacity-90 mb-1">
                        {t('portal.badgeType', 'Official Event Pass')}
                    </p>
                    <h2 className="text-2xl font-bold font-sans">Budi Santoso</h2>
                    <p className="text-sm opacity-90">Nusantara Cloud Tech</p>
                    <div className="mt-3">
                        <span className="px-3 py-1 rounded-sm text-xs font-semibold bg-primary-foreground/15 border border-primary-foreground/30 text-primary-foreground">
                            VIP · Keynote Speaker
                        </span>
                    </div>
                </div>

                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                    <div className="bg-white p-4 rounded-xl border border-border/80 shadow-xs inline-flex flex-col items-center">
                        <div className="w-48 h-48 bg-white flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-lg p-2">
                            <QrCode className="w-36 h-36 text-black" />
                            <p className="font-mono text-[10px] text-gray-800 tracking-wider mt-1">
                                EP-PASS-9921-X4
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">
                            Reference: <span className="font-mono text-foreground font-medium">EP-GUEST-1001</span>
                        </p>
                        <p className="text-[11px] text-muted-foreground max-w-sm">
                            {t('portal.securityNotice', 'Confidential Event Pass. QR code contains only a secure pass identifier. Never share in public groups.')}
                        </p>
                    </div>

                    <div className="w-full pt-4 border-t border-border flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Attendance Status:</span>
                        <Badge variant="neutral" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                            {t('status.checkedIn', 'Checked In')} (08:45 WIB)
                        </Badge>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {t('portal.itinerary', 'My Sessions & Itinerary')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="p-3.5 rounded-lg border border-border bg-card space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-muted-foreground">09:00 - 10:30 WIB</span>
                            <Badge variant="primary">Speaker</Badge>
                        </div>
                        <h4 className="font-semibold text-sm">Opening Keynote: Cloud Resiliency in 2026</h4>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>Plenary Hall (Room A)</span>
                        </div>
                    </div>

                    <div className="p-3.5 rounded-lg border border-border bg-card space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-muted-foreground">14:00 - 16:00 WIB</span>
                            <Badge variant="neutral">Enrolled</Badge>
                        </div>
                        <h4 className="font-semibold text-sm">Executive Panel: AI Infrastructure Economics</h4>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>Conference Suite 2</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">
                        {t('portal.logistics', 'Travel & Logistics Details')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                    <div className="flex items-start gap-3 p-3 rounded-md border border-border bg-muted/20">
                        <Hotel className="h-4 w-4 text-foreground mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                            <p className="font-semibold text-sm">Grand Hyatt Hotel</p>
                            <p className="text-muted-foreground">Room: Suite 401 (Executive Single)</p>
                            <p className="text-muted-foreground">Check-in: 14 Oct 2026 · Check-out: 16 Oct 2026</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-md border border-border bg-muted/20">
                        <Bus className="h-4 w-4 text-foreground mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                            <p className="font-semibold text-sm">Dedicated VIP Shuttle</p>
                            <p className="text-muted-foreground">Run: Airport T3 ➔ Grand Hyatt Hotel</p>
                            <p className="text-muted-foreground">Departure: 10:30 UTC+7</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </ParticipantLayout>
    );
}
