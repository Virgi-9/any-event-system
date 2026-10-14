import React, { useState } from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { ActivityItem } from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import { Users, UserPlus, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface EnrollmentDrawerProps {
    session: ActivityItem | null;
    open: boolean;
    onClose: () => void;
}

interface EnrolledGuest {
    id: string;
    name: string;
    category: string;
    organization: string;
    status: 'assigned' | 'confirmed' | 'waitlisted';
}

const initialEnrolledGuests: EnrolledGuest[] = [
    { id: 'eg_01', name: 'Budi Santoso', category: 'Speaker', organization: 'Nusantara Cloud Tech', status: 'confirmed' },
    { id: 'eg_02', name: 'Siti Rahmawati', category: 'VIP', organization: 'Fintech Maju Bersama', status: 'confirmed' },
    { id: 'eg_03', name: 'Agus Pratama', category: 'Regular', organization: 'PT Telko Digital', status: 'assigned' },
    { id: 'eg_04', name: 'Dewi Lestari', category: 'Regular', organization: 'Inovasi Data Corp', status: 'assigned' },
    { id: 'eg_05', name: 'Hendra Gunawan', category: 'Regular', organization: 'Global Software Lab', status: 'waitlisted' },
];

export function EnrollmentDrawer({ session, open, onClose }: EnrollmentDrawerProps) {
    const { t } = useTranslation();
    const [guests, setGuests] = useState<EnrolledGuest[]>(initialEnrolledGuests);
    const [newGuestName, setNewGuestName] = useState('');

    if (!session) return null;

    const handleAdd = () => {
        if (!newGuestName.trim()) return;
        const isFull = guests.filter((g) => g.status !== 'waitlisted').length >= session.capacity;
        const newEntry: EnrolledGuest = {
            id: `eg_${Date.now()}`,
            name: newGuestName,
            category: 'Regular',
            organization: 'Independent Guest',
            status: isFull ? 'waitlisted' : 'assigned',
        };
        setGuests((prev) => [newEntry, ...prev]);
        setNewGuestName('');
    };

    return (
        <Sheet
            open={open}
            onClose={onClose}
            title={t('agenda.drawerTitle', 'Session Attendance & Enrollments')}
            description={`${session.title} (${session.startTime} - ${session.endTime} WIB · ${session.location})`}
            width="wide"
        >
            <div className="p-6 space-y-5 overflow-y-auto h-full">
                {/* Metric Summary */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg border border-border bg-muted/40">
                        <span className="text-[11px] font-medium text-muted-foreground uppercase">{t('agenda.enrolledQuota', 'Enrolled')}</span>
                        <div className="text-xl font-bold font-mono text-foreground mt-0.5">
                            {session.enrolledCount} / {session.capacity}
                        </div>
                    </div>
                    <div className="p-3 rounded-lg border border-border bg-muted/40">
                        <span className="text-[11px] font-medium text-muted-foreground uppercase">{t('agenda.confirmedCount', 'Confirmed')}</span>
                        <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                            {guests.filter((g) => g.status === 'confirmed').length}
                        </div>
                    </div>
                    <div className="p-3 rounded-lg border border-border bg-muted/40">
                        <span className="text-[11px] font-medium text-muted-foreground uppercase">{t('agenda.waitlistCount', 'Waitlisted')}</span>
                        <div className="text-xl font-bold font-mono text-amber-500 mt-0.5">
                            {session.waitlistCount || guests.filter((g) => g.status === 'waitlisted').length}
                        </div>
                    </div>
                </div>

                {/* Quick Add Form */}
                <div className="flex gap-2">
                    <Input
                        placeholder={t('agenda.addParticipantPlaceholder', 'Quick assign participant by name...')}
                        value={newGuestName}
                        onChange={(e) => setNewGuestName(e.target.value)}
                    />
                    <Button variant="default" onClick={handleAdd}>
                        <UserPlus className="mr-1.5 h-4 w-4" />
                        {t('action.add', 'Assign')}
                    </Button>
                </div>

                {/* Roster Table */}
                <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('participants.colName', 'Participant')}</TableHead>
                                <TableHead>{t('participants.colCategory', 'Category')}</TableHead>
                                <TableHead>{t('participants.colStatus', 'Enrollment Status')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {guests.map((g) => (
                                <TableRow key={g.id}>
                                    <TableCell>
                                        <div className="font-medium text-sm text-foreground">{g.name}</div>
                                        <div className="text-xs text-muted-foreground">{g.organization}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-xs">
                                            {g.category}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {g.status === 'confirmed' && (
                                            <Badge variant="primary" className="bg-emerald-600 text-white">
                                                <CheckCircle2 className="mr-1 h-3 w-3" /> Confirmed
                                            </Badge>
                                        )}
                                        {g.status === 'assigned' && (
                                            <Badge variant="secondary">
                                                <Clock className="mr-1 h-3 w-3" /> Assigned
                                            </Badge>
                                        )}
                                        {g.status === 'waitlisted' && (
                                            <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
                                                <AlertTriangle className="mr-1 h-3 w-3" /> Waitlisted
                                            </Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </Sheet>
    );
}
