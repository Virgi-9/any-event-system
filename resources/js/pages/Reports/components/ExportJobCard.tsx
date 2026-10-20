import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ExportJob } from '@/mock/reports';
import { useTranslation } from '@/lib/i18n';
import {
    Download,
    Clock,
    FileSpreadsheet,
    ShieldCheck,
    CheckCircle2,
    Loader2,
    AlertCircle,
    User,
    Calendar,
} from 'lucide-react';

interface ExportJobCardProps {
    job: ExportJob;
    onDownload: (job: ExportJob) => void;
}

export function ExportJobCard({ job, onDownload }: ExportJobCardProps) {
    const { t } = useTranslation();

    const formatBytes = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };

    const statusBadge = () => {
        switch (job.status) {
            case 'ready':
                return (
                    <Badge variant="primary" icon={<CheckCircle2 className="h-3 w-3" />}>
                        {t('reports.statusReady', 'Ready to Download')}
                    </Badge>
                );
            case 'processing':
                return (
                    <Badge variant="secondary" icon={<Loader2 className="h-3 w-3 animate-spin" />}>
                        {t('reports.statusProcessing', 'Processing')}
                    </Badge>
                );
            case 'queued':
                return (
                    <Badge variant="neutral" icon={<Clock className="h-3 w-3" />}>
                        {t('reports.statusQueued', 'Queued')}
                    </Badge>
                );
            case 'failed':
                return (
                    <Badge variant="destructive" icon={<AlertCircle className="h-3 w-3" />}>
                        {t('reports.statusFailed', 'Failed')}
                    </Badge>
                );
            case 'expired':
            default:
                return (
                    <Badge variant="outline">
                        {t('reports.statusExpired', 'Expired')}
                    </Badge>
                );
        }
    };

    return (
        <Card className="hover:border-border/80 transition-colors">
            <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-md bg-secondary flex items-center justify-center text-foreground shrink-0 border border-border">
                            <FileSpreadsheet className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-semibold text-foreground">
                                    {job.datasetLabel}
                                </h4>
                                <Badge variant="secondary" className="uppercase font-mono text-[10px]">
                                    .{job.format}
                                </Badge>
                                {statusBadge()}
                            </div>
                            <p className="text-xs text-muted-foreground font-mono mt-0.5">
                                Ref: {job.id}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {job.status === 'ready' && (
                            <Button
                                size="sm"
                                variant="default"
                                onClick={() => onDownload(job)}
                                className="gap-1.5"
                            >
                                <Download className="h-3.5 w-3.5" />
                                {t('reports.downloadBtn', 'Download File')}
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {t('reports.colRequestedBy', 'Requested By')}
                        </span>
                        <p className="font-medium text-foreground truncate">{job.requestedBy}</p>
                    </div>

                    <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {t('reports.colRows', 'Rows / Size')}
                        </span>
                        <p className="font-medium text-foreground">
                            {job.rowCount > 0 ? `${job.rowCount.toLocaleString()} rows` : '-'}
                            {job.fileSizeBytes > 0 && ` (${formatBytes(job.fileSizeBytes)})`}
                        </p>
                    </div>

                    <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {t('reports.colExpires', 'Retention Expiry')}
                        </span>
                        <p className="font-medium text-foreground font-mono">
                            {job.expiresAt.split('T')[0]}
                        </p>
                    </div>

                    <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3" />
                            Security Protection
                        </span>
                        <p className="font-medium text-foreground flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
                            Sanitized (FR-M05)
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
