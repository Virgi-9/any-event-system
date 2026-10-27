import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';

interface RoleOption {
    id: number | string;
    name: string;
    slug: string;
}

interface EventOption {
    id: number | string;
    name: string;
}

interface StaffUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    availableRoles: RoleOption[];
    availableEvents: EventOption[];
}

export function StaffUserModal({
    isOpen,
    onClose,
    availableRoles,
    availableEvents,
}: StaffUserModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [roleId, setRoleId] = useState<string>('');
    const [eventId, setEventId] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        router.post(
            '/staff',
            {
                name,
                email,
                password,
                role_id: roleId ? Number(roleId) : null,
                event_id: eventId ? Number(eventId) : null,
            },
            {
                onSuccess: () => {
                    setName('');
                    setEmail('');
                    setPassword('');
                    setRoleId('');
                    setEventId('');
                    onClose();
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            title="Tambah Akun Staff Baru"
            maxWidth="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <FormField label="Nama Lengkap" required>
                        <Input
                            placeholder="Contoh: Jonni Pratama"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </FormField>

                    <FormField label="Alamat Email" required>
                        <Input
                            type="email"
                            placeholder="staff@adaro-alamtri.id"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </FormField>

                    <FormField label="Password" required>
                        <Input
                            type="password"
                            placeholder="Minimal 6 karakter"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </FormField>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormField label="Peran (Role)">
                            <select
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring"
                                value={roleId}
                                onChange={(e) => setRoleId(e.target.value)}
                            >
                                <option value="">Pilih Peran...</option>
                                {availableRoles.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.name}
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        <FormField label="Event Lingkup">
                            <select
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring"
                                value={eventId}
                                onChange={(e) => setEventId(e.target.value)}
                            >
                                <option value="">Semua Event (System)</option>
                                {availableEvents.map((ev) => (
                                    <option key={ev.id} value={ev.id}>
                                        {ev.name}
                                    </option>
                                ))}
                            </select>
                        </FormField>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={isSubmitting || !name || !email || !password}>
                            {isSubmitting ? 'Menyimpan...' : 'Buat Akun Staff'}
                        </Button>
                    </div>
                </form>
        </Dialog>
    );
}
