import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Badge } from '@/components/ui/Badge';
import { Trash2, Plus, ShieldCheck } from 'lucide-react';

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
    assignments: StaffAssignmentItem[];
}

interface EventAssignmentDrawerProps {
    user: StaffUserItem | null;
    isOpen: boolean;
    onClose: () => void;
    availableRoles: { id: number | string; name: string }[];
    availableEvents: { id: number | string; name: string }[];
}

export function EventAssignmentDrawer({
    user,
    isOpen,
    onClose,
    availableRoles,
    availableEvents,
}: EventAssignmentDrawerProps) {
    const [roleId, setRoleId] = useState<string>('');
    const [eventId, setEventId] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!user) return null;

    const handleAssign = (e: React.FormEvent) => {
        e.preventDefault();
        if (!roleId) return;

        setIsSubmitting(true);
        router.post(
            `/staff/${user.id}/assign`,
            {
                user_id: Number(user.id),
                role_id: Number(roleId),
                event_id: eventId ? Number(eventId) : null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRoleId('');
                    setEventId('');
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    const handleRevoke = (assignmentId: string) => {
        if (!confirm('Cabut penugasan peran ini dari staff?')) return;

        router.delete(`/staff/assignments/${assignmentId}`, {
            preserveScroll: true,
        });
    };

    return (
        <Sheet
            open={isOpen}
            onClose={onClose}
            title="Penugasan Peran & Event"
            description={`Kelola wewenang untuk ${user.name} (${user.email})`}
        >
            <div className="space-y-6">
                <form onSubmit={handleAssign} className="p-4 rounded-lg border bg-muted/40 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Beri Penugasan Baru
                    </h4>

                    <FormField label="Pilih Peran" required>
                        <select
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring min-h-[44px]"
                            value={roleId}
                            onChange={(e) => setRoleId(e.target.value)}
                            required
                        >
                            <option value="">Pilih Peran...</option>
                            {availableRoles.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name}
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <FormField label="Pilih Event">
                        <select
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring min-h-[44px]"
                            value={eventId}
                            onChange={(e) => setEventId(e.target.value)}
                        >
                            <option value="">Semua Event (System-Wide)</option>
                            {availableEvents.map((ev) => (
                                <option key={ev.id} value={ev.id}>
                                    {ev.name}
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <Button type="submit" size="sm" className="w-full mt-2 min-h-[44px] sm:min-h-0" disabled={isSubmitting || !roleId}>
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        {isSubmitting ? 'Menyimpan...' : 'Tambahkan Penugasan'}
                    </Button>
                </form>

                <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Daftar Penugasan Aktif ({user.assignments.length})
                    </h4>

                    {user.assignments.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-3 border rounded-md border-dashed text-center">
                            Belum ada peran atau event yang ditugaskan ke staff ini.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {user.assignments.map((asg) => (
                                <div
                                    key={asg.id}
                                    className="flex items-center justify-between p-3 border rounded-md bg-card"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="primary">{asg.roleName}</Badge>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                {asg.scopeKey}
                                            </span>
                                        </div>
                                        <p className="text-xs font-medium text-foreground">{asg.eventName}</p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:bg-destructive/10 min-h-[44px] min-w-[44px] p-0 flex items-center justify-center rounded-md"
                                        onClick={() => handleRevoke(asg.id)}
                                        title="Cabut Penugasan"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Sheet>
    );
}
