import React from 'react';
import { FormField, Label } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { AttendanceMethod } from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import { ShieldCheck } from 'lucide-react';

interface SessionHybridConfigProps {
    isOnline: boolean;
    onIsOnlineChange: (isOnline: boolean) => void;
    streamUrl: string;
    onStreamUrlChange: (url: string) => void;
    attendanceMethod: AttendanceMethod;
    onAttendanceMethodChange: (method: AttendanceMethod) => void;
}

export function SessionHybridConfig({
    isOnline,
    onIsOnlineChange,
    streamUrl,
    onStreamUrlChange,
    attendanceMethod,
    onAttendanceMethodChange,
}: SessionHybridConfigProps) {
    const { t } = useTranslation();

    return (
        <div className="rounded-lg border border-border p-3 space-y-3 bg-muted/20">
            <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={isOnline}
                        onChange={(e) => onIsOnlineChange(e.target.checked)}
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
                            onChange={(e) => onStreamUrlChange(e.target.value)}
                        />
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-att">{t('agenda.attMethodLabel', 'Attendance Verification (FR-A04)')}</Label>
                        <select
                            id="act-att"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={attendanceMethod}
                            onChange={(e) => onAttendanceMethodChange(e.target.value as AttendanceMethod)}
                        >
                            <option value="staff_verified">Staff Manual Record</option>
                            <option value="self_checkin">Portal Guest Self Check-In</option>
                        </select>
                    </FormField>
                </div>
            )}
        </div>
    );
}
