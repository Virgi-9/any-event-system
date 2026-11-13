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
            {/* Desktop Table View */}
            <div className="hidden md:block">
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

            {/* Mobile Card List View */}
            <div className="md:hidden space-y-3">
                {baggageList.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-border rounded-lg text-xs text-muted-foreground">
                        Belum ada barang bagasi peserta yang tercatat di sistem.
                    </div>
                ) : (
                    baggageList.map((item) => (
                        <div key={item.id} className="p-3.5 border border-border rounded-lg bg-card space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-sm text-foreground truncate">{item.guestName}</div>
                                    <div className="text-xs text-muted-foreground font-mono">{item.reference}</div>
                                </div>
                                <span className="font-mono text-xs font-bold bg-muted px-2 py-0.5 rounded border border-border shrink-0">
                                    {item.tagCode}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
                                <span className="text-muted-foreground">{item.pieces} piece(s) · {item.currentLocation}</span>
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
                            </div>
                            <Button
                                variant="outline"
                                className="w-full min-h-[44px] text-xs justify-center"
                                onClick={() => onSelectBaggage(item)}
                            >
                                View Audit Trail
                            </Button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
