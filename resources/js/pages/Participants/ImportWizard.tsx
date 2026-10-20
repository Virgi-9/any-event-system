import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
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
} from 'lucide-react';

export default function ImportWizard() {
    const { t } = useTranslation();
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [fileName] = useState('summit_delegates_batch_02.xlsx');
    const [importMode, setImportMode] = useState<'add_only' | 'update' | 'upsert'>('upsert');

    const steps = [
        { num: 1, title: t('import.stepUpload', '1. Upload File') },
        { num: 2, title: t('import.stepMap', '2. Map Columns') },
        { num: 3, title: t('import.stepValidate', '3. Validate') },
        { num: 4, title: t('import.stepReview', '4. Review Changes') },
        { num: 5, title: t('import.stepSummary', '5. Summary') },
    ];

    return (
        <AdminLayout>
            <Head title={t('import.title', 'Import Participants')} />

            <PageHeader
                title={t('import.title', 'Participant Import Wizard')}
                description={t('import.desc', 'Import attendees from XLSX or CSV spreadsheets. Zero messaging is triggered upon commit.')}
                breadcrumbs={[{ label: 'Participants', href: '/participants' }, { label: 'Import Wizard' }]}
            />

            {/* Mobile Stepper */}
            <div className="md:hidden mb-6 p-3 rounded-lg border border-border bg-card space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground font-mono">Step {step} of {steps.length}</span>
                    <span className="font-semibold text-foreground">{steps[step - 1]?.title}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                    <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${(step / steps.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Desktop Stepper */}
            <div className="hidden md:block mb-8 overflow-x-auto pb-2">
                <div className="flex items-center min-w-[500px]">
                    {steps.map((s, idx) => (
                        <React.Fragment key={s.num}>
                            <div className="flex items-center gap-2">
                                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold ${step === s.num ? 'bg-primary text-primary-foreground' : step > s.num ? 'bg-muted text-foreground' : 'bg-muted/40 text-muted-foreground'}`}>
                                    {step > s.num ? <Check className="h-3.5 w-3.5" /> : s.num}
                                </div>
                                <span className={`text-xs font-medium whitespace-nowrap ${step === s.num ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                                    {s.title}
                                </span>
                            </div>
                            {idx < steps.length - 1 && <div className="flex-1 h-px bg-border mx-3 min-w-[20px]" />}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {step === 1 && (
                <Card>
                    <CardHeader>
                        <CardTitle>1. Select File & Mode</CardTitle>
                        <CardDescription>Accepts .xlsx and UTF-8 .csv workbooks (macros and encrypted files rejected).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center bg-muted/10">
                            <FileSpreadsheet className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                            <p className="font-semibold text-sm mb-1">{fileName}</p>
                            <p className="text-xs text-muted-foreground mb-4">124.5 KB · 150 rows detected</p>
                            <Button variant="outline" size="sm">
                                <Upload className="mr-2 h-3.5 w-3.5" /> Browse File
                            </Button>
                        </div>
                        <div className="space-y-3">
                            <label className="text-xs font-semibold uppercase text-muted-foreground">Import Resolution Mode</label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {[
                                    { id: 'add_only', title: 'Add Only', desc: 'Create new records only' },
                                    { id: 'update', title: 'Update Existing', desc: 'Update matching references' },
                                    { id: 'upsert', title: 'Reviewed Upsert', desc: 'Insert new and preview updates' },
                                ].map((mode) => (
                                    <div
                                        key={mode.id}
                                        onClick={() => setImportMode(mode.id as any)}
                                        className={`p-3 rounded-lg border cursor-pointer ${importMode === mode.id ? 'border-foreground bg-accent' : 'border-border hover:bg-muted/30'}`}
                                    >
                                        <p className="font-semibold text-sm">{mode.title}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{mode.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 border-t border-border pt-4">
                        <Link href="/participants" className="w-full sm:w-auto"><Button variant="ghost" className="w-full sm:w-auto">{t('action.cancel', 'Cancel')}</Button></Link>
                        <Button variant="default" onClick={() => setStep(2)} className="w-full sm:w-auto">
                            Next: Map Columns <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {step === 2 && (
                <Card>
                    <CardHeader>
                        <CardTitle>2. Map Spreadsheet Columns</CardTitle>
                        <CardDescription>Assign columns to schema. Full Name is mandatory.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-lg border border-border divide-y divide-border">
                            {[
                                { target: 'Full Name (Required)', source: 'Column A: Name / Delegasi' },
                                { target: 'Email Address (Optional)', source: 'Column B: Email_Contact' },
                                { target: 'Phone / WhatsApp (Optional)', source: 'Column C: Phone_Number' },
                                { target: 'Organization / Company', source: 'Column D: Perusahaan_Instansi' },
                                { target: 'Participant Category', source: 'Column E: Category_Code (VIP / Speaker)' },
                            ].map((row, i) => (
                                <div key={i} className="p-3 sm:px-4 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-medium">{row.target}</p>
                                        <p className="text-xs text-muted-foreground font-mono">{row.source}</p>
                                    </div>
                                    <Badge variant="neutral" icon={<Check className="h-3 w-3" />}>Mapped</Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 border-t border-border pt-4">
                        <Button variant="outline" onClick={() => setStep(1)} className="w-full sm:w-auto"><ArrowLeft className="mr-2 h-4 w-4" /> {t('action.back', 'Back')}</Button>
                        <Button variant="default" onClick={() => setStep(3)} className="w-full sm:w-auto">Next: Validate Rows <ArrowRight className="ml-2 h-4 w-4" /></Button>
                    </CardFooter>
                </Card>
            )}

            {step === 3 && (
                <Card>
                    <CardHeader>
                        <CardTitle>3. Spreadsheet Validation</CardTitle>
                        <CardDescription>Pre-commit check for formatting errors and duplicates.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="p-4 rounded-lg border border-border bg-card text-center"><p className="text-2xl font-bold">148</p><p className="text-xs text-muted-foreground mt-1">Valid Rows</p></div>
                            <div className="p-4 rounded-lg border border-border bg-card text-center"><p className="text-2xl font-bold">2</p><p className="text-xs text-muted-foreground mt-1">Warnings</p></div>
                            <div className="p-4 rounded-lg border border-border bg-card text-center"><p className="text-2xl font-bold">0</p><p className="text-xs text-muted-foreground mt-1">Fatal Errors</p></div>
                        </div>
                        <Alert variant="neutral" title="Notice on Absent Contacts">
                            Rows #12 and #45 lack email/phone. Under FR-P02, these records remain fully operable for pass generation.
                        </Alert>
                    </CardContent>
                    <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 border-t border-border pt-4">
                        <Button variant="outline" onClick={() => setStep(2)} className="w-full sm:w-auto"><ArrowLeft className="mr-2 h-4 w-4" /> {t('action.back', 'Back')}</Button>
                        <Button variant="default" onClick={() => setStep(4)} className="w-full sm:w-auto">Next: Review Changes <ArrowRight className="ml-2 h-4 w-4" /></Button>
                    </CardFooter>
                </Card>
            )}

            {step === 4 && (
                <Card>
                    <CardHeader>
                        <CardTitle>4. Review Staged Changes</CardTitle>
                        <CardDescription>142 inserts, 6 updates, 0 skips.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Table minWidth="min-w-[560px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Row</TableHead>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Participant Name</TableHead>
                                    <TableHead>Target Reference</TableHead>
                                    <TableHead>Category</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {[
                                    { row: '#01', action: 'INSERT', name: 'Dr. Hendra Gunawan', ref: 'EP-GUEST-1007', cat: 'Speaker' },
                                    { row: '#02', action: 'UPDATE', name: 'Siti Rahmawati', ref: 'EP-GUEST-1002', cat: 'VIP' },
                                    { row: '#03', action: 'INSERT', name: 'Raka Aditya', ref: 'EP-GUEST-1008', cat: 'Regular' },
                                ].map((item) => (
                                    <TableRow key={item.row}>
                                        <TableCell className="font-mono text-xs">{item.row}</TableCell>
                                        <TableCell><Badge variant={item.action === 'INSERT' ? 'primary' : 'neutral'}>{item.action}</Badge></TableCell>
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell className="font-mono text-xs">{item.ref}</TableCell>
                                        <TableCell><Badge variant="secondary">{item.cat}</Badge></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-center gap-2 text-xs text-muted-foreground">
                            <ShieldAlert className="h-4 w-4 text-foreground shrink-0" />
                            <span><strong>Safety invariant:</strong> Committing will NOT trigger any automated email or message.</span>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2.5 border-t border-border pt-4">
                        <Button variant="outline" onClick={() => setStep(3)} className="w-full sm:w-auto"><ArrowLeft className="mr-2 h-4 w-4" /> {t('action.back', 'Back')}</Button>
                        <Button variant="default" onClick={() => setStep(5)} className="w-full sm:w-auto">Commit Import Batch <Check className="ml-2 h-4 w-4" /></Button>
                    </CardFooter>
                </Card>
            )}

            {step === 5 && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-6 w-6 text-foreground" />
                            <CardTitle>5. Import Batch Committed Successfully</CardTitle>
                        </div>
                        <CardDescription>Batch #IMP-2026-002 was committed idempotently. 148 attendee records are now active in the event.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 rounded-lg border border-border bg-card space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-muted-foreground">Committed at:</span><span className="font-mono">2026-10-12 20:30 UTC+7</span></div>
                            <div className="flex justify-between"><span className="text-muted-foreground">New records added:</span><span className="font-medium">142</span></div>
                            <div className="flex justify-between"><span className="text-muted-foreground">Profiles updated:</span><span className="font-medium">6</span></div>
                            <div className="flex justify-between"><span className="text-muted-foreground">Messages dispatched:</span><span className="font-medium">0 (Approval required for campaigns)</span></div>
                        </div>
                        <div className="pt-2">
                            <Button variant="outline" size="sm" className="w-full sm:w-auto">
                                <Download className="mr-2 h-4 w-4" />
                                {t('action.downloadAudit', 'Download Audit Log (.csv)')}
                            </Button>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col sm:flex-row sm:justify-end gap-2.5 border-t border-border pt-4">
                        <Link href="/participants" className="w-full sm:w-auto"><Button variant="default" className="w-full sm:w-auto">Return to Participant Directory</Button></Link>
                    </CardFooter>
                </Card>
            )}
        </AdminLayout>
    );
}
