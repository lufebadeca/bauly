"use client";

import { HeroChat } from '@/components/landing/HeroChat';
import { CategoriesGrid } from '@/components/landing/CategoriesGrid';
import { StoresCards } from '@/components/landing/StoresCards';
import { LandingCTA } from '@/components/landing/LandingCTA';
import { translationsLandingNew } from '@/lib/translations-landing-new';
import { useEffect, useState } from 'react';

type TranslationKey = keyof typeof translationsLandingNew.es;

export default function Home() {
  const [lang, setLang] = useState<'es' | 'en'>('es');

  useEffect(() => {
    // Detectar idioma del navegador (simple)
    const browserLang = navigator.language.startsWith('es') ? 'es' : 'en';
    setLang(browserLang as 'es' | 'en');
  }, []);

  const t = (key: string): string => {
    const translations = translationsLandingNew[lang] as Record<string, string>;
    return translations[key] || key;
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <main className="flex-grow">
        <HeroChat t={t} />
        <CategoriesGrid />
        <StoresCards t={t} />
        <LandingCTA t={t} />
      </main>
    </div>
  );
}