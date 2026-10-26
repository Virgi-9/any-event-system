import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/Button';

interface ImportBatch {
    id: number;
    fileName: string;
    status: string;
    headers: string[];
    validRows: number;
    invalidRows: number;
    rows: { rowNumber: number; status: string; parsed: Record<string, string> | null; errors: string[] }[];
}

interface RosterImportPanelProps {
    eventId: string;
    competitionId: string;
    batches: ImportBatch[];
}

const fields = [
    { key: 'reference', label: 'Referensi entri', required: true },
    { key: 'display_name', label: 'Nama entri', required: true },
    { key: 'registration_number', label: 'Nomor registrasi peserta', required: true },
    { key: 'role', label: 'Peran (captain/member/substitute)', required: true },
    { key: 'team_id', label: 'ID tim', required: false },
    { key: 'seed', label: 'Seed', required: false },
] as const;

export function RosterImportPanel({ eventId, competitionId, batches }: RosterImportPanelProps) {
    const [file, setFile] = useState<File | null>(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [commitValidOnly, setCommitValidOnly] = useState(false);
    const batch = batches.find((item) => item.id === selectedId) ?? batches[0];
    const base = `/events/${eventId}/competitions/${competitionId}/roster-imports`;

    useEffect(() => {
        if (!batch) return;
        const guesses: Record<string, string> = {};
        fields.forEach((field) => {
            const index = batch.headers.findIndex((header) => header.trim().toLowerCase() === field.key);
            guesses[field.key] = index >= 0 ? String(index) : '';
        });
        setMapping(guesses);
    }, [batch?.id]);

    const handleUpload = (event: React.FormEvent) => {
        event.preventDefault();
        if (!file) return;
        router.post(base, { file }, { forceFormData: true, preserveScroll: true, onSuccess: () => setFile(null) });
    };

    const handleMap = (event: React.FormEvent) => {
        event.preventDefault();
        if (!batch) return;
        const chosen = Object.fromEntries(Object.entries(mapping).filter(([, value]) => value !== '').map(([key, value]) => [key, Number(value)]));
        router.post(`${base}/${batch.id}/map`, { mapping: chosen }, { preserveScroll: true });
    };

    return (
        <section className="space-y-4 rounded-lg border bg-card p-4">
            <h2 className="text-lg font-semibold">Impor roster kompetisi</h2>
            <p className="text-sm text-muted-foreground">Satu baris berisi satu peserta. Gunakan referensi entri yang sama untuk mengelompokkan anggota tim atau pasangan.</p>
            <form onSubmit={handleUpload} className="flex flex-wrap items-center gap-2">
                <input type="file" accept=".csv,.xlsx" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
                <Button type="submit" disabled={!file}>Unggah roster</Button>
            </form>
            {batches.length > 0 && <select value={batch?.id ?? ''} onChange={(event) => setSelectedId(Number(event.target.value))} className="w-full rounded border bg-card p-2 text-sm">
                {batches.map((item) => <option key={item.id} value={item.id}>{item.fileName} · {item.status}</option>)}
            </select>}
            {batch && batch.status !== 'committed' && (
                <form onSubmit={handleMap} className="space-y-3">
                    <div className="grid gap-2 sm:grid-cols-2">
                        {fields.map((field) => <label key={field.key} className="text-sm">
                            {field.label}{field.required ? ' *' : ''}
                            <select required={field.required} value={mapping[field.key] ?? ''} onChange={(event) => setMapping((current) => ({ ...current, [field.key]: event.target.value }))} className="mt-1 w-full rounded border bg-card p-2">
                                <option value="">Pilih kolom</option>
                                {batch.headers.map((header, index) => <option key={index} value={index}>{header || `Kolom ${index + 1}`}</option>)}
                            </select>
                        </label>)}
                    </div>
                    <Button type="submit">Tinjau pemetaan</Button>
                </form>
            )}
            {batch?.status === 'reviewed' && (
                <div className="space-y-2">
                    <p className="text-sm">{batch.validRows} baris valid · {batch.invalidRows} baris perlu diperbaiki</p>
                    <div className="max-h-64 space-y-1 overflow-y-auto text-xs">{batch.rows.map((row) => <div key={row.rowNumber} className="rounded border p-2">Baris {row.rowNumber}: {row.status} · {row.parsed?.reference ?? ''} · {row.parsed?.registration_number ?? ''} {row.errors.join('; ')}</div>)}</div>
                    {batch.invalidRows > 0 && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={commitValidOnly} onChange={(event) => setCommitValidOnly(event.target.checked)} />Lewati baris invalid saat commit</label>}
                    <Button onClick={() => router.post(`${base}/${batch.id}/commit`, { commit_valid_only: commitValidOnly }, { preserveScroll: true })} disabled={batch.invalidRows > 0 && !commitValidOnly}>Commit baris valid</Button>
                </div>
            )}
        </section>
    );
}
