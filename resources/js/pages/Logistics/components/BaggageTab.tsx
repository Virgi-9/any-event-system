import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BaggageRowItem } from '../types';

interface BaggageTabProps {
    baggageList: BaggageRowItem[];
    onSelectBaggage: (item: BaggageRowItem) => void;
}

export const BaggageTab: React.FC<BaggageTabProps> = ({ baggageList, onSelectBaggage }) => {
    return (
        <div className="space-y-4">
            <Table minWidth="min-w-[750px]">
                <TableHeader>
                    <TableRow>
                        <TableHead>Tag Code</TableHead>
                        <TableHead>Guest & Reference</TableHead>
                        <TableHead>Pieces</TableHead>
                        <TableHead>Current Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {baggageList.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                                Belum ada barang bagasi peserta yang tercatat di sistem.
                            </TableCell>
                        </TableRow>
                    ) : (
                        baggageList.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-mono text-xs font-bold">{item.tagCode}</TableCell>
                                <TableCell>
                                    <div className="font-medium">{item.guestName}</div>
                                    <div className="text-xs text-muted-foreground font-mono">{item.reference}</div>
                                </TableCell>
                                <TableCell className="text-xs">{item.pieces} piece(s)</TableCell>
                                <TableCell className="text-xs font-medium">{item.currentLocation}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            item.status === 'delivered'
                                                ? 'primary'
                                                : item.status === 'in_transit'
                                                ? 'neutral'
                                                : 'outline'
                                        }
                                    >
                                        {item.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 px-2 text-xs"
                                        onClick={() => onSelectBaggage(item)}
                                    >
                                        View Audit Trail
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};
