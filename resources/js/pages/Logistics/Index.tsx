import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { mockTransportRuns, mockRooms, mockBaggage, BaggageItem } from '@/mock/logistics';
import { useTranslation } from '@/lib/i18n';
import {
    Truck,
    Hotel,
    Luggage,
    Clock,
    MapPin,
    Check,
} from 'lucide-react';

type LogisticsTab = 'transport' | 'rooms' | 'baggage';

export default function LogisticsIndex() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<LogisticsTab>('transport');
    const [activeBaggage, setActiveBaggage] = useState<BaggageItem | null>(null);

    const tabs: { id: LogisticsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { id: 'transport', label: t('logistics.tabTransport', '1. Transport Runs'), icon: Truck },
        { id: 'rooms', label: t('logistics.tabRooms', '2. Room Allocation'), icon: Hotel },
        { id: 'baggage', label: t('logistics.tabBaggage', '3. Baggage Tracking'), icon: Luggage },
    ];

    return (
        <AdminLayout>
            <Head title={t('logistics.title', 'Participant Logistics')} />

            <PageHeader
                title={t('logistics.title', 'Participant Logistics')}
                description={t('logistics.desc', 'Manage guest arrivals, ground transport vehicle runs, hotel accommodation, and baggage tracking.')}
                breadcrumbs={[{ label: 'Operations' }, { label: 'Logistics' }]}
            />

            <div className="flex items-center gap-2 mb-6 border-b border-border pb-3 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm rounded-md font-medium transition-colors shrink-0 whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'bg-accent text-accent-foreground font-semibold'
                                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'transport' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {mockTransportRuns.map((run) => {
                            const percent = Math.round((run.assignedCount / run.capacity) * 100);
                            return (
                                <Card key={run.id}>
                                    <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-base">{run.name}</CardTitle>
                                            <Badge variant={run.status === 'boarding' ? 'primary' : 'neutral'}>
                                                {run.status}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground font-mono">{run.vehicle}</p>
                                    </CardHeader>
                                    <CardContent className="space-y-3 pt-2">
                                        <div className="text-xs space-y-1">
                                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                                <span className="truncate">{run.route}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                                <Clock className="h-3.5 w-3.5 shrink-0" />
                                                <span>Departs: {run.departsAt}</span>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 pt-2 border-t border-border/60">
                                            <div className="flex justify-between text-xs font-medium">
                                                <span>Capacity</span>
                                                <span className="font-mono">
                                                    {run.assignedCount} / {run.capacity} passengers ({percent}%)
                                                </span>
                                            </div>
                                            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-primary h-full transition-all"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            )}

            {activeTab === 'rooms' && (
                <Table minWidth="min-w-[640px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Property / Hotel</TableHead>
                            <TableHead>Room Number</TableHead>
                            <TableHead>Room Type</TableHead>
                            <TableHead>Occupancy / Capacity</TableHead>
                            <TableHead>Assigned Guests</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockRooms.map((r) => {
                            const isFull = r.occupiedCount >= r.capacity;
                            return (
                                <TableRow key={r.id}>
                                    <TableCell className="font-medium">{r.property}</TableCell>
                                    <TableCell className="font-mono text-xs">{r.roomNumber}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{r.type}</Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs">
                                        {r.occupiedCount} / {r.capacity} beds
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        {r.guests.join(', ')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge
                                            variant={isFull ? 'neutral' : 'primary'}
                                            icon={<Check className="h-3 w-3" />}
                                        >
                                            {isFull ? 'Full' : 'Available'}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            )}

            {activeTab === 'baggage' && (
                <Table minWidth="min-w-[640px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tag Reference</TableHead>
                            <TableHead>Guest Owner</TableHead>
                            <TableHead>Current Location</TableHead>
                            <TableHead>Custody Status</TableHead>
                            <TableHead>Last Updated</TableHead>
                            <TableHead className="text-right">Timeline</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockBaggage.map((b) => (
                            <TableRow key={b.id}>
                                <TableCell className="font-mono text-xs font-semibold">{b.tagReference}</TableCell>
                                <TableCell className="font-medium">{b.guestName}</TableCell>
                                <TableCell className="text-xs">{b.location}</TableCell>
                                <TableCell>
                                    <Badge variant={b.currentStatus === 'delivered' ? 'neutral' : 'primary'}>
                                        {b.currentStatus}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">{b.lastUpdated}</TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setActiveBaggage(b)}
                                    >
                                        {t('action.details', 'Details')}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}

            <Sheet
                open={Boolean(activeBaggage)}
                onClose={() => setActiveBaggage(null)}
                title="Baggage Custody Log"
                description={activeBaggage ? `Tag #${activeBaggage.tagReference}` : ''}
            >
                {activeBaggage && (
                    <div className="space-y-6 text-sm">
                        <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-2">
                            <p className="text-xs text-muted-foreground">Guest Owner</p>
                            <h3 className="text-base font-semibold">{activeBaggage.guestName}</h3>
                            <p className="text-xs text-muted-foreground">Current Location: {activeBaggage.location}</p>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                                Custody Audit Trail
                            </h4>
                            <div className="space-y-3 pl-2 border-l-2 border-border ml-2 text-xs">
                                {activeBaggage.timeline.map((entry, idx) => (
                                    <div key={idx} className="space-y-0.5 relative">
                                        <div className="h-2 w-2 rounded-full bg-primary absolute -left-[13px] top-1" />
                                        <div className="flex items-center justify-between font-medium">
                                            <span>{entry.location}</span>
                                            <span className="text-muted-foreground font-mono">{entry.time}</span>
                                        </div>
                                        <p className="text-muted-foreground">
                                            Status: <span className="capitalize">{entry.status}</span> · Handled by: {entry.actor}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </Sheet>
        </AdminLayout>
    );
}
