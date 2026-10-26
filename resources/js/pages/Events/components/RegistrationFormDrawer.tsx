import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { FormField } from '@/components/ui/FormField';
import { FileText, Plus, Power, RefreshCw, CheckCircle2 } from 'lucide-react';

interface FormItem {
    id: string;
    name: string;
    accessMode: string;
    version: number;
    enabled: boolean;
    fields: { key: string; label: string; type: string; required: boolean }[];
    responsesCount: number;
}

interface RegistrationFormDrawerProps {
    eventId: string | null;
    eventName?: string;
    isOpen: boolean;
    onClose: () => void;
}

export function RegistrationFormDrawer({
    eventId,
    eventName = 'Event',
    isOpen,
    onClose,
}: RegistrationFormDrawerProps) {
    const [forms, setForms] = useState<FormItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newFormName, setNewFormName] = useState('');
    const [newAccessMode, setNewAccessMode] = useState<'public' | 'invitation'>('public');

    const fetchForms = async () => {
        if (!eventId) return;
        setIsLoading(true);
        try {
            const res = await fetch(`/events/${eventId}/forms`, {
                headers: { Accept: 'application/json' },
            });
            const data = await res.json();
            setForms(data.forms || []);
        } catch {
            setForms([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && eventId) {
            fetchForms();
        }
    }, [isOpen, eventId]);

    const handleCreateForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFormName.trim() || !eventId) return;

        router.post(
            `/events/${eventId}/forms`,
            {
                name: newFormName.trim(),
                access_mode: newAccessMode,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNewFormName('');
                    setIsCreating(false);
                    fetchForms();
                },
            }
        );
    };

    const handleToggleForm = (formId: string) => {
        if (!eventId) return;
        router.post(`/events/${eventId}/forms/${formId}/toggle`, {}, {
            preserveScroll: true,
            onSuccess: () => fetchForms(),
        });
    };

    return (
        <Sheet
            open={isOpen}
            onClose={onClose}
            title="Formulir Registrasi Event"
            description={`Kelola formulir pendaftaran untuk ${eventName}`}
            width="wide"
        >
            <div className="space-y-5">
                    {!isCreating ? (
                        <Button
                            size="sm"
                            className="w-full"
                            onClick={() => setIsCreating(true)}
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            Buat Formulir Baru
                        </Button>
                    ) : (
                        <form onSubmit={handleCreateForm} className="p-4 rounded-lg border bg-muted/40 space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                                Desain Formulir Baru
                            </h4>

                            <FormField label="Nama Formulir" required>
                                <Input
                                    placeholder="Contoh: Pendaftaran Delegasi Utama"
                                    value={newFormName}
                                    onChange={(e) => setNewFormName(e.target.value)}
                                    required
                                />
                            </FormField>

                            <FormField label="Mode Akses">
                                <select
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring"
                                    value={newAccessMode}
                                    onChange={(e) => setNewAccessMode(e.target.value as any)}
                                >
                                    <option value="public">Terbuka untuk Umum (Public)</option>
                                    <option value="invitation">Khusus Undangan (Invitation Only)</option>
                                </select>
                            </FormField>

                            <div className="flex gap-2 pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsCreating(false)}
                                    className="flex-1"
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    className="flex-1"
                                    disabled={!newFormName.trim()}
                                >
                                    Simpan Formulir
                                </Button>
                            </div>
                        </form>
                    )}

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                                Daftar Formulir Aktif
                            </h4>
                            {isLoading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                        </div>

                        {forms.length === 0 && !isLoading ? (
                            <p className="text-xs text-muted-foreground p-6 border rounded-lg border-dashed text-center">
                                Belum ada formulir registrasi untuk event ini. Klik tombol di atas untuk membuat formulir.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {forms.map((f) => (
                                    <div key={f.id} className="p-4 rounded-lg border bg-card space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-sm text-foreground">{f.name}</span>
                                                <Badge variant={f.enabled ? 'primary' : 'outline'}>
                                                    {f.enabled ? 'Aktif' : 'Non-Aktif'}
                                                </Badge>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 px-2 text-xs gap-1"
                                                onClick={() => handleToggleForm(f.id)}
                                            >
                                                <Power className="h-3.5 w-3.5" />
                                                {f.enabled ? 'Matikan' : 'Aktifkan'}
                                            </Button>
                                        </div>

                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                            <span>Mode: <strong className="text-foreground capitalize">{f.accessMode}</strong></span>
                                            <span>•</span>
                                            <span>Versi: <strong className="text-foreground font-mono">v{f.version}</strong></span>
                                            <span>•</span>
                                            <span>Respon: <strong className="text-foreground font-mono">{f.responsesCount}</strong></span>
                                        </div>

                                        <div className="pt-2 border-t border-border/60">
                                            <p className="text-[11px] font-medium text-muted-foreground mb-1">
                                                Kolom Isian ({f.fields.length}):
                                            </p>
                                            <div className="flex flex-wrap gap-1">
                                                {f.fields.map((fld) => (
                                                    <span
                                                        key={fld.key}
                                                        className="px-2 py-0.5 rounded text-[10px] border border-border bg-muted/40 font-mono"
                                                    >
                                                        {fld.label} {fld.required ? '*' : ''}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
        </Sheet>
    );
}
