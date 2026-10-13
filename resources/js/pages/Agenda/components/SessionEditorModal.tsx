import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { FormField, Label } from '@/components/ui/FormField';
import {
    ActivityItem,
    ActivityLocation,
    ActivityType,
    AttendanceMethod,
    mockAvailableSpeakers,
    ActivitySpeaker,
} from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import { AlertTriangle, Video, ShieldCheck, Check, Save } from 'lucide-react';

interface SessionEditorModalProps {
    open: boolean;
    session: ActivityItem | null;
    onClose: () => void;
    onSave: (session: ActivityItem) => void;
}

export function SessionEditorModal({ open, session, onClose, onSave }: SessionEditorModalProps) {
    const { t } = useTranslation();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [day, setDay] = useState<1 | 2 | 3>(1);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:30');
    const [location, setLocation] = useState<ActivityLocation>('Main Stage');
    const [type, setType] = useState<ActivityType>('keynote');
    const [capacity, setCapacity] = useState(100);
    const [isOnline, setIsOnline] = useState(false);
    const [streamUrl, setStreamUrl] = useState('');
    const [attendanceMethod, setAttendanceMethod] = useState<AttendanceMethod>('staff_verified');
    const [selectedSpeakerIds, setSelectedSpeakerIds] = useState<string[]>([]);

    useEffect(() => {
        if (session) {
            setTitle(session.title);
            setDescription(session.description);
            setDay(session.day);
            setStartTime(session.startTime);
            setEndTime(session.endTime);
            setLocation(session.location);
            setType(session.type);
            setCapacity(session.capacity);
            setIsOnline(session.isOnline);
            setStreamUrl(session.streamUrl || '');
            setAttendanceMethod(session.attendanceMethod);
            setSelectedSpeakerIds(session.speakers.map((s) => s.id));
        } else {
            setTitle('');
            setDescription('');
            setDay(1);
            setStartTime('09:00');
            setEndTime('10:00');
            setLocation('Main Stage');
            setType('keynote');
            setCapacity(100);
            setIsOnline(false);
            setStreamUrl('');
            setAttendanceMethod('staff_verified');
            setSelectedSpeakerIds([]);
        }
    }, [session, open]);

    const toggleSpeaker = (id: string) => {
        setSelectedSpeakerIds((prev) =>
            prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
        );
    };

    const hasSpeakerOverlap =
        selectedSpeakerIds.includes('spk_01') && day === 1 && startTime === '11:00';

    const handleSave = () => {
        const assignedSpeakers = mockAvailableSpeakers.filter((s) =>
            selectedSpeakerIds.includes(s.id),
        );

        const savedSession: ActivityItem = {
            id: session ? session.id : `act_${Date.now()}`,
            reference: session ? session.reference : `ACT-D${day}-${Date.now().toString().slice(-2)}`,
            title: title.trim() || t('agenda.untitledSession', 'Untitled Activity'),
            description: description.trim(),
            day,
            date: day === 1 ? '16 October 2026' : day === 2 ? '17 October 2026' : '18 October 2026',
            startTime,
            endTime,
            location,
            type,
            capacity: Number(capacity) || 50,
            enrolledCount: session ? session.enrolledCount : 0,
            waitlistCount: session ? session.waitlistCount : 0,
            isOnline,
            streamUrl: isOnline ? streamUrl : undefined,
            isEncryptedSecret: isOnline,
            attendanceMethod,
            publicationStatus: 'published',
            speakers: assignedSpeakers,
        };

        onSave(savedSession);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={session ? t('agenda.editTitle', 'Edit Agenda Activity') : t('agenda.createTitle', 'Schedule New Activity')}
            description={t('agenda.modalDesc', 'Manage schedule timing, venue room, speaker allocations, and hybrid streaming security.')}
            maxWidth="xl"
        >
            <div className="space-y-4 pt-2">
                <FormField>
                    <Label htmlFor="act-title">{t('agenda.activityTitleLabel', 'Activity Title')}</Label>
                    <Input
                        id="act-title"
                        placeholder={t('agenda.activityTitlePlaceholder', 'e.g. Distributed Computing Keynote')}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormField>
                        <Label htmlFor="act-day">{t('agenda.dayLabel', 'Event Day')}</Label>
                        <select
                            id="act-day"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={day}
                            onChange={(e) => setDay(Number(e.target.value) as 1 | 2 | 3)}
                        >
                            <option value={1}>Day 1 (16 Oct 2026)</option>
                            <option value={2}>Day 2 (17 Oct 2026)</option>
                            <option value={3}>Day 3 (18 Oct 2026)</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-start">{t('agenda.startLabel', 'Start Time (WIB)')}</Label>
                        <Input
                            id="act-start"
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-end">{t('agenda.endLabel', 'End Time (WIB)')}</Label>
                        <Input
                            id="act-end"
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormField>
                        <Label htmlFor="act-location">{t('agenda.locationLabel', 'Stage / Room')}</Label>
                        <select
                            id="act-location"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={location}
                            onChange={(e) => setLocation(e.target.value as ActivityLocation)}
                        >
                            <option value="Main Stage">Main Stage</option>
                            <option value="Breakout Room A">Breakout Room A</option>
                            <option value="Breakout Room B">Breakout Room B</option>
                            <option value="Arena Stage">Arena Stage</option>
                            <option value="Virtual Track">Virtual Track</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-type">{t('agenda.typeLabel', 'Activity Type')}</Label>
                        <select
                            id="act-type"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={type}
                            onChange={(e) => setType(e.target.value as ActivityType)}
                        >
                            <option value="keynote">Keynote</option>
                            <option value="workshop">Workshop</option>
                            <option value="panel">Panel</option>
                            <option value="tournament">Tournament</option>
                            <option value="networking">Networking</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-cap">{t('agenda.capLabel', 'Max Seating Capacity')}</Label>
                        <Input
                            id="act-cap"
                            type="number"
                            min={5}
                            max={1000}
                            value={capacity}
                            onChange={(e) => setCapacity(Number(e.target.value))}
                        />
                    </FormField>
                </div>

                {/* Speakers Multi-Select */}
                <div className="space-y-1.5">
                    <Label>{t('agenda.speakersSelectLabel', 'Assigned Keynote Speakers')}</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mockAvailableSpeakers.map((spk) => {
                            const isSelected = selectedSpeakerIds.includes(spk.id);
                            return (
                                <button
                                    key={spk.id}
                                    type="button"
                                    onClick={() => toggleSpeaker(spk.id)}
                                    className={`flex items-center justify-between p-2 rounded-md border text-left text-xs transition-colors ${
                                        isSelected
                                            ? 'border-primary bg-primary/10 text-foreground font-medium'
                                            : 'border-border bg-card text-muted-foreground hover:bg-muted'
                                    }`}
                                >
                                    <div>
                                        <div className="font-semibold text-foreground">{spk.name}</div>
                                        <div className="text-[10px] text-muted-foreground">{spk.organization}</div>
                                    </div>
                                    {isSelected && <Check className="h-4 w-4 text-primary" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {hasSpeakerOverlap && (
                    <Alert
                        variant="neutral"
                        title={t('agenda.overlapWarningTitle', 'Speaker Schedule Overlap Warning')}
                        icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
                    >
                        {t('agenda.overlapWarningDesc', 'Selected speaker is already assigned to a concurrent breakout session. PRD allows reasoned operational override.')}
                    </Alert>
                )}

                {/* Hybrid Online Configuration */}
                <div className="rounded-lg border border-border p-3 space-y-3 bg-muted/20">
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={isOnline}
                                onChange={(e) => setIsOnline(e.target.checked)}
                                className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                            />
                            <span className="text-xs font-semibold text-foreground">
                                {t('agenda.enableHybrid', 'Enable Online Stream / Hybrid Access (FR-A03)')}
                            </span>
                        </label>
                        {isOnline && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                <ShieldCheck className="h-3 w-3" /> Encrypted link
                            </span>
                        )}
                    </div>

                    {isOnline && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <FormField>
                                <Label htmlFor="act-stream">{t('agenda.streamUrlLabel', 'External Stream / Meeting URL')}</Label>
                                <Input
                                    id="act-stream"
                                    placeholder="https://meet.secure-internal.org/conf-key"
                                    value={streamUrl}
                                    onChange={(e) => setStreamUrl(e.target.value)}
                                />
                            </FormField>

                            <FormField>
                                <Label htmlFor="act-att">{t('agenda.attMethodLabel', 'Attendance Verification (FR-A04)')}</Label>
                                <select
                                    id="act-att"
                                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    value={attendanceMethod}
                                    onChange={(e) => setAttendanceMethod(e.target.value as AttendanceMethod)}
                                >
                                    <option value="staff_verified">Staff Manual Record</option>
                                    <option value="self_checkin">Portal Guest Self Check-In</option>
                                </select>
                            </FormField>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                    <Button variant="outline" onClick={onClose}>
                        {t('action.cancel', 'Cancel')}
                    </Button>
                    <Button variant="default" onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" />
                        {t('action.save', 'Save Activity')}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
