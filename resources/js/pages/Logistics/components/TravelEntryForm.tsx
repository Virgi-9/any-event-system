import React from 'react';
import { Button } from '@/components/ui/Button';
import { ParticipantOption } from '../types';

interface TravelForm {
    event_participant_id: string;
    type: string;
    mode: string;
    carrier_identifier: string;
    scheduled_at: string;
    status: string;
    location: string;
}

interface TravelRecord {
    id: string | number;
    type: string;
    scheduled_at: string;
    status: string;
    event_participant?: {
        participant?: {
            name?: string;
        };
    };
}

interface TravelEntryFormProps {
    travelForm: TravelForm;
    setTravelForm: React.Dispatch<React.SetStateAction<TravelForm>>;
    participants: ParticipantOption[];
    travelRecords: TravelRecord[];
    onSubmit: (e: React.FormEvent) => void;
}

export function TravelEntryForm({
    travelForm,
    setTravelForm,
    participants,
    travelRecords,
    onSubmit,
}: TravelEntryFormProps) {
    return (
        <div className="space-y-4">
            <form
                onSubmit={onSubmit}
                className="grid gap-3 rounded-lg border p-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            >
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Peserta</label>
                    <select
                        required
                        value={travelForm.event_participant_id}
                        onChange={(e) =>
                            setTravelForm({ ...travelForm, event_participant_id: e.target.value })
                        }
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    >
                        <option value="">Pilih peserta</option>
                        {participants.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Jenis</label>
                    <select
                        value={travelForm.type}
                        onChange={(e) => setTravelForm({ ...travelForm, type: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    >
                        <option value="arrival">Kedatangan</option>
                        <option value="departure">Keberangkatan</option>
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Moda</label>
                    <select
                        value={travelForm.mode}
                        onChange={(e) => setTravelForm({ ...travelForm, mode: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    >
                        <option value="flight">Pesawat</option>
                        <option value="train">Kereta</option>
                        <option value="bus">Bus</option>
                        <option value="self">Mandiri</option>
                        <option value="other">Lainnya</option>
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Nomor perjalanan
                    </label>
                    <input
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                        placeholder="Contoh: GA-123"
                        value={travelForm.carrier_identifier}
                        onChange={(e) =>
                            setTravelForm({ ...travelForm, carrier_identifier: e.target.value })
                        }
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Waktu terjadwal
                    </label>
                    <input
                        required
                        type="datetime-local"
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                        value={travelForm.scheduled_at}
                        onChange={(e) =>
                            setTravelForm({ ...travelForm, scheduled_at: e.target.value })
                        }
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Lokasi</label>
                    <input
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                        placeholder="Terminal / stasiun"
                        value={travelForm.location}
                        onChange={(e) =>
                            setTravelForm({ ...travelForm, location: e.target.value })
                        }
                    />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                    <Button type="submit" className="min-h-[44px]">
                        Simpan perjalanan
                    </Button>
                </div>
            </form>

            <div className="space-y-2">
                {travelRecords.map((record) => (
                    <div key={record.id} className="rounded border p-3 text-sm">
                        {record.event_participant?.participant?.name} · {record.type} ·{' '}
                        {record.scheduled_at} · {record.status}
                    </div>
                ))}
            </div>
        </div>
    );
}
