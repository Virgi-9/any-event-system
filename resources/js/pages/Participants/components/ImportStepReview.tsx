import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { ArrowLeft, Check, ShieldAlert } from 'lucide-react';
import { ColumnMapping } from '../types/importTypes';

interface ImportStepReviewProps {
    validCount: number;
    rawRows: Record<string, string>[];
    columnMapping: ColumnMapping;
    defaultCategory: string;
    isCommitting: boolean;
    onBack: () => void;
    onCommit: () => void;
}

export const ImportStepReview: React.FC<ImportStepReviewProps> = ({
    validCount,
    rawRows,
    columnMapping,
    defaultCategory,
    isCommitting,
    onBack,
    onCommit,
}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>4. Tinjau Data Siap Impor ({validCount} Entri)</CardTitle>
                <CardDescription>
                    Periksa sampel baris data yang akan didaftarkan ke event.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Table minWidth="min-w-[600px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Nama Peserta / Tim</TableHead>
                            <TableHead>Tim / Kontingen</TableHead>
                            <TableHead>Kategori / Cabor</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rawRows.map((row, idx) => (
                            <TableRow key={idx}>
                                <TableCell className="font-mono text-xs">{idx + 1}</TableCell>
                                <TableCell className="font-semibold text-foreground">
                                    {columnMapping.name ? row[columnMapping.name] : '-'}
                                </TableCell>
                                <TableCell className="text-xs">
                                    {columnMapping.organization
                                        ? row[columnMapping.organization] || row[columnMapping.name]
                                        : row[columnMapping.name] || '-'}
                                </TableCell>
                                <TableCell>
                                    <Badge variant="secondary">{defaultCategory}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldAlert className="h-4 w-4 text-foreground shrink-0" />
                    <span>
                        <strong>Zero Auto-Messages Invariant:</strong> Sistem tidak akan mengirim email atau pesan blast otomatis saat commit.
                    </span>
                </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t border-border pt-4">
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                </Button>
                <Button
                    variant="default"
                    disabled={isCommitting}
                    onClick={onCommit}
                >
                    {isCommitting ? 'Menyimpan ke Database...' : 'Commit Import Dataset'}
                    <Check className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
};
