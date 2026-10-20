import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { StaffLayout } from '@/layouts/StaffLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { useTranslation } from '@/lib/i18n';
import {
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Clock,
    ShieldAlert,
    Search,
    Camera,
    RefreshCw,
    UserCheck,
} from 'lucide-react';

type ScanOutcome =
    | 'idle'
    | 'accepted'
    | 'already_checked_in'
    | 'cancelled'
    | 'wrong_location'
    | 'revoked'
    | 'outside_window'
    | 'invalid_pass'
    | 'unverified';

interface ScanResultData {
    outcome: ScanOutcome;
    titleKey: string;
    descKey: string;
    defaultTitle: string;
    defaultDesc: string;
    guestName?: string;
    category?: string;
    reference?: string;
    timestamp?: string;
}

export default function CheckinScanner() {
    const { t } = useTranslation();
    const [outcome, setOutcome] = useState<ScanOutcome>('idle');
    const [manualQuery, setManualQuery] = useState('');
    const [isScanning, setIsScanning] = useState(false);

    const outcomesMap: Record<ScanOutcome, ScanResultData> = {
        idle: { outcome: 'idle', titleKey: '', descKey: '', defaultTitle: '', defaultDesc: '' },
        accepted: {
            outcome: 'accepted',
            titleKey: 'scan.acceptedTitle',
            descKey: 'scan.acceptedDesc',
            defaultTitle: 'Accepted',
            defaultDesc: 'Check-in recorded idempotently.',
            guestName: 'Budi Santoso',
            category: 'VIP - Keynote Speaker',
            reference: 'EP-GUEST-1001',
            timestamp: 'Just now (Gate A)',
        },
        already_checked_in: {
            outcome: 'already_checked_in',
            titleKey: 'scan.alreadyTitle',
            descKey: 'scan.alreadyDesc',
            defaultTitle: 'Already Checked In',
            defaultDesc: 'First attendance was already recorded.',
            guestName: 'Budi Santoso',
            category: 'VIP',
            reference: 'EP-GUEST-1001',
            timestamp: '08:45 WIB',
        },
        cancelled: {
            outcome: 'cancelled',
            titleKey: 'scan.cancelledTitle',
            descKey: 'scan.cancelledDesc',
            defaultTitle: 'Registration Cancelled',
            defaultDesc: 'This guest registration was cancelled. Entry denied.',
            guestName: 'Jonathan Miller',
            category: 'Competitor',
            reference: 'EP-GUEST-1006',
        },
        wrong_location: {
            outcome: 'wrong_location',
            titleKey: 'scan.wrongLocationTitle',
            descKey: 'scan.wrongLocationDesc',
            defaultTitle: 'Wrong Location / Activity',
            defaultDesc: 'Pass is valid for Stage B Hall, not Arrival Desk.',
            guestName: 'Dewi Lestari',
            category: 'Regular',
        },
        revoked: {
            outcome: 'revoked',
            titleKey: 'scan.revokedTitle',
            descKey: 'scan.revokedDesc',
            defaultTitle: 'Pass Revoked / Expired',
            defaultDesc: 'Credential was superseded by an operator. Request reissue.',
        },
        outside_window: {
            outcome: 'outside_window',
            titleKey: 'scan.outsideWindowTitle',
            descKey: 'scan.outsideWindowDesc',
            defaultTitle: 'Outside Access Window',
            defaultDesc: 'Current time is outside session interval.',
        },
        invalid_pass: {
            outcome: 'invalid_pass',
            titleKey: 'scan.invalidTitle',
            descKey: 'scan.invalidDesc',
            defaultTitle: 'Invalid Pass Token',
            defaultDesc: 'QR payload does not match any recognized event pass credential.',
        },
        unverified: {
            outcome: 'unverified',
            titleKey: 'scan.unverifiedTitle',
            descKey: 'scan.unverifiedDesc',
            defaultTitle: 'Not Verified — Retry',
            defaultDesc: 'Connection timed out. Never cached as success. Please retry when connected.',
        },
    };

    const triggerScan = (type: ScanOutcome) => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            setOutcome(type);
        }, 500);
    };

    const currentResult = outcomesMap[outcome];

    return (
        <StaffLayout title={t('nav.checkinDesk', 'Scanner Terminal')} pointName="Gate A - Main Hall Arrival">
            <Head title="Staff Pass Scanner" />

            <div className="relative aspect-square w-full rounded-xl border border-border bg-black/90 flex flex-col items-center justify-center overflow-hidden mb-4 shadow-inner">
                <div className="relative w-48 h-48 border-2 border-dashed border-white/60 rounded-lg flex items-center justify-center">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary -mt-1 -ml-1" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary -mt-1 -mr-1" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary -mb-1 -ml-1" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary -mb-1 -mr-1" />

                    {isScanning ? (
                        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
                    ) : (
                        <Camera className="h-8 w-8 text-white/40" />
                    )}
                </div>

                <p className="text-xs text-white/70 mt-4 select-none">
                    Point camera at participant QR pass
                </p>
            </div>

            {outcome !== 'idle' && (
                <div className="mb-4">
                    <Card
                        className={`p-4 border ${
                            outcome === 'accepted'
                                ? 'border-primary/50 bg-primary/10'
                                : outcome === 'revoked' || outcome === 'cancelled' || outcome === 'invalid_pass'
                                ? 'border-destructive/40 bg-destructive/10'
                                : 'border-border bg-card'
                        }`}
                    >
                        <CardContent className="p-0 space-y-2">
                            <div className="flex items-center gap-2">
                                {outcome === 'accepted' && (
                                    <CheckCircle2 className="h-6 w-6 text-foreground" />
                                )}
                                {outcome === 'already_checked_in' && (
                                    <AlertTriangle className="h-6 w-6 text-muted-foreground" />
                                )}
                                {(outcome === 'cancelled' || outcome === 'revoked') && (
                                    <XCircle className="h-6 w-6 text-destructive" />
                                )}
                                {outcome === 'outside_window' && (
                                    <Clock className="h-6 w-6 text-muted-foreground" />
                                )}
                                {outcome === 'invalid_pass' && (
                                    <ShieldAlert className="h-6 w-6 text-destructive" />
                                )}
                                {outcome === 'unverified' && (
                                    <RefreshCw className="h-6 w-6 text-muted-foreground" />
                                )}

                                <h2 className="text-xl font-bold tracking-tight">
                                    {t(currentResult.titleKey, currentResult.defaultTitle)}
                                </h2>
                            </div>

                            <p className="text-xs text-muted-foreground">
                                {t(currentResult.descKey, currentResult.defaultDesc)}
                            </p>

                            {currentResult.guestName && (
                                <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                                    <div>
                                        <p className="font-semibold text-sm">{currentResult.guestName}</p>
                                        <p className="text-muted-foreground font-mono">{currentResult.reference}</p>
                                    </div>
                                    {currentResult.category && (
                                        <Badge variant="secondary">{currentResult.category}</Badge>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="space-y-2 mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                        placeholder="Manual lookup (Name or EP-GUEST-...)"
                        className="pl-9"
                        touchSize
                        value={manualQuery}
                        onChange={(e) => setManualQuery(e.target.value)}
                    />
                </div>
                {manualQuery && (
                    <Button
                        variant="secondary"
                        size="lg"
                        className="w-full justify-center"
                        onClick={() => triggerScan('accepted')}
                    >
                        <UserCheck className="mr-2 h-4 w-4" />
                        {t('action.verify', 'Verify')} "{manualQuery}"
                    </Button>
                )}
            </div>

            <div className="mt-auto pt-4 border-t border-border">
                <p className="text-[11px] uppercase font-semibold text-muted-foreground mb-2">
                    Test Operational Outcomes
                </p>
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="default" className="h-10 text-xs font-medium" onClick={() => triggerScan('accepted')}>
                        Test Accepted
                    </Button>
                    <Button variant="secondary" className="h-10 text-xs font-medium" onClick={() => triggerScan('already_checked_in')}>
                        Test Duplicate
                    </Button>
                    <Button variant="outline" className="h-10 text-xs font-medium" onClick={() => triggerScan('revoked')}>
                        Test Revoked
                    </Button>
                    <Button variant="outline" className="h-10 text-xs font-medium" onClick={() => triggerScan('wrong_location')}>
                        Test Wrong Gate
                    </Button>
                    <Button variant="outline" className="h-10 text-xs font-medium" onClick={() => triggerScan('outside_window')}>
                        Outside Window
                    </Button>
                    <Button variant="destructive" className="h-10 text-xs font-medium" onClick={() => triggerScan('unverified')}>
                        Offline Timeout
                    </Button>
                </div>
            </div>
        </StaffLayout>
    );
}
