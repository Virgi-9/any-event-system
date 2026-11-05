import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Calendar, Clock, MapPin, ArrowLeft, Search, Filter } from 'lucide-react';

interface PublicActivity {
    id: string;
    title: string;
    description: string;
    timeRange: string;
    dayFormatted: string;
    startsAt?: string;
    venue: string;
    kind: string;
}

interface PublicAgendaProps {
    event: {
        id: string;
        name: string;
        slug: string;
        client: string;
        startDate?: string;
        location?: string;
    };
    activities: PublicActivity[];
}

export default function PublicAgenda({ event, activities = [] }: PublicAgendaProps) {
    const [search, setSearch] = useState('');
    const [kindFilter, setKindFilter] = useState<string>('all');

    const filtered = activities.filter((act) => {
        const matchesKind = kindFilter === 'all' || act.kind === kindFilter;
        const matchesSearch =
            act.title.toLowerCase().includes(search.toLowerCase()) ||
            act.venue.toLowerCase().includes(search.toLowerCase());
        return matchesKind && matchesSearch;
    });

    const kinds = ['all', ...Array.from(new Set(activities.map((a) => a.kind)))];

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Head title={`Jadwal & Agenda: ${event.name}`} />

            {/* Header */}
            <header className="border-b border-border bg-card/60 backdrop-blur-md sticky top-0 z-30">
                <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Beranda
                    </Link>

                    <div className="text-right">
                        <span className="text-xs font-bold text-foreground">{event.name}</span>
                        <p className="text-[10px] text-muted-foreground">{event.client}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8 flex-1 w-full space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Jadwal & Agenda Acara</h1>
                    <p className="text-xs text-muted-foreground mt-1">
                        Informasi resmi waktu dan lokasi sesi kegiatan {event.name}.
                    </p>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Cari sesi atau panggung..."
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                        <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        {kinds.map((k) => (
                            <Button
                                key={k}
                                variant={kindFilter === k ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setKindFilter(k)}
                                className="text-xs min-h-[44px] shrink-0 capitalize flex items-center"
                            >
                                {k === 'all' ? 'Semua Track' : k}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Activities List */}
                {filtered.length === 0 ? (
                    <Card className="border border-dashed p-8 text-center space-y-2">
                        <Calendar className="h-8 w-8 text-muted-foreground/60 mx-auto" />
                        <p className="font-semibold text-foreground text-sm">Belum Ada Sesi Ditampilkan</p>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            {search
                                ? 'Tidak ada sesi yang cocok dengan kata kunci pencarian Anda.'
                                : 'Agenda publik untuk event ini sedang dalam proses penyusunan oleh panitia.'}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((act) => (
                            <Card key={act.id} className="border border-border/80 hover:border-border transition-colors">
                                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-1 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-sm font-bold text-foreground">{act.title}</span>
                                            <Badge variant="secondary" className="capitalize text-[10px]">
                                                {act.kind}
                                            </Badge>
                                        </div>

                                        {act.description && (
                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {act.description}
                                            </p>
                                        )}

                                        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                {act.dayFormatted}
                                            </span>
                                            <span className="flex items-center gap-1 font-mono">
                                                <Clock className="h-3.5 w-3.5" />
                                                {act.timeRange}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5" />
                                                {act.venue}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </main>

            <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
                <p>© 2026 {event.client}. All event schedules subject to operational confirmations.</p>
            </footer>
        </div>
    );
}
