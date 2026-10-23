import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Sheet } from '@/components/ui/Sheet';
import { Dialog } from '@/components/ui/Dialog';
import { ParticipantItem } from '@/mock/participants';
import { ParticipantMobileCard } from './components/ParticipantMobileCard';
import { useTranslation } from '@/lib/i18n';
import {
    Search,
    UploadCloud,
    Filter,
    QrCode,
    Mail,
    Phone,
    Building2,
    Plus,
    UserPlus,
} from 'lucide-react';

interface ParticipantsIndexProps {
    participants?: ParticipantItem[];
    event?: { id: string; name: string; slug: string } | null;
    categories?: { id: number; name: string; code: string }[];
}

export default function ParticipantsIndex({
    participants = [],
    event,
    categories = [],
}: ParticipantsIndexProps) {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [activeGuest, setActiveGuest] = useState<ParticipantItem | null>(null);

    // Modal state for adding participant manual
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPhone, setNewPhone] = useState('');
    const [newOrg, setNewOrg] = useState('');
    const [newCategoryId, setNewCategoryId] = useState('');

    const filtered = (participants || []).filter((p) => {
        if (!p) return false;
        const name = p.name || '';
        const reference = p.reference || '';
        const org = p.organization || '';
        const matchesSearch =
            name.toLowerCase().includes(search.toLowerCase()) ||
            reference.toLowerCase().includes(search.toLowerCase()) ||
            org.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const categoryList =
        categories.length > 0
            ? ['all', ...categories.map((c) => c.name)]
            : ['all'];

    const handleCreateParticipant = () => {
        if (!event) return;
        router.post('/participants', {
            event_id: event.id,
            name: newName,
            email: newEmail,
            phone: newPhone,
            organization: newOrg,
            category_id: newCategoryId || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsAddOpen(false);
                setNewName('');
                setNewEmail('');
                setNewPhone('');
                setNewOrg('');
            },
        });
    };

    return (
        <AdminLayout>
            <Head title={t('participants.title', 'Participant Directory')} />

            <PageHeader
                title={t('participants.title', 'Participant Directory')}
                description={
                    event
                        ? `${event.name} · ${t('participants.desc', 'Manage guest records, verify invitation & RSVP statuses, and view issued event pass credentials.')}`
                        : t('participants.desc', 'Manage guest records, verify invitation & RSVP statuses, and view issued event pass credentials.')
                }
                breadcrumbs={[{ label: 'Operations' }, { label: 'Participants' }]}
                action={
                    <div className="flex items-center gap-2">
                        {event && (
                            <Button variant="outline" onClick={() => setIsAddOpen(true)} className="gap-1.5">
                                <UserPlus className="h-4 w-4" />
                                Tambah Manual
                            </Button>
                        )}
                        <Link href="/participants/import">
                            <Button variant="default">
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {t('action.import', 'Import Dataset')}
                            </Button>
                        </Link>
                    </div>
                }
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                        placeholder={t('participants.searchPlaceholder', 'Search by name, reference code, or company...')}
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 sm:pb-0">
                    <Filter className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
                    {categoryList.map((cat) => (
                        <Button
                            key={cat}
                            variant={selectedCategory === cat ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCategory(cat)}
                            className="text-xs h-8 shrink-0"
                        >
                            {cat === 'all' ? t('participants.filterAll', 'All Categories') : cat}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
                <Table minWidth="min-w-[850px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t('participants.colReference', 'Reference')}</TableHead>
                            <TableHead>{t('participants.colName', 'Guest / Delegate')}</TableHead>
                            <TableHead>{t('participants.colOrganization', 'Organization / Tim')}</TableHead>
                            <TableHead>{t('participants.colCategory', 'Category')}</TableHead>
                            <TableHead>{t('participants.colRsvp', 'RSVP')}</TableHead>
                            <TableHead>{t('participants.colCheckIn', 'Check-In')}</TableHead>
                            <TableHead className="text-right">{t('participants.colAction', 'Actions')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-40 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-2 py-4">
                                        <p className="font-semibold text-foreground">Belum Ada Peserta Terdaftar</p>
                                        <p className="text-xs text-muted-foreground max-w-sm">
                                            Dataset peserta masih kosong. Upload spreadsheet peserta via tombol <strong>Import Dataset</strong> atau klik <strong>Tambah Manual</strong>.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-mono text-xs font-semibold">{p.reference}</TableCell>
                                    <TableCell>
                                        <div className="font-medium text-foreground">{p.name}</div>
                                        <div className="text-xs text-muted-foreground font-mono">{p.email || '-'}</div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-xs">{p.organization || '-'}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{p.category}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                p.rsvpStatus === 'accepted' || (p.rsvpStatus as string) === 'attending'
                                                    ? 'primary'
                                                    : p.rsvpStatus === 'pending'
                                                    ? 'neutral'
                                                    : 'outline'
                                            }
                                        >
                                            {p.rsvpStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {p.checkedIn ? (
                                            <Badge variant="primary">Checked-In</Badge>
                                        ) : (
                                            <Badge variant="outline">Not Checked In</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 px-2 text-xs"
                                            onClick={() => setActiveGuest(p)}
                                        >
                                            <QrCode className="mr-1 h-3.5 w-3.5" />
                                            {t('action.viewPass', 'Pass Details')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden space-y-3">
                {filtered.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-border rounded-lg text-sm text-muted-foreground">
                        Belum ada peserta terdaftar. Silakan import dataset spreadsheet atau tambah manual.
                    </div>
                ) : (
                    filtered.map((p) => (
                        <ParticipantMobileCard
                            key={p.id}
                            item={p}
                            participant={p}
                            onSelect={(guest) => setActiveGuest(guest)}
                            onViewPass={(guest) => setActiveGuest(guest)}
                        />
                    ))
                )}
            </div>

            {/* Sheet Detail Drawer */}
            <Sheet
                open={!!activeGuest}
                onClose={() => setActiveGuest(null)}
                title={t('participants.sheetTitle', 'Event Pass Credential')}
                description={`Reference: ${activeGuest?.reference || ''}`}
            >
                {activeGuest && (
                    <div className="space-y-6 pt-2">
                        <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center text-center space-y-3">
                            <div className="w-40 h-40 bg-white p-3 rounded-lg border border-border flex flex-col items-center justify-center">
                                <QrCode className="w-32 h-32 text-black" />
                                <span className="text-[10px] font-mono text-gray-700 tracking-wider">
                                    {activeGuest.reference}
                                </span>
                            </div>
                            <div>
                                <p className="font-bold text-base">{activeGuest.name}</p>
                                <p className="text-xs text-muted-foreground">{activeGuest.organization || 'Independent Delegate'}</p>
                            </div>
                            <div className="flex gap-1.5 flex-wrap justify-center">
                                <Badge variant="secondary">{activeGuest.category}</Badge>
                                <Badge variant={activeGuest.passStatus === 'active' ? 'primary' : 'outline'}>
                                    Pass: {activeGuest.passStatus.toUpperCase()}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-3 text-xs">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4 shrink-0" />
                                <span className="font-mono text-foreground">{activeGuest.email || '—'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-4 w-4 shrink-0" />
                                <span className="font-mono text-foreground">{activeGuest.phone || '—'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Building2 className="h-4 w-4 shrink-0" />
                                <span className="text-foreground">{activeGuest.organization || '—'}</span>
                            </div>
                        </div>

                        <div className="pt-2">
                            <a
                                href={`/portal?token=${encodeURIComponent(activeGuest.reference)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                                <QrCode className="h-3.5 w-3.5" />
                                Buka E-Pass di Portal Peserta
                            </a>
                        </div>
                    </div>
                )}
            </Sheet>

            {/* Add Participant Modal */}
            <Dialog
                open={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Pendaftaran Peserta Manual"
                description="Tambahkan data peserta / atlet secara langsung ke event aktif."
            >
                <div className="space-y-3.5 pt-2">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Nama Lengkap (Wajib)</label>
                        <Input
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="e.g. Pratama Arhan"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Email</label>
                        <Input
                            type="email"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            placeholder="e.g. pratama@alamtri.com"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Nomor HP / WhatsApp</label>
                        <Input
                            value={newPhone}
                            onChange={(e) => setNewPhone(e.target.value)}
                            placeholder="e.g. +628123456789"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Tim / Organisasi</label>
                        <Input
                            value={newOrg}
                            onChange={(e) => setNewOrg(e.target.value)}
                            placeholder="e.g. TIM BASKET BLUE"
                        />
                    </div>
                    {categories.length > 0 && (
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">Kategori</label>
                            <select
                                value={newCategoryId}
                                onChange={(e) => setNewCategoryId(e.target.value)}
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
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                            Batal
                        </Button>
                        <Button variant="default" disabled={!newName.trim()} onClick={handleCreateParticipant}>
                            Simpan Peserta
                        </Button>
                    </div>
                </div>
            </Dialog>
        </AdminLayout>
    );
}
