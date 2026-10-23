import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/lib/i18n';
import { ScanResultData, ScanOutcome } from './scannerData';
import {
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Clock,
    ShieldAlert,
    RefreshCw,
} from 'lucide-react';

interface ScanOutcomeCardProps {
    outcome: ScanOutcome;
    result: ScanResultData;
}

export function ScanOutcomeCard({ outcome, result }: ScanOutcomeCardProps) {
    const { t } = useTranslation();

    if (outcome === 'idle') return null;

    return (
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
                            {t(result.titleKey, result.defaultTitle)}
                        </h2>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        {t(result.descKey, result.defaultDesc)}
                    </p>

                    {result.guestName && (
                        <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                            <div>
                                <p className="font-semibold text-sm">{result.guestName}</p>
                                <p className="text-muted-foreground font-mono">{result.reference}</p>
                            </div>
                            {result.category && (
                                <Badge variant="secondary">{result.category}</Badge>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
