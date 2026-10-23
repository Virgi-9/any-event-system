import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';
import { KnockoutMatchItem } from '../types';

interface ScoreInputModalProps {
    open: boolean;
    onClose: () => void;
    editingMatch: KnockoutMatchItem | null;
}

export const ScoreInputModal: React.FC<ScoreInputModalProps> = ({
    open,
    onClose,
    editingMatch,
}) => {
    const [scoreA, setScoreA] = useState(0);
    const [scoreB, setScoreB] = useState(0);
    const [matchStatus, setMatchStatus] = useState<'scheduled' | 'live' | 'final'>('live');

    useEffect(() => {
        if (editingMatch) {
            setScoreA(editingMatch.scoreA);
            setScoreB(editingMatch.scoreB);
            setMatchStatus(
                editingMatch.status === 'confirmed'
                    ? 'final'
                    : editingMatch.status === 'live'
                    ? 'live'
                    : 'live'
            );
        }
    }, [editingMatch]);

    const handleSaveScore = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMatch) return;
        router.post(
            `/competitions/matches/${editingMatch.id}/score`,
            {
                score_a: scoreA,
                score_b: scoreB,
                status: matchStatus,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            }
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Input Skor Pertandingan"
            description={editingMatch ? `${editingMatch.reference}: ${editingMatch.teamA} vs ${editingMatch.teamB}` : ''}
        >
            {editingMatch && (
                <form onSubmit={handleSaveScore} className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-3 items-center">
                        <div className="space-y-1 p-3 rounded-lg border bg-card text-center">
                            <p className="font-semibold text-xs truncate mb-1">{editingMatch.teamA}</p>
                            <Input
                                type="number"
                                min="0"
                                value={scoreA}
                                onChange={(e) => setScoreA(parseInt(e.target.value) || 0)}
                                className="text-center font-mono text-lg font-bold h-11"
                                required
                            />
                        </div>
                        <div className="space-y-1 p-3 rounded-lg border bg-card text-center">
                            <p className="font-semibold text-xs truncate mb-1">{editingMatch.teamB}</p>
                            <Input
                                type="number"
                                min="0"
                                value={scoreB}
                                onChange={(e) => setScoreB(parseInt(e.target.value) || 0)}
                                className="text-center font-mono text-lg font-bold h-11"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Status Pertandingan</label>
                        <select
                            value={matchStatus}
                            onChange={(e) => setMatchStatus(e.target.value as any)}
                            className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground"
                        >
                            <option value="live">Live (Sedang Berlangsung)</option>
                            <option value="final">Final (Pertandingan Usai: Siap Disahkan)</option>
                            <option value="scheduled">Scheduled (Belum Mulai)</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-border">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Batal
                        </Button>
                        <Button type="submit" variant="default">
                            Simpan Skor
                        </Button>
                    </div>
                </form>
            )}
        </Dialog>
    );
};
