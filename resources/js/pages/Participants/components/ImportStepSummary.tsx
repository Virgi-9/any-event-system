import React from 'react';
import { Link } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CheckCircle2 } from 'lucide-react';
import { CommitResult } from '../types/importTypes';

interface ImportStepSummaryProps {
    commitResult: CommitResult | null;
    defaultCategory: string;
}

export const ImportStepSummary: React.FC<ImportStepSummaryProps> = ({
    commitResult,
    defaultCategory,
}) => {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-foreground" />
                    <CardTitle>5. Dataset Berhasil Disimpan ke Database!</CardTitle>
                </div>
                <CardDescription>
                    Peserta/tim telah didaftarkan dan tiket QR pass resmi (*ULID*) telah diterbitkan.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 rounded-lg border border-border bg-card space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Waktu Commit:</span>
                        <span className="font-mono">{commitResult?.date}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Peserta & Pass Terbit:</span>
                        <span className="font-bold text-foreground font-mono">{commitResult?.count} Tim / Atlet</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Kategori:</span>
                        <span className="font-semibold text-foreground">{defaultCategory}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Status Notifikasi:</span>
                        <span className="text-muted-foreground">0 Pesan (Terkunci aman sesuai PRD)</span>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2 border-t border-border pt-4">
                <Link href="/participants">
                    <Button variant="default">Lihat di Direktori Peserta</Button>
                </Link>
            </CardFooter>
        </Card>
    );
};
