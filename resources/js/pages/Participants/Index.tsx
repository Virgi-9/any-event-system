import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Sheet } from '@/components/ui/Sheet';
import { mockParticipants, ParticipantItem } from '@/mock/participants';
import { ParticipantMobileCard } from './components/ParticipantMobileCard';
import { useTranslation } from '@/lib/i18n';
import {
    Search,
    UploadCloud,
    Check,
    Filter,
    QrCode,
    Mail,
    Phone,
    Building2,
} from 'lucide-react';

export default function ParticipantsIndex() {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [activeGuest, setActiveGuest] = useState<ParticipantItem | null>(null);

    const filtered = mockParticipants.filter((p) => {
        const matchesSearch =
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.reference.toLowerCase().includes(search.toLowerCase()) ||
            (p.organization && p.organization.toLowerCase().includes(search.toLowerCase()));
        const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <AdminLayout>
            <Head title={t('participants.title', 'Participant Directory')} />

            <PageHeader
                title={t('participants.title', 'Participant Directory')}
                description={t('participants.desc', 'Manage guest records, verify invitation & RSVP statuses, and view issued event pass credentials.')}
                breadcrumbs={[{ label: 'Operations' }, { label: 'Participants' }]}
                action={
                    <div className="flex items-center gap-2">
                        <Link href="/participants/import">
                            <Button variant="default">
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {t('action.import', 'Import Participants')}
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
                    <Filter className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:inline" />
                    {['all', 'VIP', 'Speaker', 'Competitor', 'Regular', 'Staff'].map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 sm:py-1 text-xs rounded-md font-medium transition-colors shrink-0 ${
                                selectedCategory === cat
                                    ? 'bg-secondary text-secondary-foreground font-semibold shadow-xs'
                                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                            }`}
                        >
                            {cat === 'all' ? t('participants.filterAll', 'All Categories') : cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="block md:hidden space-y-2.5">
                {filtered.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg text-xs">
                        No participants matching current filter query.
                    </div>
                ) : (
                    filtered.map((item) => (
                        <ParticipantMobileCard
                            key={item.id}
                            item={item}
                            onSelect={setActiveGuest}
                        />
                    ))
                )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block">
                <Table minWidth="min-w-[720px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Reference</TableHead>
                            <TableHead>Name & Organization</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Approval</TableHead>
                            <TableHead>RSVP</TableHead>
                            <TableHead>Arrival Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No participants matching current filter query.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-mono text-xs font-medium">
                                        {item.reference}
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium text-foreground">{item.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.organization || 'Individual'}
                                            </p>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{item.category}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                item.approvalStatus === 'approved'
                                                    ? 'primary'
                                                    : item.approvalStatus === 'pending'
                                                    ? 'secondary'
                                                    : 'destructive'
                                            }
                                        >
                                            {item.approvalStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                item.rsvpStatus === 'accepted'
                                                    ? 'neutral'
                                                    : item.rsvpStatus === 'pending'
                                                    ? 'outline'
                                                    : 'destructive'
                                            }
                                        >
                                            {item.rsvpStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {item.checkedIn ? (
                                            <Badge variant="neutral" icon={<Check className="h-3 w-3 text-foreground" />}>
                                                {t('status.checkedIn', 'Checked In')} ({item.checkedInAt})
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline">{t('status.notArrived', 'Not Arrived')}</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setActiveGuest(item)}
                                        >
                                            {t('action.details', 'Details')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Sheet
                open={Boolean(activeGuest)}
                onClose={() => setActiveGuest(null)}
                title="Participant Overview"
                description={activeGuest ? `Public Reference: ${activeGuest.reference}` : ''}
            >
                {activeGuest && (
                    <div className="space-y-6 text-sm">
                        <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-3">
                            <div>
                                <h3 className="text-base font-semibold text-foreground">{activeGuest.name}</h3>
                                <p className="text-xs text-muted-foreground">{activeGuest.organization || 'Individual Attendee'}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">{activeGuest.category}</Badge>
                                <Badge variant={activeGuest.passStatus === 'active' ? 'neutral' : 'destructive'}>
                                    Pass: {activeGuest.passStatus}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                                Contact Information (Snapshot)
                            </h4>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="h-4 w-4 shrink-0" />
                                    <span>{activeGuest.email || 'Email absent in source file'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Phone className="h-4 w-4 shrink-0" />
                                    <span>{activeGuest.phone || 'Phone number not provided'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Building2 className="h-4 w-4 shrink-0" />
                                    <span>{activeGuest.organization || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 border-t border-border pt-4">
                            <h4 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                                Operational Statuses
                            </h4>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-md border border-border bg-card">
                                    <p className="text-xs text-muted-foreground">Registration</p>
                                    <p className="font-medium capitalize mt-0.5">{activeGuest.registrationStatus}</p>
                                </div>
                                <div className="p-3 rounded-md border border-border bg-card">
                                    <p className="text-xs text-muted-foreground">Approval</p>
                                    <p className="font-medium capitalize mt-0.5">{activeGuest.approvalStatus}</p>
                                </div>
                                <div className="p-3 rounded-md border border-border bg-card">
                                    <p className="text-xs text-muted-foreground">RSVP Status</p>
                                    <p className="font-medium capitalize mt-0.5">{activeGuest.rsvpStatus}</p>
                                </div>
                                <div className="p-3 rounded-md border border-border bg-card">
                                    <p className="text-xs text-muted-foreground">Pass Access</p>
                                    <p className="font-medium capitalize mt-0.5">{activeGuest.checkedIn ? 'Checked In' : 'Pending Scan'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-border pt-4 flex flex-col gap-2">
                            <Button variant="outline" className="w-full justify-center">
                                <QrCode className="mr-2 h-4 w-4" />
                                Reissue Pass QR
                            </Button>
                        </div>
                    </div>
                )}
            </Sheet>
        </AdminLayout>
    );
}
