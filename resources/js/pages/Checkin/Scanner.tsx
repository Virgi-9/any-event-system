import React, { useState, useCallback } from 'react';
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

import { ScanOutcome, buildOutcomesMap } from './components/scannerData';
import { ScanOutcomeCard } from './components/ScanOutcomeCard';

const QrCameraScanner = React.lazy(() =>
    import('./components/QrCameraScanner').then((m) => ({ default: m.QrCameraScanner }))
);

interface CheckinScannerProps {
    event?: { id: string; name: string; slug: string } | null;
    checkinPoints?: { id: string; name: string; location?: string }[];
}

export default function CheckinScanner({
    event,
    checkinPoints: propCheckinPoints,
}: CheckinScannerProps) {
    const { t } = useTranslation();
    const [outcome, setOutcome] = useState<ScanOutcome>('idle');
    const [scanMode, setScanMode] = useState<'camera' | 'manual'>('manual');
    const [manualQuery, setManualQuery] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [selectedPointId, setSelectedPointId] = useState<string>(
        propCheckinPoints && propCheckinPoints.length > 0 ? propCheckinPoints[0].id : ''
    );
    const [dynamicGuest, setDynamicGuest] = useState<{
        name?: string;
        category?: string;
        reference?: string;
        timestamp?: string;
    } | null>(null);

    const outcomesMap = buildOutcomesMap(dynamicGuest);

    const triggerScan = (type: ScanOutcome) => {
        setIsScanning(true);
        setDynamicGuest(null);
        setTimeout(() => {
            setIsScanning(false);
            setOutcome(type);
        }, 300);
    };

    const handleRealScan = useCallback(async (code: string) => {
        if (!code.trim() || isScanning) return;
        setIsScanning(true);
        setDynamicGuest(null);

        try {
            const csrfToken =
                (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';

            const response = await fetch('/api/checkin/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    pass_code: code.trim(),
                    checkin_point_id: selectedPointId || (propCheckinPoints && propCheckinPoints.length > 0 ? propCheckinPoints[0].id : null),
                }),
            });

            const data = await response.json();
            setIsScanning(false);

            if (data.status) {
                setOutcome(data.status as ScanOutcome);
                if (data.participant) {
                    setDynamicGuest({
                        name: data.participant.name,
                        category: data.participant.category,
                        reference: data.participant.registrationNumber,
                        timestamp: 'Just now',
                    });
                }
            } else {
                setOutcome('invalid_pass');
            }
        } catch (err) {
            setIsScanning(false);
            setOutcome('unverified');
        }
    }, [selectedPointId, propCheckinPoints, isScanning]);

    const currentResult = outcomesMap[outcome];
    const currentPointName =
        propCheckinPoints?.find((p) => p.id === selectedPointId)?.name || 'Gate A - Main Hall Arrival';

    return (
        <StaffLayout title={t('nav.checkinDesk', 'Scanner Terminal')} pointName={currentPointName}>
            <Head title="Staff Pass Scanner" />

            {/* Checkin Point Selector if available */}
            {propCheckinPoints && propCheckinPoints.length > 0 && (
                <div className="mb-3 flex items-center justify-between gap-2">
                    <select
                        value={selectedPointId}
                        onChange={(e) => setSelectedPointId(e.target.value)}
                        className="flex-1 h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px]"
                    >
                        {propCheckinPoints.map((cp) => (
                            <option key={cp.id} value={cp.id}>
                                {cp.name} {cp.location ? `(${cp.location})` : ''}
                            </option>
                        ))}
                    </select>

                    {selectedPointId && (
                        <a
                            href={`/checkin/${selectedPointId}/print`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-9 px-2.5 rounded-md border border-border bg-secondary hover:bg-secondary/80 text-xs text-secondary-foreground flex items-center shrink-0 font-medium min-h-[44px]"
                            title="Cetak Daftar Hadir"
                        >
                            Cetak Hadir
                        </a>
                    )}
                </div>
            )}

            <div className="flex rounded-lg border border-border bg-muted/40 p-1 mb-3">
                <button
                    type="button"
                    onClick={() => setScanMode('camera')}
                    className={`flex-1 min-h-[44px] text-xs font-semibold rounded-md transition-colors ${
                        scanMode === 'camera'
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    Kamera Scanner
                </button>
                <button
                    type="button"
                    onClick={() => setScanMode('manual')}
                    className={`flex-1 min-h-[44px] text-xs font-semibold rounded-md transition-colors ${
                        scanMode === 'manual'
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    Pencarian Manual
                </button>
            </div>

            {scanMode === 'camera' ? (
                <div className="mb-4">
                    <React.Suspense
                        fallback={
                            <div className="flex flex-col items-center justify-center p-8 text-xs text-muted-foreground">
                                <RefreshCw className="h-6 w-6 animate-spin text-primary mb-2" />
                                Memuat kamera pemindai...
                            </div>
                        }
                    >
                        <QrCameraScanner
                            onScan={(code) => handleRealScan(code)}
                            onSwitchToManual={() => setScanMode('manual')}
                        />
                    </React.Suspense>
                </div>
            ) : (
                <div className="relative aspect-square w-full rounded-xl border border-border bg-black/90 flex flex-col items-center justify-center overflow-hidden mb-4 shadow-inner">
                    <div className="relative w-48 h-48 border-2 border-dashed border-white/60 rounded-lg flex items-center justify-center">
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary -mt-1 -ml-1" />
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary -mt-1 -mr-1" />
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary -mb-1 -ml-1" />
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary -mb-1 -mr-1" />

                        {isScanning ? (
                            <RefreshCw className="h-8 w-8 text-primary animate-spin" />
                        ) : (
                            <Search className="h-8 w-8 text-white/40" />
                        )}
                    </div>

                    <p className="text-xs text-white/70 mt-4 select-none">
                        Gunakan kolom input di bawah untuk pencarian manual
                    </p>
                </div>
            )}

            <ScanOutcomeCard outcome={outcome} result={currentResult} />

            <div className="space-y-2 mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                        placeholder="Manual lookup (Pass Token or Code, e.g. PASS-...)"
                        className="pl-9"
                        touchSize
                        value={manualQuery}
                        onChange={(e) => setManualQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleRealScan(manualQuery);
                            }
                        }}
                    />
                </div>
                {manualQuery && (
                    <Button
                        variant="default"
                        size="lg"
                        className="w-full justify-center"
                        disabled={isScanning}
                        onClick={() => handleRealScan(manualQuery)}
                    >
                        <UserCheck className="mr-2 h-4 w-4" />
                        {isScanning ? 'Verifying...' : `Verify "${manualQuery}" in Database`}
                    </Button>
                )}
            </div>

            <div className="mt-auto pt-4 border-t border-border">
                <p className="text-[11px] uppercase font-semibold text-muted-foreground mb-2">
                    Test Operational Outcomes
                </p>
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="default" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('accepted')}>
                        Test Accepted
                    </Button>
                    <Button variant="secondary" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('already_checked_in')}>
                        Test Duplicate
                    </Button>
                    <Button variant="outline" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('revoked')}>
                        Test Revoked
                    </Button>
                    <Button variant="outline" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('wrong_location')}>
                        Test Wrong Gate
                    </Button>
                    <Button variant="outline" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('outside_window')}>
                        Outside Window
                    </Button>
                    <Button variant="destructive" className="min-h-[44px] text-xs font-medium" onClick={() => triggerScan('unverified')}>
                        Offline Timeout
                    </Button>
                </div>
            </div>
        </StaffLayout>
    );
}
