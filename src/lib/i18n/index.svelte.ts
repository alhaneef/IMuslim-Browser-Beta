/**
 * Translation access layer. The active locale lives in the settings store;
 * catalogs are static and fully typed.
 */
import { en, type TranslationKey } from './en';
import { ar } from './ar';
import { settings, type Locale } from '../stores/settings.svelte';

const catalogs: Record<Locale, Record<TranslationKey, string>> = { en, ar };

export function t(key: TranslationKey): string {
  const catalog = catalogs[settings.locale];
  return catalog?.[key] ?? key;
}

export function locale(): Locale {
  return settings.locale;
}

export type { TranslationKey };
