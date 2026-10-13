import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { mockDatasets, mockExportJobs, DatasetOption, ExportJob, ExportFormat } from '@/mock/reports';
import { ExportJobCard } from './components/ExportJobCard';
import { DatasetExportModal } from './components/DatasetExportModal';
import { DatasetsGrid } from './components/DatasetsGrid';
import { useTranslation } from '@/lib/i18n';
import {
    DownloadCloud,
    ShieldCheck,
    Clock,
    CheckCircle2,
    Database,
    Layers,
    ListFilter,
    HardDrive,
} from 'lucide-react';

export default function ReportsIndex() {
    const { t } = useTranslation();
    const [jobs, setJobs] = useState<ExportJob[]>(mockExportJobs);
    const [activeTab, setActiveTab] = useState<'datasets' | 'history'>('datasets');
    const [selectedDataset, setSelectedDataset] = useState<DatasetOption | null>(null);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [notification, setNotification] = useState<string | null>(null);

    const readyJobsCount = jobs.filter((j) => j.status === 'ready').length;
    const activeJobsCount = jobs.filter((j) => j.status === 'queued' || j.status === 'processing').length;

    const handleOpenExport = (ds: DatasetOption) => {
        setSelectedDataset(ds);
        setIsExportModalOpen(true);
    };

    const handleConfirmExport = (ds: DatasetOption, format: ExportFormat, scope: string) => {
        const newJobId = `exp_01j9b${Math.random().toString(36).substring(2, 8)}`;
        const nowIso = new Date().toISOString();
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const newJob: ExportJob = {
            id: newJobId,
            dataset: ds.type,
            datasetLabel: ds.title,
            format,
            status: 'queued',
            requestedBy: 'Virgi (Event Manager)',
            requestedAt: nowIso,
            expiresAt: expiryDate.toISOString(),
            rowCount: ds.recordCountEst,
            fileSizeBytes: 0,
            downloadUrl: '',
            sanitized: true,
            filters: {
                scope: scope === 'all' ? 'Full Event Scope' : scope,
            },
        };

        setJobs((prev) => [newJob, ...prev]);
        setActiveTab('history');
        setNotification(t('reports.jobQueuedAlert', 'Export job queued in background worker.'));
        setTimeout(() => setNotification(null), 5000);

        setTimeout(() => {
            setJobs((prev) =>
                prev.map((j) => (j.id === newJobId ? { ...j, status: 'processing' } : j)),
            );
        }, 2000);

        setTimeout(() => {
            setJobs((prev) =>
                prev.map((j) =>
                    j.id === newJobId
                        ? {
                              ...j,
                              status: 'ready',
                              fileSizeBytes: 124500,
                              downloadUrl: `/storage/exports/${ds.type}-export.${format}`,
                          }
                        : j,
                ),
            );
        }, 5000);
    };

    const handleDownload = (job: ExportJob) => {
        alert(`Downloading ${job.datasetLabel} (.${job.format}) [Job: ${job.id}]`);
    };

    return (
        <AdminLayout>
            <Head title={t('reports.pageTitle', 'Reports & Data Export Center')} />

            <div className="space-y-6">
                <PageHeader
                    title={t('reports.pageTitle', 'Reports & Data Export Center')}
                    description={t(
                        'reports.pageDesc',
                        'Generate asynchronous operational reports and download sanitized spreadsheet data.',
                    )}
                    action={
                        <Button
                            variant="default"
                            onClick={() => handleOpenExport(mockDatasets[0])}
                            className="gap-2"
                        >
                            <DownloadCloud className="h-4 w-4" />
                            {t('reports.actionExport', 'Export Dataset')}
                        </Button>
                    }
                />

                <div className="rounded-lg border border-border bg-card p-4 flex items-start gap-3 shadow-sm">
                    <ShieldCheck className="h-5 w-5 text-foreground shrink-0 mt-0.5" />
                    <div className="text-xs">
                        <p className="font-semibold text-foreground">
                            Formula Injection Protection Active (PRD FR-M05 & AC15)
                        </p>
                        <p className="text-muted-foreground mt-0.5">
                            {t(
                                'reports.sanitizationNotice',
                                'All user text fields beginning with =, +, -, @ are escaped with a leading single quote before CSV/XLSX generation. Download links expire automatically after 30 days.',
                            )}
                        </p>
                    </div>
                </div>

                {notification && (
                    <div className="rounded-lg border border-primary/40 bg-primary/10 p-3.5 flex items-center justify-between text-xs text-foreground">
                        <div className="flex items-center gap-2 font-medium">
                            <CheckCircle2 className="h-4 w-4 text-foreground" />
                            <span>{notification}</span>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => setNotification(null)} className="h-6 px-2 text-xs">
                            Dismiss
                        </Button>
                    </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="p-4 space-y-1">
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    {t('reports.metricAvailable', 'Available Datasets')}
                                </span>
                                <Database className="h-4 w-4" />
                            </div>
                            <p className="text-2xl font-bold font-mono text-foreground">
                                {mockDatasets.length}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {t('reports.metricAvailableNote', 'Core & operational tables')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4 space-y-1">
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    {t('reports.metricCompleted', 'Ready for Download')}
                                </span>
                                <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <p className="text-2xl font-bold font-mono text-foreground">
                                {readyJobsCount}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {t('reports.metricCompletedNote', 'Retained for 30 days')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4 space-y-1">
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    {t('reports.metricQueued', 'Active Jobs')}
                                </span>
                                <Clock className="h-4 w-4" />
                            </div>
                            <p className="text-2xl font-bold font-mono text-foreground">
                                {activeJobsCount}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {t('reports.metricQueuedNote', 'Background queue worker')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4 space-y-1">
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    {t('reports.metricProtection', 'Export Security')}
                                </span>
                                <HardDrive className="h-4 w-4" />
                            </div>
                            <p className="text-sm font-bold text-foreground flex items-center gap-1.5 pt-1.5">
                                <span className="h-2 w-2 rounded-full bg-primary" />
                                Formula-Safe
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {t('reports.metricProtectionNote', 'Formula injection sanitized')}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex border-b border-border gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('datasets')}
                        className={`pb-2.5 px-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                            activeTab === 'datasets'
                                ? 'border-primary text-foreground font-semibold'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Layers className="h-4 w-4" />
                        {t('reports.tabDatasets', '1. Exportable Datasets')}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('history')}
                        className={`pb-2.5 px-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                            activeTab === 'history'
                                ? 'border-primary text-foreground font-semibold'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <ListFilter className="h-4 w-4" />
                        {t('reports.tabHistory', '2. Export History & Jobs')}
                        {activeJobsCount > 0 && (
                            <Badge variant="primary" className="text-[10px] py-0 px-1.5">
                                {activeJobsCount}
                            </Badge>
                        )}
                    </button>
                </div>

                {activeTab === 'datasets' ? (
                    <DatasetsGrid datasets={mockDatasets} onExport={handleOpenExport} />
                ) : (
                    <div className="space-y-3">
                        {jobs.map((job) => (
                            <ExportJobCard key={job.id} job={job} onDownload={handleDownload} />
                        ))}
                    </div>
                )}
            </div>

            <DatasetExportModal
                open={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                dataset={selectedDataset}
                onConfirmExport={handleConfirmExport}
            />
        </AdminLayout>
    );
}
