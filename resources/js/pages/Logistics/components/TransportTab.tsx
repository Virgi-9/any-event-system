import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Clock, MapPin } from 'lucide-react';
import { ShuttleRowItem } from '../types';

interface TransportTabProps {
    shuttles: ShuttleRowItem[];
}

export const TransportTab: React.FC<TransportTabProps> = ({ shuttles }) => {
    return (
        <div className="space-y-4">
            <Table minWidth="min-w-[700px]">
                <TableHeader>
                    <TableRow>
                        <TableHead>Run Code</TableHead>
                        <TableHead>Vehicle & Driver</TableHead>
                        <TableHead>Route & Schedule</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {shuttles.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-32 text-center text-xs text-muted-foreground">
                                Belum ada jadwal armada shuttle yang didaftarkan.
                            </TableCell>
                        </TableRow>
                    ) : (
                        shuttles.map((run) => (
                            <TableRow key={run.id}>
                                <TableCell className="font-mono text-xs font-semibold">{run.runCode}</TableCell>
                                <TableCell>
                                    <div className="font-medium">{run.vehicle}</div>
                                    <div className="text-xs text-muted-foreground">{run.driver}</div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-xs font-medium flex items-center gap-1">
                                        <MapPin className="h-3 w-3 text-muted-foreground" />
                                        {run.route}
                                    </div>
                                    <div className="text-xs text-muted-foreground font-mono flex items-center gap-1 mt-0.5">
                                        <Clock className="h-3 w-3" />
                                        {run.departureTime}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-xs font-mono">
                                        {run.bookedSeats} / {run.capacity} seats
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={run.status === 'scheduled' ? 'neutral' : 'outline'}>
                                        {run.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};
