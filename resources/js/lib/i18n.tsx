import React, { createContext, useContext, useEffect, useState } from 'react';
import { enTranslations } from './i18n/en';
import { idTranslations } from './i18n/id';

export type Language = 'en' | 'id';

export const translations: Record<Language, Record<string, string>> = {
    en: enTranslations,
    id: idTranslations,
};

interface LanguageContextType {
    lang: Language;
    setLang: (lang: Language) => void;
    t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
    lang: 'en',
    setLang: () => {},
    t: (key: string, fallback?: string) => fallback || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [lang, setLangState] = useState<Language>(() => {
        if (typeof window !== 'undefined') {
            return (localStorage.getItem('locale') as Language) || 'en';
        }
        return 'en';
    });

    useEffect(() => {
        localStorage.setItem('locale', lang);
        document.documentElement.lang = lang;
    }, [lang]);

    const t = (key: string, fallback?: string): string => {
        return translations[lang]?.[key] || fallback || key;
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang: setLangState, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useTranslation() {
    return useContext(LanguageContext);
}
