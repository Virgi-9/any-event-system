import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { UserPlus, Search, ShieldCheck, UserCog } from 'lucide-react';
import { StaffUserModal } from './components/StaffUserModal';
import { EventAssignmentDrawer } from './components/EventAssignmentDrawer';
import { StaffMobileCard } from './components/StaffMobileCard';

interface StaffAssignmentItem {
    id: string;
    roleName: string;
    roleSlug: string;
    eventName: string;
    scopeKey: string;
    active: boolean;
}

interface StaffUserItem {
    id: string;
    name: string;
    email: string;
    createdAt?: string;
    assignments: StaffAssignmentItem[];
}

interface StaffIndexProps {
    staffList: StaffUserItem[];
    availableRoles: { id: number | string; name: string; slug: string }[];
    availableEvents: { id: number | string; name: string; slug: string }[];
}

export default function StaffIndex({
    staffList = [],
    availableRoles = [],
    availableEvents = [],
}: StaffIndexProps) {
    const [search, setSearch] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [activeUserForDrawer, setActiveUserForDrawer] = useState<StaffUserItem | null>(null);

    const filtered = staffList.filter(
        (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AdminLayout>
            <Head title="Manajemen Staff & Wewenang" />

            <PageHeader
                title="Manajemen Staff & Wewenang"
                description="Kelola akun personil internal, penetapan peran (role), dan pembatasan wewenang lingkup event."
                breadcrumbs={[{ label: 'Admin', href: '/admin' }, { label: 'Staff & Tim' }]}
                action={
                    <Button onClick={() => setIsAddModalOpen(true)}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Tambah Staff Baru
                    </Button>
                }
            />

            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 max-w-md">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input
                            placeholder="Cari nama atau email staff..."
                            className="pl-9"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block rounded-lg border bg-card">
                    <Table minWidth="min-w-[700px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Staff</TableHead>
                                <TableHead>Email Akun</TableHead>
                                <TableHead>Penugasan & Peran</TableHead>
                                <TableHead>Terdaftar</TableHead>
                                <TableHead className="text-right">Tindakan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-40 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-2 py-6">
                                            <ShieldCheck className="h-8 w-8 text-muted-foreground/60" />
                                            <p className="font-semibold text-foreground">Tidak Ada Staff Ditemukan</p>
                                            <p className="text-xs text-muted-foreground max-w-sm">
                                                {search
                                                    ? 'Tidak ada akun staff yang cocok dengan pencarian kata kunci.'
                                                    : 'Belum ada akun staff tambahan. Klik tombol Tambah Staff Baru untuk mulai mendaftarkan personil.'}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((staff) => (
                                    <TableRow key={staff.id}>
                                        <TableCell>
                                            <div className="font-semibold text-foreground">{staff.name}</div>
                                            <div className="text-xs text-muted-foreground font-mono">ID #{staff.id}</div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">{staff.email}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1.5">
                                                {staff.assignments.length === 0 ? (
                                                    <span className="text-xs text-muted-foreground italic">
                                                        Belum ada penugasan
                                                    </span>
                                                ) : (
                                                    staff.assignments.map((asg) => (
                                                        <Badge
                                                            key={asg.id}
                                                            variant="primary"
                                                            title={`Lingkup: ${asg.eventName} (${asg.scopeKey})`}
                                                        >
                                                            {asg.roleName}
                                                        </Badge>
                                                    ))
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {staff.createdAt || '-'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="outline"
                                                className="min-h-[44px] text-xs"
                                                onClick={() => setActiveUserForDrawer(staff)}
                                            >
                                                <UserCog className="mr-1.5 h-3.5 w-3.5" />
                                                Kelola Penugasan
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
                            {search
                                ? 'Tidak ada akun staff yang cocok dengan kata kunci pencarian.'
                                : 'Belum ada akun staff tambahan. Klik tombol Tambah Staff Baru untuk mulai mendaftarkan personil.'}
                        </div>
                    ) : (
                        filtered.map((staff) => (
                            <StaffMobileCard
                                key={staff.id}
                                staff={staff}
                                onManageAssignments={(s) => setActiveUserForDrawer(s)}
                            />
                        ))
                    )}
                </div>
            </div>

            <StaffUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                availableRoles={availableRoles}
                availableEvents={availableEvents}
            />

            <EventAssignmentDrawer
                user={activeUserForDrawer}
                isOpen={activeUserForDrawer !== null}
                onClose={() => setActiveUserForDrawer(null)}
                availableRoles={availableRoles}
                availableEvents={availableEvents}
            />
        </AdminLayout>
    );
}
