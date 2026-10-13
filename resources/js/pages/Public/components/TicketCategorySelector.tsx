import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { TicketCategory } from '@/mock/registration';
import { useTranslation } from '@/lib/i18n';
import { Lock } from 'lucide-react';

interface TicketCategorySelectorProps {
    categories: TicketCategory[];
    selectedCategory: TicketCategory;
    onSelect: (category: TicketCategory) => void;
}

export function TicketCategorySelector({
    categories,
    selectedCategory,
    onSelect,
}: TicketCategorySelectorProps) {
    const { t } = useTranslation();

    return (
        <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                {t('register.selectPass', 'Select Ticket Category')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat) => {
                    const isSelected = selectedCategory.id === cat.id;
                    const isSoldOut = cat.status === 'sold_out';
                    const isInvite = cat.status === 'invitation_only';

                    return (
                        <button
                            key={cat.id}
                            type="button"
                            disabled={isSoldOut || isInvite}
                            onClick={() => onSelect(cat)}
                            className={`p-3.5 rounded-lg border text-left transition-all relative ${
                                isSelected
                                    ? 'border-primary bg-primary/10 ring-1 ring-primary'
                                    : 'border-border bg-card hover:bg-secondary'
                            } ${isSoldOut || isInvite ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-foreground">
                                    {cat.name}
                                </span>
                                {isSoldOut ? (
                                    <Badge variant="destructive" className="text-[10px]">
                                        {t('register.soldOut', 'Sold Out')}
                                    </Badge>
                                ) : isInvite ? (
                                    <Badge variant="outline" className="text-[10px] gap-1">
                                        <Lock className="h-2.5 w-2.5" />
                                        {t('register.invitationOnly', 'Invite Only')}
                                    </Badge>
                                ) : (
                                    <Badge variant="primary" className="text-[10px] font-mono">
                                        {cat.remainingQuota} left
                                    </Badge>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {cat.description}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
