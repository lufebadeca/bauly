import { translationsLandingNew } from '@/lib/translations-landing-new';

type TranslationKey = keyof typeof translationsLandingNew.es | string;

export type TranslationFunction = (key: TranslationKey) => string;
