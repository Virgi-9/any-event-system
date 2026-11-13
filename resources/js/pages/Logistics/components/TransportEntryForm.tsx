import React from 'react';
import { Button } from '@/components/ui/Button';
import { ParticipantOption, ShuttleRowItem } from '../types';

interface RunForm {
    vehicle_name: string;
    origin: string;
    destination: string;
    departure_time: string;
    arrival_time: string;
    capacity: number;
}

interface TransportEntryFormProps {
    runForm: RunForm;
    setRunForm: React.Dispatch<React.SetStateAction<RunForm>>;
    passengerRunId: string;
    setPassengerRunId: (v: string) => void;
    passengerId: string;
    setPassengerId: (v: string) => void;
    shuttles: ShuttleRowItem[];
    participants: ParticipantOption[];
    onSubmitRun: (e: React.FormEvent) => void;
    onAssignPassenger: (e: React.FormEvent) => void;
}

export function TransportEntryForm({
    runForm,
    setRunForm,
    passengerRunId,
    setPassengerRunId,
    passengerId,
    setPassengerId,
    shuttles,
    participants,
    onSubmitRun,
    onAssignPassenger,
}: TransportEntryFormProps) {
    return (
        <div className="space-y-4">
            {/* Form tambah jadwal transportasi */}
            <form
                onSubmit={onSubmitRun}
                className="grid gap-3 rounded-lg border p-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            >
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Kendaraan</label>
                    <input
                        required
                        placeholder="Nama kendaraan"
                        value={runForm.vehicle_name}
                        onChange={(e) => setRunForm({ ...runForm, vehicle_name: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Asal</label>
                    <input
                        required
                        placeholder="Titik penjemputan"
                        value={runForm.origin}
                        onChange={(e) => setRunForm({ ...runForm, origin: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Tujuan</label>
                    <input
                        required
                        placeholder="Titik tujuan"
                        value={runForm.destination}
                        onChange={(e) => setRunForm({ ...runForm, destination: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Waktu berangkat
                    </label>
                    <input
                        required
                        type="datetime-local"
                        value={runForm.departure_time}
                        onChange={(e) =>
                            setRunForm({ ...runForm, departure_time: e.target.value })
                        }
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Waktu tiba
                    </label>
                    <input
                        required
                        type="datetime-local"
                        value={runForm.arrival_time}
                        onChange={(e) => setRunForm({ ...runForm, arrival_time: e.target.value })}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Kapasitas</label>
                    <input
                        required
                        type="number"
                        min="1"
                        value={runForm.capacity}
                        onChange={(e) =>
                            setRunForm({ ...runForm, capacity: Number(e.target.value) })
                        }
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                    <Button type="submit" className="min-h-[44px]">
                        Tambah transportasi
                    </Button>
                </div>
            </form>

            {/* Form alokasi penumpang */}
            <form
                onSubmit={onAssignPassenger}
                className="grid gap-3 rounded-lg border p-4 grid-cols-1 sm:grid-cols-2"
            >
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">
                        Jadwal transportasi
                    </label>
                    <select
                        required
                        value={passengerRunId}
                        onChange={(e) => setPassengerRunId(e.target.value)}
                        className="rounded border bg-card px-3 text-sm min-h-[44px] w-full"
                    >
                        <option value="">Pilih jadwal</option>
                        {shuttles.map((run) => (
                            <option key={run.id} value={run.id}>
                                {run.runCode}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Peserta</label>
                    <select
                        required
                        value={passengerId}
                        onChange={(e) => setPassengerId(e.target.value)}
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

                <div className="sm:col-span-2">
                    <Button type="submit" className="min-h-[44px]">
                        Alokasikan penumpang
                    </Button>
                </div>
            </form>
        </div>
    );
}
