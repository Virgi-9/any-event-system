import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';
import {
    ImportEventOption,
    ColumnMapping,
    CommitResult,
} from './types/importTypes';
import { parseCSVDataset } from './utils/csvParser';
import { ImportStepUpload } from './components/ImportStepUpload';
import { ImportStepMapping } from './components/ImportStepMapping';
import { ImportStepValidate } from './components/ImportStepValidate';
import { ImportStepReview } from './components/ImportStepReview';
import { ImportStepSummary } from './components/ImportStepSummary';

interface ImportWizardProps {
    events?: ImportEventOption[];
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

    const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
        name: '',
        email: '',
        phone: '',
        organization: '',
        category: '',
    });

    const [isCommitting, setIsCommitting] = useState(false);
    const [commitResult, setCommitResult] = useState<CommitResult | null>(null);

    const steps = [
        { num: 1, title: t('import.stepUpload', '1. Upload File') },
        { num: 2, title: t('import.stepMap', '2. Map Columns') },
        { num: 3, title: t('import.stepValidate', '3. Validate') },
        { num: 4, title: t('import.stepReview', '4. Review Changes') },
        { num: 5, title: t('import.stepSummary', '5. Summary') },
    ];

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            if (text) {
                const parsed = parseCSVDataset(text, file.name);
                if (parsed) {
                    setFileName(parsed.fileName);
                    setHeaders(parsed.headers);
                    setRawRows(parsed.rawRows);
                    setDetectedSectionTitle(parsed.detectedSectionTitle);
                    setDefaultCategory(parsed.defaultCategory);
                    setColumnMapping(parsed.mapping);
                    setStep(2);
                }
            }
        };
        reader.readAsText(file);
    };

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
        setColumnMapping({
            name: 'NAMA PEMAIN',
            organization: 'TIM / INSTANSI',
            email: '',
            phone: '',
            category: '',
        });
        setStep(2);
    };

    const validCount = rawRows.filter(
        (r) => columnMapping.name && r[columnMapping.name]?.trim().length > 0
    ).length;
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

            {step === 1 && (
                <ImportStepUpload
                    events={events}
                    selectedEventId={selectedEventId}
                    onSelectEventId={setSelectedEventId}
                    onFileUpload={handleFileUpload}
                    onLoadAlamtriSample={handleLoadAlamtriSample}
                />
            )}

            {step === 2 && (
                <ImportStepMapping
                    fileName={fileName}
                    detectedSectionTitle={detectedSectionTitle}
                    headers={headers}
                    columnMapping={columnMapping}
                    setColumnMapping={setColumnMapping}
                    defaultCategory={defaultCategory}
                    setDefaultCategory={setDefaultCategory}
                    onBack={() => setStep(1)}
                    onNext={() => setStep(3)}
                />
            )}

            {step === 3 && (
                <ImportStepValidate
                    validCount={validCount}
                    invalidCount={invalidCount}
                    totalCount={rawRows.length}
                    onBack={() => setStep(2)}
                    onNext={() => setStep(4)}
                />
            )}

            {step === 4 && (
                <ImportStepReview
                    validCount={validCount}
                    rawRows={rawRows}
                    columnMapping={columnMapping}
                    defaultCategory={defaultCategory}
                    isCommitting={isCommitting}
                    onBack={() => setStep(3)}
                    onCommit={handleCommit}
                />
            )}

            {step === 5 && (
                <ImportStepSummary
                    commitResult={commitResult}
                    defaultCategory={defaultCategory}
                />
            )}
        </AdminLayout>
    );
}
