import React from 'react';
import { Head } from '@inertiajs/react';
import { Printer, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ParticipantRow {
    id: string;
    reference: string;
    name: string;
    organization: string;
    category: string;
    checkedIn: boolean;
    checkedInAt: string | null;
}

interface PrintListProps {
    event: {
        name: string;
        client: string;
    };
    checkinPoint: {
        id: string;
        name: string;
        location: string;
    };
    participants: ParticipantRow[];
    printedAt: string;
}

export default function PrintList({
    event,
    checkinPoint,
    participants = [],
    printedAt,
}: PrintListProps) {
    const totalCount = participants.length;
    const checkedInCount = participants.filter((p) => p.checkedIn).length;
    const remainingCount = totalCount - checkedInCount;

    return (
        <div className="min-h-screen bg-white text-zinc-950 p-4 sm:p-6 md:p-10 font-sans print:p-2">
            <Head title={`Daftar Hadir Fisik: ${checkinPoint.name}`} />

            {/* Print action controls (Hidden in print mode) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-6 mb-6 border-b border-zinc-200 print:hidden">
                <Button variant="outline" className="min-h-[44px] text-xs" onClick={() => window.close()}>
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Tutup Halaman
                </Button>

                <Button className="min-h-[44px] text-xs gap-1.5" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" />
                    Cetak Dokumen (Ctrl+P)
                </Button>
            </div>

            {/* Document Header */}
            <div className="space-y-3 pb-4 mb-4 border-b-2 border-zinc-900">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div>
                        <h1 className="text-xl font-bold uppercase tracking-tight">{event.name}</h1>
                        <p className="text-xs text-zinc-600 font-medium">{event.client}</p>
                    </div>
                    <div className="text-left sm:text-right text-xs text-zinc-600 font-mono">
                        <p>Titik: <strong>{checkinPoint.name}</strong></p>
                        <p>Lokasi: {checkinPoint.location}</p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Dicetak: {printedAt}</p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-4 pt-1 text-xs font-mono">
                    <span className="p-1.5 bg-zinc-100 rounded border border-zinc-200">
                        Total Peserta: <strong>{totalCount}</strong>
                    </span>
                    <span className="p-1.5 bg-zinc-100 rounded border border-zinc-200">
                        Sudah Hadir: <strong>{checkedInCount}</strong>
                    </span>
                    <span className="p-1.5 bg-zinc-100 rounded border border-zinc-200">
                        Belum Hadir: <strong>{remainingCount}</strong>
                    </span>
                </div>
            </div>

            {/* Table with horizontal scroll wrapper for mobile screens */}
            <div className="w-full overflow-x-auto print:overflow-visible">
                <table className="w-full min-w-[700px] print:min-w-0 text-xs text-left border-collapse border border-zinc-300">
                    <thead>
                        <tr className="bg-zinc-100 border-b border-zinc-300 text-zinc-700">
                            <th className="p-2 border-r border-zinc-300 w-10 text-center">No</th>
                            <th className="p-2 border-r border-zinc-300 w-28 font-mono">No. Registrasi</th>
                            <th className="p-2 border-r border-zinc-300">Nama Peserta</th>
                            <th className="p-2 border-r border-zinc-300">Institusi / Instansi</th>
                            <th className="p-2 border-r border-zinc-300 w-24">Kategori</th>
                            <th className="p-2 border-r border-zinc-300 w-24 text-center">Status</th>
                            <th className="p-2 border-r border-zinc-300 w-20 text-center">Waktu</th>
                            <th className="p-2 w-28 text-center">Paraf / TTD</th>
                        </tr>
                    </thead>
                    <tbody>
                        {participants.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="p-6 text-center text-zinc-500 italic">
                                    Belum ada peserta terdaftar pada event ini.
                                </td>
                            </tr>
                        ) : (
                            participants.map((p, idx) => (
                                <tr key={p.id} className="border-b border-zinc-200 hover:bg-zinc-50">
                                    <td className="p-2 border-r border-zinc-200 text-center font-mono text-[11px]">
                                        {idx + 1}
                                    </td>
                                    <td className="p-2 border-r border-zinc-200 font-mono text-[11px] font-semibold">
                                        {p.reference}
                                    </td>
                                    <td className="p-2 border-r border-zinc-200 font-medium">
                                        {p.name}
                                    </td>
                                    <td className="p-2 border-r border-zinc-200 text-zinc-600">
                                        {p.organization}
                                    </td>
                                    <td className="p-2 border-r border-zinc-200">
                                        {p.category}
                                    </td>
                                    <td className="p-2 border-r border-zinc-200 text-center">
                                        <span
                                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                p.checkedIn
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-zinc-100 text-zinc-600'
                                            }`}
                                        >
                                            {p.checkedIn ? 'HADIR' : 'BELUM'}
                                        </span>
                                    </td>
                                    <td className="p-2 border-r border-zinc-200 text-center font-mono text-[11px]">
                                        {p.checkedInAt || '-'}
                                    </td>
                                    <td className="p-2 border-zinc-200"></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Document Footer */}
            <div className="mt-8 pt-4 border-t border-zinc-300 text-[10px] text-zinc-500 flex justify-between items-center print:mt-4">
                <p>Dokumen resmi operasional presensi fisik lapangan. Rahasia dan hanya untuk panitia.</p>
                <p>Halaman 1 / 1</p>
            </div>
        </div>
    );
}
