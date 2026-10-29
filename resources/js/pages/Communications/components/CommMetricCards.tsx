import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CheckCircle2, Clock, FileText, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface CommMetricCardsProps {
    totalDelivered: number;
    totalQueued: number;
    templateCount: number;
}

export function CommMetricCards({ totalDelivered, totalQueued, templateCount }: CommMetricCardsProps) {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                    <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                        {t('comm.metricTotalSent', 'Delivered Dispatches')}
                    </CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0">
                    <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{totalDelivered.toLocaleString()}</div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                        {t('comm.metricZeroAutoNote', 'Zero auto-messages policy active')}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                    <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                        {t('comm.metricInQueue', 'In Background Queue')}
                    </CardTitle>
                    <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0">
                    <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{totalQueued.toLocaleString()}</div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                        {t('comm.metricQueueStatus', 'Awaiting worker execution')}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                    <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                        {t('comm.metricTemplates', 'Configured Templates')}
                    </CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0">
                    <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{templateCount}</div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                        {t('comm.metricTemplatesNote', 'Dynamic variable tokenization')}
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                    <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                        {t('comm.metricIdempotency', 'Delivery Security')}
                    </CardTitle>
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0">
                    <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">100%</div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                        {t('comm.metricIdempotencyNote', 'Idempotent provider keys enforced')}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
