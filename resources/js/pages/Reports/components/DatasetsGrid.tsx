import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DatasetOption } from '@/mock/reports';
import { useTranslation } from '@/lib/i18n';
import { FileSpreadsheet, DownloadCloud } from 'lucide-react';

interface DatasetsGridProps {
    datasets: DatasetOption[];
    onExport: (dataset: DatasetOption) => void;
}

export function DatasetsGrid({ datasets, onExport }: DatasetsGridProps) {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {datasets.map((ds) => (
                <Card key={ds.type} className="flex flex-col justify-between">
                    <CardHeader className="p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                                    {ds.title}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {ds.description}
                                </CardDescription>
                            </div>
                            <Badge variant="neutral" className="shrink-0 font-mono text-[11px]">
                                ~{ds.recordCountEst.toLocaleString()} rows
                            </Badge>
                        </div>

                        <div className="pt-3">
                            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                                Included Columns Snapshot:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {ds.fields.map((f) => (
                                    <span
                                        key={f}
                                        className="inline-block px-1.5 py-0.5 rounded border border-border/80 bg-secondary/60 text-[10px] text-muted-foreground font-mono"
                                    >
                                        {f}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-5 pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="font-medium">Formats:</span>
                            {ds.supportedFormats.map((fmt) => (
                                <Badge key={fmt} variant="secondary" className="uppercase font-mono text-[10px]">
                                    .{fmt}
                                </Badge>
                            ))}
                        </div>
                        <Button
                            size="sm"
                            variant="default"
                            onClick={() => onExport(ds)}
                            className="gap-1.5"
                        >
                            <DownloadCloud className="h-3.5 w-3.5" />
                            {t('reports.exportBtn', 'Configure Export')}
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
