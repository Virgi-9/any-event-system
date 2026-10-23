import '../css/app.css';

import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './lib/theme';
import { LanguageProvider } from './lib/i18n';

const appName = import.meta.env.VITE_APP_NAME || 'EMS Adaro-Alamtri';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        // Dynamic page resolver with Vite glob
        const pages = import.meta.glob('./pages/**/*.tsx');
        return resolvePageComponent(
            `./pages/${name}.tsx`,
            pages,
        ) as Promise<ResolvedComponent>;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(
            <ThemeProvider>
                <LanguageProvider>
                    <App {...props} />
                </LanguageProvider>
            </ThemeProvider>,
        );
    },
    progress: {
        color: 'var(--primary)',
    },
});
