import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { RoomRowItem } from '../types';

interface RoomsTabProps {
    rooms: RoomRowItem[];
}

export const RoomsTab: React.FC<RoomsTabProps> = ({ rooms }) => {
    return (
        <div className="space-y-4">
            <Table minWidth="min-w-[750px]">
                <TableHeader>
                    <TableRow>
                        <TableHead>Hotel / Venue</TableHead>
                        <TableHead>Room #</TableHead>
                        <TableHead>Type & Capacity</TableHead>
                        <TableHead>Assigned Guest</TableHead>
                        <TableHead>Check-In / Out</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rooms.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                                Belum ada alokasi kamar hotel / penginapan yang terdaftar.
                            </TableCell>
                        </TableRow>
                    ) : (
                        rooms.map((room) => (
                            <TableRow key={room.id}>
                                <TableCell className="font-medium">{room.hotelName}</TableCell>
                                <TableCell className="font-mono text-xs font-bold">{room.roomNumber}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {room.roomType} (max {room.capacity} pers)
                                </TableCell>
                                <TableCell className="font-medium text-xs">{room.guestName}</TableCell>
                                <TableCell className="font-mono text-xs text-muted-foreground">
                                    {room.checkIn} → {room.checkOut}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={room.status === 'occupied' ? 'primary' : 'outline'}>
                                        {room.status}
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
