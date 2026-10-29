import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';

interface Asset {
    id: number;
    purpose: string;
    external_url?: string | null;
    path?: string | null;
    published_at?: string | null;
    visibility: string;
}

interface LinkForm {
    url: string;
    purpose: string;
    visibility: string;
}

interface AssetsPanelProps {
    event: { id: number; name: string };
    assets: Asset[];
    linkForm: LinkForm;
    onLinkFormChange: (form: LinkForm) => void;
    assetFile: File | null;
    onAssetFileChange: (file: File | null) => void;
    onLinkSubmit: (e: React.FormEvent) => void;
    onAssetUpload: (e: React.FormEvent) => void;
}

export function AssetsPanel({
    event,
    assets,
    linkForm,
    onLinkFormChange,
    assetFile,
    onAssetFileChange,
    onLinkSubmit,
    onAssetUpload,
}: AssetsPanelProps) {
    return (
        <div className="space-y-4">
            <form onSubmit={onLinkSubmit} className="flex flex-wrap gap-2 rounded-lg border p-4">
                <Input
                    type="url"
                    required
                    placeholder="https://..."
                    value={linkForm.url}
                    onChange={(e) => onLinkFormChange({ ...linkForm, url: e.target.value })}
                />
                <Input
                    required
                    placeholder="Tujuan tautan"
                    value={linkForm.purpose}
                    onChange={(e) => onLinkFormChange({ ...linkForm, purpose: e.target.value })}
                />
                <select
                    value={linkForm.visibility}
                    onChange={(e) => onLinkFormChange({ ...linkForm, visibility: e.target.value })}
                    className="rounded border bg-card p-2 text-sm"
                >
                    <option value="private">Staf</option>
                    <option value="participant">Peserta</option>
                    <option value="public">Publik</option>
                </select>
                <Button type="submit">Simpan tautan</Button>
            </form>

            <form onSubmit={onAssetUpload} className="flex flex-wrap items-center gap-2 rounded-lg border p-4">
                <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => onAssetFileChange(e.target.files?.[0] ?? null)}
                />
                <Button type="submit" disabled={!assetFile}>
                    Unggah dokumen
                </Button>
            </form>

            {assets.map((asset) => (
                <div key={asset.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                    <div>
                        {asset.purpose} · {asset.visibility}
                        {asset.external_url && <p className="break-all">{asset.external_url}</p>}
                    </div>
                    <div className="flex gap-2">
                        {asset.path && (
                            <a
                                href={`/events/${event.id}/communications/assets/${asset.id}/download`}
                                className="underline"
                            >
                                Unduh
                            </a>
                        )}
                        {!asset.published_at && (
                            <Button
                                size="sm"
                                onClick={() =>
                                    router.post(
                                        `/events/${event.id}/communications/assets/${asset.id}/publish`,
                                        {},
                                        { preserveScroll: true },
                                    )
                                }
                            >
                                Publikasikan
                            </Button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
