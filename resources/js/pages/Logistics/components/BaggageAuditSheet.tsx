import React from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Send } from 'lucide-react';
import { BaggageRowItem } from '../types';

interface BaggageAuditSheetProps {
    activeBaggage: BaggageRowItem | null;
    onClose: () => void;
    nextStatus: string;
    setNextStatus: (val: string) => void;
    nextLocation: string;
    setNextLocation: (val: string) => void;
    onLogMovement: (baggageId: string) => void;
}

export const BaggageAuditSheet: React.FC<BaggageAuditSheetProps> = ({
    activeBaggage,
    onClose,
    nextStatus,
    setNextStatus,
    nextLocation,
    setNextLocation,
    onLogMovement,
}) => {
    return (
        <Sheet
            open={!!activeBaggage}
            onClose={onClose}
            title="Baggage Audit Movement Trail"
            description={`Tag: ${activeBaggage?.tagCode || ''}`}
        >
            {activeBaggage && (
                <div className="space-y-4 pt-2 text-xs">
                    <div className="p-4 rounded-lg border border-border bg-card space-y-1">
                        <p className="font-bold text-sm">{activeBaggage.guestName}</p>
                        <p className="text-muted-foreground font-mono">Ref: {activeBaggage.reference}</p>
                        <p className="text-muted-foreground">
                            Location Saat Ini: <span className="font-semibold text-foreground">{activeBaggage.currentLocation}</span>
                        </p>
                    </div>

                    <div className="space-y-3">
                        <p className="font-semibold text-foreground uppercase tracking-wider text-[10px]">
                            Append-Only Log Trail:
                        </p>
                        <div className="border-l-2 border-border pl-3 space-y-3">
                            {activeBaggage.movements && activeBaggage.movements.length > 0 ? (
                                activeBaggage.movements.map((m: any, idx: number) => (
                                    <div key={idx} className="space-y-0.5">
                                        <p className="font-medium text-foreground">Lokasi: {m.location} ({m.status})</p>
                                        <p className="text-muted-foreground font-mono text-[10px]">{m.recorded_at || m.created_at}</p>
                                        {m.notes && <p className="text-muted-foreground italic text-[11px]">{m.notes}</p>}
                                    </div>
                                ))
                            ) : (
                                <div>
                                    <p className="font-medium text-foreground">Status: {activeBaggage.status}</p>
                                    <p className="text-muted-foreground font-mono text-[11px]">{activeBaggage.lastUpdated}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-3 border-t border-border space-y-2">
                        <p className="font-semibold text-foreground">Catat Pergerakan Baru:</p>
                        <div className="space-y-2">
                            <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                                className="w-full h-8 rounded border border-input bg-card px-2 text-xs text-foreground"
                            >
                                <option value="received">Received (Diterima)</option>
                                <option value="in_transit">In Transit (Dalam Pengantaran)</option>
                                <option value="delivered">Delivered (Tiba di Kamar)</option>
                                <option value="claimed">Claimed (Diambil Pemilik)</option>
                            </select>
                            <Input
                                placeholder="Lokasi Baru (mis: Kamar 201 / Hall)"
                                value={nextLocation}
                                onChange={(e) => setNextLocation(e.target.value)}
                            />
                            <Button
                                size="sm"
                                className="w-full justify-center gap-1.5"
                                onClick={() => onLogMovement(activeBaggage.id)}
                            >
                                <Send className="h-3.5 w-3.5" />
                                Update Posisi Bagasi
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </Sheet>
    );
};
