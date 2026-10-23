import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface AddParticipantModalProps {
    open: boolean;
    onClose: () => void;
    categories: { id: number; name: string; code: string }[];
    onSubmit: (data: {
        name: string;
        email: string;
        phone: string;
        organization: string;
        categoryId: string;
    }) => void;
}

export function AddParticipantModal({
    open,
    onClose,
    categories,
    onSubmit,
}: AddParticipantModalProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [organization, setOrganization] = useState('');
    const [categoryId, setCategoryId] = useState('');

    const handleSubmit = () => {
        if (!name.trim()) return;
        onSubmit({
            name,
            email,
            phone,
            organization,
            categoryId,
        });
        setName('');
        setEmail('');
        setPhone('');
        setOrganization('');
        setCategoryId('');
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Pendaftaran Peserta Manual"
            description="Tambahkan data peserta / atlet secara langsung ke event aktif."
        >
            <div className="space-y-3.5 pt-2">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Nama Lengkap (Wajib)</label>
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Pratama Arhan"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Email</label>
                    <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. pratama@alamtri.com"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Nomor HP / WhatsApp</label>
                    <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +628123456789"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Tim / Organisasi</label>
                    <Input
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="e.g. TIM BASKET BLUE"
                    />
                </div>
                {categories.length > 0 && (
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Kategori</label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="">Pilih Kategori...</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                <div className="flex justify-end gap-2 pt-3 border-t border-border">
                    <Button variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button variant="default" disabled={!name.trim()} onClick={handleSubmit}>
                        Simpan Peserta
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
