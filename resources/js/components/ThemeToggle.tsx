import React from 'react';
import { useTheme } from '@/lib/theme';
import { Moon, Sun, Laptop } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
    const { theme, setTheme } = useTheme();

    return (
        <div
            className={cn(
                'inline-flex items-center rounded-md border border-border bg-card p-0.5 text-muted-foreground',
                className,
            )}
            role="group"
            aria-label="Appearance Mode"
        >
            <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                    'flex items-center gap-1.5 px-2 py-1 text-xs rounded-sm transition-colors',
                    theme === 'light'
                        ? 'bg-accent text-accent-foreground font-medium shadow-xs'
                        : 'hover:text-foreground',
                )}
                title="Light mode"
                aria-pressed={theme === 'light'}
            >
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Light</span>
            </button>

            <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                    'flex items-center gap-1.5 px-2 py-1 text-xs rounded-sm transition-colors',
                    theme === 'dark'
                        ? 'bg-accent text-accent-foreground font-medium shadow-xs'
                        : 'hover:text-foreground',
                )}
                title="Dark mode"
                aria-pressed={theme === 'dark'}
            >
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dark</span>
            </button>

            <button
                type="button"
                onClick={() => setTheme('system')}
                className={cn(
                    'flex items-center gap-1.5 px-2 py-1 text-xs rounded-sm transition-colors',
                    theme === 'system'
                        ? 'bg-accent text-accent-foreground font-medium shadow-xs'
                        : 'hover:text-foreground',
                )}
                title="System mode"
                aria-pressed={theme === 'system'}
            >
                <Laptop className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Auto</span>
            </button>
        </div>
    );
}
