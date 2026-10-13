import React from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Languages } from 'lucide-react';

export function LanguageToggle({ className }: { className?: string }) {
    const { lang, setLang } = useTranslation();

    return (
        <div
            className={cn(
                'inline-flex items-center rounded-md border border-border bg-card p-0.5 text-muted-foreground',
                className,
            )}
            role="group"
            aria-label="Language selection"
        >
            <button
                type="button"
                onClick={() => setLang('en')}
                className={cn(
                    'flex items-center gap-1 px-2 py-1 text-xs rounded-sm transition-colors',
                    lang === 'en'
                        ? 'bg-accent text-accent-foreground font-semibold shadow-xs'
                        : 'hover:text-foreground',
                )}
                title="English"
                aria-pressed={lang === 'en'}
            >
                <span>EN</span>
            </button>

            <button
                type="button"
                onClick={() => setLang('id')}
                className={cn(
                    'flex items-center gap-1 px-2 py-1 text-xs rounded-sm transition-colors',
                    lang === 'id'
                        ? 'bg-accent text-accent-foreground font-semibold shadow-xs'
                        : 'hover:text-foreground',
                )}
                title="Bahasa Indonesia"
                aria-pressed={lang === 'id'}
            >
                <span>ID</span>
            </button>
        </div>
    );
}
