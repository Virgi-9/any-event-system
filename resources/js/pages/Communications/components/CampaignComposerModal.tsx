import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { FormField, Label } from '@/components/ui/FormField';
import { CampaignItem } from '@/mock/communications';
import { useTranslation } from '@/lib/i18n';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { CampaignReviewStep } from './CampaignReviewStep';

interface CampaignComposerModalProps {
    open: boolean;
    onClose: () => void;
    onDispatch: (campaign: CampaignItem) => void;
    audienceOptions: { id: string; label: string; totalCount: number; missingCount: number }[];
}

export function CampaignComposerModal({
    open,
    onClose,
    onDispatch,
    audienceOptions,
}: CampaignComposerModalProps) {
    const { t } = useTranslation();
    const [step, setStep] = useState<'compose' | 'review'>('compose');
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [audience, setAudience] = useState('all');
    const [body, setBody] = useState('');
    const [isConfirmed, setIsConfirmed] = useState(false);

    const activeAudience = audienceOptions.find((item) => item.id === audience) ?? audienceOptions[0]
        ?? { id: 'all', label: 'Semua peserta aktif', totalCount: 0, missingCount: 0 };

    const handleConfirmDispatch = () => {
        const newCampaign: CampaignItem = {
            id: `cmp_${Date.now()}`,
            reference: `CMP-${Date.now().toString().slice(-4)}`,
            title: title || t('comm.untitledCampaign', 'Untitled Broadcast'),
            subject: subject || t('comm.untitledSubject', 'Important Event Update'),
            channel: 'email',
            audience: 'all',
            audienceLabel: activeAudience.label,
            recipientCount: activeAudience.totalCount - activeAudience.missingCount,
            missingContactCount: activeAudience.missingCount,
            status: 'draft',
            sentAt: null,
            createdBy: 'Current Operator',
            bodyContent: body,
        };
        onDispatch(newCampaign);
        onClose();
        setStep('compose');
        setIsConfirmed(false);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={
                step === 'compose'
                    ? t('comm.modalCreateTitle', 'Create Broadcast Campaign')
                    : t('comm.modalReviewTitle', 'Review & Approval Gate')
            }
            description={
                step === 'compose'
                    ? t('comm.modalCreateDesc', 'Select recipient audience, choose message template, and compose dispatch content.')
                    : t('comm.modalReviewDesc', 'Verify recipient metrics and message content before authorizing background job dispatch.')
            }
            maxWidth="xl"
        >
            {step === 'compose' ? (
                <div className="space-y-4 pt-2">
                    <FormField>
                        <Label htmlFor="camp-title">{t('comm.campaignTitleLabel', 'Internal Campaign Reference')}</Label>
                        <Input
                            id="camp-title"
                            placeholder={t('comm.campaignTitlePlaceholder', 'e.g. VIP Dinner Venue Announcement')}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField>
                            <Label htmlFor="camp-audience">{t('comm.audienceLabel', 'Recipient Audience Group')}</Label>
                            <select
                                id="camp-audience"
                                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                value={audience}
                                onChange={(e) => setAudience(e.target.value)}
                            >
                                {audienceOptions.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                        {opt.label} ({opt.totalCount} recipients)
                                    </option>
                                ))}
                            </select>
                        </FormField>

                    </div>

                    {activeAudience.missingCount > 0 && (
                        <Alert
                            variant="neutral"
                            title={t('comm.missingContactsTitle', 'Audience Contact Notice')}
                            icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
                        >
                            {activeAudience.missingCount} {t('comm.missingContactsDesc', 'participants in this filter lack valid email addresses and will be skipped.')}
                        </Alert>
                    )}

                    <FormField>
                        <Label htmlFor="camp-subject">{t('comm.subjectLabel', 'Email Subject Line')}</Label>
                        <Input
                            id="camp-subject"
                            placeholder={t('comm.subjectPlaceholder', 'Subject line visible to recipient...')}
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </FormField>

                    <FormField>
                        <Label htmlFor="camp-body">{t('comm.bodyLabel', 'Message Body')}</Label>
                        <textarea
                            id="camp-body"
                            rows={6}
                            className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            placeholder={t('comm.bodyPlaceholder', 'Write email content here. Variables will be resolved per recipient...')}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                        />
                    </FormField>

                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
                        <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                            {t('action.cancel', 'Cancel')}
                        </Button>
                        <Button
                            variant="default"
                            onClick={() => setStep('review')}
                            disabled={!title.trim() || !subject.trim() || !body.trim()}
                            className="w-full sm:w-auto"
                        >
                            {t('comm.nextReview', 'Proceed to Approval Gate')}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <CampaignReviewStep
                    subject={subject}
                    body={body}
                    activeAudience={activeAudience}
                    isConfirmed={isConfirmed}
                    onConfirmedChange={setIsConfirmed}
                    onBack={() => setStep('compose')}
                    onConfirmDispatch={handleConfirmDispatch}
                />
            )}
        </Dialog>
    );
}
