import React from 'react';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { CampaignItem } from '@/mock/communications';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';

interface CampaignsTableProps {
    campaigns: CampaignItem[];
    onPreview: (campaign: CampaignItem) => void;
    onSend: (campaign: CampaignItem) => void;
    mailAvailable: boolean;
}

export function CampaignsTable({ campaigns, onPreview, onSend, mailAvailable }: CampaignsTableProps) {
    const { t } = useTranslation();

    return (
        <Card>
            <Table minWidth="min-w-[640px]">
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('comm.colRef', 'Reference')}</TableHead>
                        <TableHead>{t('comm.colTitle', 'Campaign Name & Subject')}</TableHead>
                        <TableHead>{t('comm.colAudience', 'Audience Scope')}</TableHead>
                        <TableHead>{t('comm.colRecipients', 'Recipients')}</TableHead>
                        <TableHead>{t('comm.colStatus', 'Status')}</TableHead>
                        <TableHead>{t('comm.colTimestamp', 'Dispatch Timestamp')}</TableHead>
                        <TableHead>Aksi</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {campaigns.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                {t('comm.emptyCampaigns', 'No broadcast campaigns matching the query.')}
                            </TableCell>
                        </TableRow>
                    ) : (
                        campaigns.map((camp) => (
                            <TableRow key={camp.id}>
                                <TableCell className="font-mono text-xs font-medium text-muted-foreground">
                                    {camp.reference}
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium text-foreground text-sm">{camp.title}</div>
                                    <div className="text-xs text-muted-foreground truncate max-w-xs sm:max-w-md">
                                        {camp.subject}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                        {camp.audienceLabel}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="font-mono text-xs font-semibold text-foreground">
                                        {camp.recipientCount} {t('comm.recipientsUnit', 'sent')}
                                    </div>
                                    {camp.missingContactCount > 0 && (
                                        <div className="text-[11px] text-amber-500 font-mono">
                                            {camp.missingContactCount} {t('comm.missingSkipped', 'skipped')}
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {camp.status === 'sent' && (
                                        <Badge variant="primary" className="bg-emerald-600 text-white hover:bg-emerald-700">
                                            {t('status.sent', 'Delivered')}
                                        </Badge>
                                    )}
                                    {camp.status === 'queued' && (
                                        <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
                                            {t('status.queued', 'Queued')}
                                        </Badge>
                                    )}
                                    {camp.status === 'draft' && (
                                        <Badge variant="secondary">
                                            {t('status.draft', 'Draft')}
                                        </Badge>
                                    )}
                                    {camp.status === 'approved' && <Badge variant="secondary">Disetujui</Badge>}
                                    {camp.status === 'sending' && <Badge variant="outline">Mengirim</Badge>}
                                    {camp.status === 'failed' && <Badge variant="outline">Perlu rekonsiliasi</Badge>}
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground font-mono">
                                    {camp.sentAt || t('comm.notSentYet', 'Pending dispatch')}
                                </TableCell>
                                <TableCell>
                                    {camp.status === 'draft' && <Button size="sm" variant="outline" onClick={() => onPreview(camp)}>Tinjau penerima</Button>}
                                    {camp.status === 'approved' && <Button size="sm" disabled={!mailAvailable} onClick={() => onSend(camp)} title={!mailAvailable ? 'Konfigurasi email nyata belum aktif' : undefined}>Kirim</Button>}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </Card>
    );
}
