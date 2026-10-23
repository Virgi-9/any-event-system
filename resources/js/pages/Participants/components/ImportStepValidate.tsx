import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ImportStepValidateProps {
    validCount: number;
    invalidCount: number;
    totalCount: number;
    onBack: () => void;
    onNext: () => void;
}

export const ImportStepValidate: React.FC<ImportStepValidateProps> = ({
    validCount,
    invalidCount,
    totalCount,
    onBack,
    onNext,
}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>3. Hasil Validasi Dataset</CardTitle>
                <CardDescription>
                    Pemeriksaan data sebelum disimpan ke database MySQL.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-lg border border-border bg-card text-center">
                        <p className="text-2xl font-bold text-foreground font-mono">{validCount}</p>
                        <p className="text-xs text-muted-foreground mt-1">Baris Valid Siap Impor</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-card text-center">
                        <p className="text-2xl font-bold text-foreground font-mono">{invalidCount}</p>
                        <p className="text-xs text-muted-foreground mt-1">Baris Ditolak</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-card text-center col-span-2 sm:col-span-1">
                        <p className="text-2xl font-bold text-foreground font-mono">{totalCount}</p>
                        <p className="text-xs text-muted-foreground mt-1">Total Baris Terdeteksi</p>
                    </div>
                </div>

                <Alert variant="neutral" title="Kepatuhan PRD (FR-P02)">
                    Email dan telepon bersifat opsional. Setiap tim/peserta yang diimpor tetap otomatis diterbitkan tiket E-Pass QR (*ULID*) yang valid di pos scanner.
                </Alert>
            </CardContent>
            <CardFooter className="flex justify-between border-t border-border pt-4">
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                </Button>
                <Button variant="default" disabled={validCount === 0} onClick={onNext}>
                    Lanjut: Tinjau Baris <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
};
