import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ColumnMapping } from '../types/importTypes';

interface ImportStepMappingProps {
    fileName: string;
    detectedSectionTitle: string;
    headers: string[];
    columnMapping: ColumnMapping;
    setColumnMapping: React.Dispatch<React.SetStateAction<ColumnMapping>>;
    defaultCategory: string;
    setDefaultCategory: (cat: string) => void;
    onBack: () => void;
    onNext: () => void;
}

export const ImportStepMapping: React.FC<ImportStepMappingProps> = ({
    fileName,
    detectedSectionTitle,
    headers,
    columnMapping,
    setColumnMapping,
    defaultCategory,
    setDefaultCategory,
    onBack,
    onNext,
}) => {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                        <CardTitle>2. Pemetaan Kolom File ({fileName})</CardTitle>
                        <CardDescription>
                            Sistem telah memindai tabel dan mencocokkan kolom secara cerdas.
                        </CardDescription>
                    </div>
                    {detectedSectionTitle && (
                        <Badge variant="secondary">Bagian: {detectedSectionTitle}</Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-3.5">
                <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-muted/15">
                    <div>
                        <p className="font-semibold text-sm">Nama Lengkap / Nama Tim (Wajib)</p>
                        <p className="text-xs text-muted-foreground">Kolom yang memuat identitas peserta / skuad tim</p>
                    </div>
                    <select
                        value={columnMapping.name}
                        onChange={(e) => setColumnMapping({ ...columnMapping, name: e.target.value })}
                        className="min-h-[44px] sm:min-h-0 sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-64 font-medium"
                    >
                        <option value="">-- Pilih Kolom Nama --</option>
                        {headers.filter((h) => h.trim().length > 0).map((h) => (
                            <option key={h} value={h}>
                                Kolom: {h}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <p className="font-semibold text-sm">Tim / Kontingen / Perusahaan</p>
                        <p className="text-xs text-muted-foreground">Nama kontingen atau divisi organisasi</p>
                    </div>
                    <select
                        value={columnMapping.organization}
                        onChange={(e) => setColumnMapping({ ...columnMapping, organization: e.target.value })}
                        className="min-h-[44px] sm:min-h-0 sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-64"
                    >
                        <option value="">-- Samakan dengan Nama Tim --</option>
                        {headers.filter((h) => h.trim().length > 0).map((h) => (
                            <option key={h} value={h}>
                                Kolom: {h}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <p className="font-semibold text-sm">Kategori Default / Cabang Olahraga</p>
                        <p className="text-xs text-muted-foreground">Otomatis terdeteksi dari judul berkas atau pilih kolom</p>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-64">
                        <Input
                            value={defaultCategory}
                            onChange={(e) => setDefaultCategory(e.target.value)}
                            placeholder="e.g. Basket Putra"
                            className="min-h-[44px] sm:min-h-0 sm:h-9 text-xs w-full"
                        />
                    </div>
                </div>

                <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <p className="font-semibold text-sm">Alamat Email (Opsional)</p>
                        <p className="text-xs text-muted-foreground">Jika kosong, sistem mengenerate email lokal otomatis</p>
                    </div>
                    <select
                        value={columnMapping.email}
                        onChange={(e) => setColumnMapping({ ...columnMapping, email: e.target.value })}
                        className="min-h-[44px] sm:min-h-0 sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-64"
                    >
                        <option value="">-- Kosongkan (Auto-Generate) --</option>
                        {headers.filter((h) => h.trim().length > 0).map((h) => (
                            <option key={h} value={h}>
                                Kolom: {h}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <p className="font-semibold text-sm">Nomor WhatsApp / HP (Opsional)</p>
                        <p className="text-xs text-muted-foreground">Kontak darurat atau notifikasi</p>
                    </div>
                    <select
                        value={columnMapping.phone}
                        onChange={(e) => setColumnMapping({ ...columnMapping, phone: e.target.value })}
                        className="min-h-[44px] sm:min-h-0 sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-64"
                    >
                        <option value="">-- Tidak Dipetakan --</option>
                        {headers.filter((h) => h.trim().length > 0).map((h) => (
                            <option key={h} value={h}>
                                Kolom: {h}
                            </option>
                        ))}
                    </select>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col-reverse sm:flex-row justify-between gap-2.5 border-t border-border pt-4">
                <Button variant="outline" onClick={onBack} className="w-full sm:w-auto min-h-[44px] sm:min-h-0">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                </Button>
                <Button
                    variant="default"
                    disabled={!columnMapping.name}
                    onClick={onNext}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-0"
                >
                    Lanjut: Validasi Data <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
};
