import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Upload, Trophy } from 'lucide-react';
import { ImportEventOption } from '../types/importTypes';

interface ImportStepUploadProps {
    events: ImportEventOption[];
    selectedEventId: number | '';
    onSelectEventId: (id: number) => void;
    onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onLoadAlamtriSample: () => void;
}

export const ImportStepUpload: React.FC<ImportStepUploadProps> = ({
    events,
    selectedEventId,
    onSelectEventId,
    onFileUpload,
    onLoadAlamtriSample,
}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>1. Pilih Event & Upload File Spreadsheet</CardTitle>
                <CardDescription>
                    Pilih event target dan unggah berkas CSV, TSV, atau gunakan shortcut dataset Alamtri.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Pilih Event Target:</label>
                    <select
                        value={selectedEventId}
                        onChange={(e) => onSelectEventId(Number(e.target.value))}
                        className="w-full h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                        {events.map((ev) => (
                            <option key={ev.id} value={ev.id}>
                                {ev.name} (/{ev.slug})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-8 text-center flex flex-col items-center justify-center relative cursor-pointer bg-muted/10">
                    <input
                        type="file"
                        accept=".csv,.txt,.tsv"
                        onChange={onFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="p-3 bg-secondary rounded-full mb-3 text-secondary-foreground">
                        <Upload className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                        Klik untuk memilih file CSV / TSV dari komputer Anda
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Mendukung sheet bagan pertandingan, tabel kontingen, atau daftar tamu.
                    </p>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                    <div className="flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-primary" />
                        <div>
                            <p className="text-xs font-semibold">Testing Cepat: Dataset Alamtri Basket</p>
                            <p className="text-[11px] text-muted-foreground">Muat 4 Tim Roster (*TIM BLUE, TOSCA, GREEN, ORANGE*) langsung.</p>
                        </div>
                    </div>
                    <Button size="sm" variant="secondary" onClick={onLoadAlamtriSample}>
                        Muat Sample Alamtri
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
