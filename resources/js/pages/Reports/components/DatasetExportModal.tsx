import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DatasetOption, ExportFormat } from '@/mock/reports';
import { useTranslation } from '@/lib/i18n';
import { FileSpreadsheet, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface DatasetExportModalProps {
    open: boolean;
    onClose: () => void;
    dataset: DatasetOption | null;
    onConfirmExport: (dataset: DatasetOption, format: ExportFormat, scope: string) => void;
}

export function DatasetExportModal({
    open,
    onClose,
    dataset,
    onConfirmExport,
}: DatasetExportModalProps) {
    const { t } = useTranslation();
    const [format, setFormat] = useState<ExportFormat>('xlsx');
    const [scope, setScope] = useState<string>('all');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!dataset) return null;

    const handleExport = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            onConfirmExport(dataset, format, scope);
            onClose();
        }, 400);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={t('reports.modalTitle', 'Configure Dataset Export')}
            description={t(
                'reports.modalDesc',
                'Select spreadsheet format and filtering criteria for asynchronous report generation.',
            )}
            maxWidth="md"
        >
            <div className="space-y-4 pt-2">
                <div className="p-3.5 rounded-lg border border-border bg-secondary/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {t('reports.datasetLabel', 'Target Dataset')}
                        </span>
                        <Badge variant="neutral">
                            {dataset.recordCountEst.toLocaleString()} Records
                        </Badge>
                    </div>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                        <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                        {dataset.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{dataset.description}</p>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        {t('reports.formatLabel', 'Export Format')}
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            onClick={() => setFormat('xlsx')}
                            className={`p-3 rounded-lg border text-left transition-all ${
                                format === 'xlsx'
                                    ? 'border-primary bg-primary/10 text-foreground font-semibold ring-1 ring-primary'
                                    : 'border-border bg-card text-muted-foreground hover:bg-secondary'
                            }`}
                        >
                            <p className="text-sm font-medium">Microsoft Excel (.xlsx)</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Formatted workbook, multi-sheet support
                            </p>
                        </button>

                        <button
                            type="button"
                            onClick={() => setFormat('csv')}
                            className={`p-3 rounded-lg border text-left transition-all ${
                                format === 'csv'
                                    ? 'border-primary bg-primary/10 text-foreground font-semibold ring-1 ring-primary'
                                    : 'border-border bg-card text-muted-foreground hover:bg-secondary'
                            }`}
                        >
                            <p className="text-sm font-medium">Delimited CSV (.csv)</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Raw UTF-8 comma-separated text
                            </p>
                        </button>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                        {t('reports.filterScopeLabel', 'Scope Filter')}
                    </label>
                    <select
                        value={scope}
                        onChange={(e) => setScope(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                        <option value="all">
                            {t('reports.allScope', 'Full Event Scope (All Records)')}
                        </option>
                        <option value="verified">Verified / Active Records Only</option>
                        <option value="today">Today Activity Only (WIB / UTC+7)</option>
                    </select>
                </div>

                <div className="rounded-lg border border-border/80 bg-muted/40 p-3 flex items-start gap-2.5 text-xs text-muted-foreground">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-foreground mt-0.5" />
                    <div>
                        <p className="font-semibold text-foreground">Formula Injection Sanitization (FR-M05)</p>
                        <p className="mt-0.5">
                            Cells starting with characters (=, +, -, @) are sanitized with prefix escaping to protect staff opening spreadsheets from remote code execution.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
                    <Button variant="secondary" onClick={onClose} disabled={isSubmitting} className="w-full sm:w-auto">
                        Cancel
                    </Button>
                    <Button
                        variant="default"
                        onClick={handleExport}
                        isLoading={isSubmitting}
                        className="w-full sm:w-auto gap-1.5"
                    >
                        <CheckCircle2 className="h-4 w-4" />
                        {t('reports.startExportBtn', 'Queue Asynchronous Export')}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
