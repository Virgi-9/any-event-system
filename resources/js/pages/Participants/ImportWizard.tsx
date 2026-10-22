import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/lib/i18n';
import {
    Upload,
    CheckCircle2,
    FileSpreadsheet,
    ArrowRight,
    ArrowLeft,
    Check,
    Download,
    ShieldAlert,
    Sparkles,
    Trophy,
} from 'lucide-react';

interface ImportWizardProps {
    events?: { id: number; name: string; slug: string }[];
}

export default function ImportWizard({ events = [] }: ImportWizardProps) {
    const { t } = useTranslation();
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [selectedEventId, setSelectedEventId] = useState<number | ''>(
        events.length > 0 ? events[0].id : ''
    );
    const [fileName, setFileName] = useState('');
    const [headers, setHeaders] = useState<string[]>([]);
    const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
    const [detectedSectionTitle, setDetectedSectionTitle] = useState<string>('');
    const [defaultCategory, setDefaultCategory] = useState<string>('Basket Putra');

    const [columnMapping, setColumnMapping] = useState<{
        name: string;
        email: string;
        phone: string;
        organization: string;
        category: string;
    }>({
        name: '',
        email: '',
        phone: '',
        organization: '',
        category: '',
    });

    const [isCommitting, setIsCommitting] = useState(false);
    const [commitResult, setCommitResult] = useState<{ count: number; date: string } | null>(null);

    const steps = [
        { num: 1, title: t('import.stepUpload', '1. Upload File') },
        { num: 2, title: t('import.stepMap', '2. Map Columns') },
        { num: 3, title: t('import.stepValidate', '3. Validate') },
        { num: 4, title: t('import.stepReview', '4. Review Changes') },
        { num: 5, title: t('import.stepSummary', '5. Summary') },
    ];

    // Helper to parse a single CSV line respecting quotes
    const parseCSVLine = (line: string, delim: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === delim && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    };

    const autoDetectMapping = (cols: string[]) => {
        const mapping = { name: '', email: '', phone: '', organization: '', category: '' };

        cols.forEach((col) => {
            const lower = col.toLowerCase();
            if (
                lower.includes('nama pemain') ||
                lower.includes('nama atlet') ||
                lower.includes('nama lengkap') ||
                lower.includes('nama') ||
                lower.includes('name') ||
                lower.includes('pemain') ||
                lower.includes('atlet')
            ) {
                if (!mapping.name) mapping.name = col;
            } else if (lower.includes('email') || lower.includes('mail')) {
                if (!mapping.email) mapping.email = col;
            } else if (lower.includes('hp') || lower.includes('phone') || lower.includes('wa') || lower.includes('kontak')) {
                if (!mapping.phone) mapping.phone = col;
            } else if (
                lower.includes('tim') ||
                lower.includes('team') ||
                lower.includes('organisasi') ||
                lower.includes('instansi') ||
                lower.includes('catatan')
            ) {
                if (!mapping.organization) mapping.organization = col;
            } else if (lower.includes('kategori') || lower.includes('category') || lower.includes('cabang') || lower.includes('divisi')) {
                if (!mapping.category) mapping.category = col;
            }
        });

        // Fallback: If no organization column, default organization to the team/name itself
        if (mapping.name && !mapping.organization) {
            mapping.organization = mapping.name;
        }

        setColumnMapping(mapping);
    };

    const processCSVText = (text: string, nameOfFile: string) => {
        setFileName(nameOfFile);
        const lines = text.split(/\r\n|\n/).map((l) => l.trim()).filter((l) => l.length > 0);
        if (lines.length === 0) return;

        // Auto-detect delimiter
        const firstLine = lines[0];
        const delimiter = firstLine.includes(';') ? ';' : firstLine.includes('\t') ? '\t' : ',';

        // Check if Line 1 has event/sport title (e.g. ALAMTRI | BASKET PUTRA)
        let sportDetected = 'Basket Putra';
        if (firstLine.includes('|')) {
            const parts = firstLine.split('|');
            if (parts.length > 1) {
                const sport = parts[1].replace(/[,"]+/g, '').trim();
                if (sport) sportDetected = sport;
            }
        }
        setDefaultCategory(sportDetected);

        // Scan lines to find table headers
        // In bracket sheets, headers could be at line 29 ("JUARA,NAMA PEMAIN,GD") or line 81 ("NO,NAMA PEMAIN,GD,CATATAN")
        let bestHeaderIdx = 0;
        let bestHeaders: string[] = [];
        let highestScore = -1;

        for (let i = 0; i < lines.length; i++) {
            const rawCols = parseCSVLine(lines[i], delimiter).map((c) => c.replace(/^["']|["']$/g, '').trim());
            const nonEmptyCols = rawCols.filter((c) => c.length > 0);
            if (nonEmptyCols.length < 2) continue;

            let score = 0;
            rawCols.forEach((c) => {
                const lower = c.toLowerCase();
                if (lower.includes('nama pemain') || lower.includes('nama atlet')) score += 20;
                else if (lower.includes('nama') || lower.includes('pemain') || lower.includes('name')) score += 10;
                if (lower.includes('tim') || lower.includes('team')) score += 10;
                if (lower.includes('juara') || lower.includes('no')) score += 5;
                if (lower.includes('catatan') || lower.includes('email') || lower.includes('gd')) score += 5;
            });

            if (score > highestScore) {
                highestScore = score;
                bestHeaderIdx = i;
                // Keep only non-empty unique columns
                bestHeaders = rawCols.filter((c) => c.length > 0);
            }
        }

        // If no scored header found, fallback to line 0 non-empty
        if (highestScore <= 0 || bestHeaders.length === 0) {
            bestHeaderIdx = 0;
            bestHeaders = parseCSVLine(lines[0], delimiter)
                .map((c) => c.replace(/^["']|["']$/g, '').trim())
                .filter((c) => c.length > 0);
        }

        setHeaders(bestHeaders);
        setDetectedSectionTitle(
            lines[bestHeaderIdx - 1]?.replace(/[,"]+/g, '').trim() || `Baris ${bestHeaderIdx + 1}`
        );

        // Parse rows starting after the detected header row
        const parsedRows: Record<string, string>[] = [];
        for (let i = bestHeaderIdx + 1; i < lines.length; i++) {
            const values = parseCSVLine(lines[i], delimiter).map((v) => v.replace(/^["']|["']$/g, '').trim());
            // Stop if an empty line or a new section starts (e.g. "TOTAL JUMLAH PERTANDINGAN" or "DAFTAR PEMAIN")
            const firstCell = values[0] || '';
            if (
                firstCell.includes('TOTAL') ||
                firstCell.includes('PERTANDINGAN') ||
                firstCell.includes('BAGAN') ||
                firstCell.includes('Created by')
            ) {
                // If we already have rows, stop collecting for this table
                if (parsedRows.length > 0) break;
                else continue;
            }

            // Only add rows that have at least one meaningful value
            const hasData = values.some((v) => v.length > 0 && v !== '-' && !v.includes('Sabtu,'));
            if (hasData) {
                const rowObj: Record<string, string> = {};
                bestHeaders.forEach((h, colIdx) => {
                    rowObj[h] = values[colIdx] || '';
                });
                // Ensure name isn't a date or header artifact
                const candidateName = rowObj['NAMA PEMAIN'] || values[1] || values[0] || '';
                if (candidateName && !candidateName.includes('Sabtu,') && candidateName !== 'GD' && candidateName !== '-') {
                    rowObj['NAMA PEMAIN'] = candidateName;
                    parsedRows.push(rowObj);
                }
            }
        }

        setRawRows(parsedRows);
        autoDetectMapping(bestHeaders);
        setStep(2);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            if (text) {
                processCSVText(text, file.name);
            }
        };
        reader.readAsText(file);
    };

    // Preset shortcut for Alamtri Basket
    const handleLoadAlamtriSample = () => {
        const sampleHeaders = ['NAMA PEMAIN', 'TIM / INSTANSI', 'CATATAN'];
        const sampleData = [
            { 'NAMA PEMAIN': 'TIM BASKET BLUE', 'TIM / INSTANSI': 'Alamtri Sport Division', 'CATATAN': 'Blue' },
            { 'NAMA PEMAIN': 'TIM BASKET TOSCA', 'TIM / INSTANSI': 'Alamtri Sport Division', 'CATATAN': 'Tosca' },
            { 'NAMA PEMAIN': 'TIM BASKET GREEN', 'TIM / INSTANSI': 'Alamtri Sport Division', 'CATATAN': 'Green' },
            { 'NAMA PEMAIN': 'TIM BASKET ORANGE', 'TIM / INSTANSI': 'Alamtri Sport Division', 'CATATAN': 'Orange' },
        ];

        setFileName('AASC 2026 Alamtri - Bagan Pertandingan - BasketPutra.csv');
        setDetectedSectionTitle('DAFTAR PEMAIN / TIM');
        setHeaders(sampleHeaders);
        setRawRows(sampleData);
        setDefaultCategory('Basket Putra');
        autoDetectMapping(sampleHeaders);
        setStep(2);
    };

    // Calculate dynamic validation stats
    const validCount = rawRows.filter((r) => columnMapping.name && r[columnMapping.name]?.trim().length > 0).length;
    const invalidCount = rawRows.length - validCount;

    const handleCommit = async () => {
        if (!selectedEventId) return;
        setIsCommitting(true);

        const mappedRows = rawRows.map((r) => ({
            name: columnMapping.name ? r[columnMapping.name] : '',
            email: columnMapping.email ? r[columnMapping.email] : '',
            phone: columnMapping.phone ? r[columnMapping.phone] : '',
            organization: columnMapping.organization ? r[columnMapping.organization] : r[columnMapping.name] || '',
            category: columnMapping.category ? r[columnMapping.category] || defaultCategory : defaultCategory,
        }));

        try {
            const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
            const res = await fetch('/api/participants/import/commit-dataset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    event_id: selectedEventId,
                    rows: mappedRows,
                }),
            });

            const data = await res.json();
            setIsCommitting(false);

            if (data.success) {
                setCommitResult({
                    count: data.imported_count,
                    date: new Date().toLocaleString('id-ID'),
                });
                setStep(5);
            }
        } catch (err) {
            setIsCommitting(false);
            alert('Gagal mengimpor dataset. Pastikan format data benar.');
        }
    };

    if (events.length === 0) {
        return (
            <AdminLayout>
                <Head title={t('import.title', 'Import Participants')} />
                <PageHeader
                    title="Import Wizard"
                    description="Pendaftaran peserta batch dari file spreadsheet."
                    breadcrumbs={[{ label: 'Participants', href: '/participants' }, { label: 'Import Wizard' }]}
                />
                <Card className="p-12 text-center border-dashed mt-6">
                    <h3 className="text-lg font-bold text-foreground">Belum Ada Event Aktif</h3>
                    <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
                        Untuk mengimpor dataset peserta/atlet, buat event perusahaan terlebih dahulu di menu Events.
                    </p>
                    <Link href="/events" className="mt-4 inline-block">
                        <Button>Buka Events Hub & Buat Event</Button>
                    </Link>
                </Card>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <Head title={t('import.title', 'Import Participants')} />

            <PageHeader
                title={t('import.title', 'Participant Import Wizard')}
                description="Import attendees from CSV/Excel spreadsheets. Idempotent processing with Zero Auto-Messages invariant."
                breadcrumbs={[{ label: 'Participants', href: '/participants' }, { label: 'Import Wizard' }]}
            />

            {/* Stepper */}
            <div className="mb-6 p-3 rounded-lg border border-border bg-card">
                <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground font-mono">Step {step} of {steps.length}</span>
                    <span className="font-semibold text-foreground">{steps[step - 1]?.title}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden mt-2">
                    <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${(step / steps.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Step 1: Upload */}
            {step === 1 && (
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
                                onChange={(e) => setSelectedEventId(Number(e.target.value))}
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
                                onChange={handleFileUpload}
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
                            <Button size="sm" variant="secondary" onClick={handleLoadAlamtriSample}>
                                Muat Sample Alamtri
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Step 2: Map Columns */}
            {step === 2 && (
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
                        <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-muted/15">
                            <div>
                                <p className="font-semibold text-sm">Nama Lengkap / Nama Tim (Wajib)</p>
                                <p className="text-xs text-muted-foreground">Kolom yang memuat identitas peserta / skuad tim</p>
                            </div>
                            <select
                                value={columnMapping.name}
                                onChange={(e) => setColumnMapping({ ...columnMapping, name: e.target.value })}
                                className="h-8 rounded-md border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:w-64 font-medium"
                            >
                                <option value="">-- Pilih Kolom Nama --</option>
                                {headers.filter((h) => h.trim().length > 0).map((h) => (
                                    <option key={h} value={h}>
                                        Kolom: {h}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold text-sm">Tim / Kontingen / Perusahaan</p>
                                <p className="text-xs text-muted-foreground">Nama kontingen atau divisi organisasi</p>
                            </div>
                            <select
                                value={columnMapping.organization}
                                onChange={(e) => setColumnMapping({ ...columnMapping, organization: e.target.value })}
                                className="h-8 rounded-md border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:w-64"
                            >
                                <option value="">-- Samakan dengan Nama Tim --</option>
                                {headers.filter((h) => h.trim().length > 0).map((h) => (
                                    <option key={h} value={h}>
                                        Kolom: {h}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold text-sm">Kategori Default / Cabang Olahraga</p>
                                <p className="text-xs text-muted-foreground">Otomatis terdeteksi dari judul berkas atau pilih kolom</p>
                            </div>
                            <div className="flex items-center gap-2 sm:w-64">
                                <Input
                                    value={defaultCategory}
                                    onChange={(e) => setDefaultCategory(e.target.value)}
                                    placeholder="e.g. Basket Putra"
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold text-sm">Alamat Email (Opsional)</p>
                                <p className="text-xs text-muted-foreground">Jika kosong, sistem mengenerate email lokal otomatis</p>
                            </div>
                            <select
                                value={columnMapping.email}
                                onChange={(e) => setColumnMapping({ ...columnMapping, email: e.target.value })}
                                className="h-8 rounded-md border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:w-64"
                            >
                                <option value="">-- Kosongkan (Auto-Generate) --</option>
                                {headers.filter((h) => h.trim().length > 0).map((h) => (
                                    <option key={h} value={h}>
                                        Kolom: {h}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="p-3 rounded-lg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold text-sm">Nomor WhatsApp / HP (Opsional)</p>
                                <p className="text-xs text-muted-foreground">Kontak darurat atau notifikasi</p>
                            </div>
                            <select
                                value={columnMapping.phone}
                                onChange={(e) => setColumnMapping({ ...columnMapping, phone: e.target.value })}
                                className="h-8 rounded-md border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:w-64"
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
                    <CardFooter className="flex justify-between border-t border-border pt-4">
                        <Button variant="outline" onClick={() => setStep(1)}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                        </Button>
                        <Button
                            variant="default"
                            disabled={!columnMapping.name}
                            onClick={() => setStep(3)}
                        >
                            Lanjut: Validasi Data <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {/* Step 3: Validate */}
            {step === 3 && (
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
                                <p className="text-2xl font-bold text-foreground font-mono">{rawRows.length}</p>
                                <p className="text-xs text-muted-foreground mt-1">Total Baris Terdeteksi</p>
                            </div>
                        </div>

                        <Alert variant="neutral" title="Kepatuhan PRD (FR-P02)">
                            Email dan telepon bersifat opsional. Setiap tim/peserta yang diimpor tetap otomatis diterbitkan tiket E-Pass QR (*ULID*) yang valid di pos scanner.
                        </Alert>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t border-border pt-4">
                        <Button variant="outline" onClick={() => setStep(2)}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                        </Button>
                        <Button variant="default" disabled={validCount === 0} onClick={() => setStep(4)}>
                            Lanjut: Tinjau Baris <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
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
                                            {columnMapping.name ? row[columnMapping.name] : '—'}
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {columnMapping.organization
                                                ? row[columnMapping.organization] || row[columnMapping.name]
                                                : row[columnMapping.name] || '—'}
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
                        <Button variant="outline" onClick={() => setStep(3)}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Kembali
                        </Button>
                        <Button
                            variant="default"
                            disabled={isCommitting}
                            onClick={handleCommit}
                        >
                            {isCommitting ? 'Menyimpan ke Database...' : 'Commit Import Dataset'}
                            <Check className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {/* Step 5: Summary */}
            {step === 5 && (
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
            )}
        </AdminLayout>
    );
}
