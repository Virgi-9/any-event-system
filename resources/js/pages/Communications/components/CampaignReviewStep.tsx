import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';
import {
    Mail,
    Send,
    ArrowLeft,
    Smartphone,
    Monitor,
} from 'lucide-react';

interface CampaignReviewStepProps {
    subject: string;
    body: string;
    activeAudience: {
        id: string;
        label: string;
        totalCount: number;
        missingCount: number;
    };
    isConfirmed: boolean;
    onConfirmedChange: (confirmed: boolean) => void;
    onBack: () => void;
    onConfirmDispatch: () => void;
}

export function CampaignReviewStep({
    subject,
    body,
    activeAudience,
    isConfirmed,
    onConfirmedChange,
    onBack,
    onConfirmDispatch,
}: CampaignReviewStepProps) {
    const { t } = useTranslation();
    const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

    const deliverableCount = activeAudience.totalCount - activeAudience.missingCount;

    return (
        <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                    <span className="text-xs text-muted-foreground block uppercase font-medium">
                        {t('comm.metricAudience', 'Audience')}
                    </span>
                    <span className="text-sm font-semibold text-foreground mt-0.5 block truncate">
                        {activeAudience.label}
                    </span>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                    <span className="text-xs text-muted-foreground block uppercase font-medium">
                        {t('comm.metricDeliverable', 'Deliverable Emails')}
                    </span>
                    <span className="text-lg font-bold text-foreground font-mono">
                        {deliverableCount}
                    </span>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                    <span className="text-xs text-muted-foreground block uppercase font-medium">
                        {t('comm.metricMissing', 'Missing Email')}
                    </span>
                    <span className="text-lg font-bold text-muted-foreground font-mono">
                        {activeAudience.missingCount}
                    </span>
                </div>
            </div>

            <div className="border border-border rounded-lg overflow-hidden bg-card">
                <div className="bg-muted px-4 py-2 border-b border-border flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">
                            {subject || t('comm.noSubject', 'No subject provided')}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 border border-border rounded-md bg-card p-0.5">
                        <button
                            type="button"
                            onClick={() => setPreviewDevice('desktop')}
                            className={`p-1 rounded-sm ${
                                previewDevice === 'desktop'
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground'
                            }`}
                            aria-label="Desktop preview"
                        >
                            <Monitor className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setPreviewDevice('mobile')}
                            className={`p-1 rounded-sm ${
                                previewDevice === 'mobile'
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground'
                            }`}
                            aria-label="Mobile preview"
                        >
                            <Smartphone className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>

                <div
                    className={`p-4 bg-card transition-all ${
                        previewDevice === 'mobile'
                            ? 'max-w-xs mx-auto border-x border-border my-2'
                            : ''
                    }`}
                >
                    <div className="text-xs text-muted-foreground mb-3 pb-2 border-b border-border">Preview isi pesan. Daftar penerima dihitung saat persetujuan.</div>
                    <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed font-sans">
                        {body}
                    </div>
                </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isConfirmed}
                        onChange={(e) => onConfirmedChange(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-input text-primary focus:ring-ring"
                    />
                    <div className="text-xs text-foreground">
                        <span className="font-medium block">
                            Simpan draft kampanye
                        </span>
                        <span className="text-muted-foreground block mt-0.5 leading-normal">
                            Pengiriman membutuhkan persetujuan snapshot penerima setelah draft dibuat.
                        </span>
                    </div>
                </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-border">
                <Button variant="outline" onClick={onBack} className="w-full sm:w-auto">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {t('action.back', 'Back to Edit')}
                </Button>
                <Button
                    variant="default"
                    onClick={onConfirmDispatch}
                    disabled={!isConfirmed}
                    className="w-full sm:w-auto"
                >
                    <Send className="mr-2 h-4 w-4" />
                    Simpan Draft
                </Button>
            </div>
        </div>
    );
}
