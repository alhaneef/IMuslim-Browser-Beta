/**
 * Settings state (Svelte 5 runes) with persistence through the schema-versioned
 * store layer. Pure validation lives in settings-schema.ts.
 */
import { loadStore, saveStore } from '../core/storage';
import {
  normalizeSettings,
  SETTINGS_DEFAULTS,
  type Locale,
  type Settings,
  type ThemeMode
} from './settings-schema';

export type { Locale, Settings, ThemeMode };

const SETTINGS_KEY = 'imuslim.settings';
const SETTINGS_SCHEMA_VERSION = 1;

function loadInitial(): Settings {
  return normalizeSettings(loadStore<unknown>(SETTINGS_KEY, SETTINGS_SCHEMA_VERSION));
}

export const settings = $state<Settings>(loadInitial());

export function setTheme(theme: ThemeMode): void {
  settings.theme = theme;
  saveStore(SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, { ...settings });
  applyTheme();
}

export function setLocale(locale: Locale): void {
  settings.locale = locale;
  saveStore(SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, { ...settings });
  applyLocale();
}

export function setOnboarded(onboarded: boolean): void {
  settings.onboarded = onboarded;
  saveStore(SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, { ...settings });
}

/** Resolve the effective dark mode, honoring the system setting. */
export function isDarkMode(theme: ThemeMode, systemDark: boolean): boolean {
  return theme === 'dark' || (theme === 'system' && systemDark);
}

export function applyTheme(): void {
  if (typeof document === 'undefined') return;
  let systemDark = false;
  try {
    systemDark = globalThis.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    systemDark = false;
  }
  document.documentElement.classList.toggle('dark', isDarkMode(settings.theme, systemDark));
}

export function applyLocale(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = settings.locale;
  document.documentElement.dir = settings.locale === 'ar' ? 'rtl' : 'ltr';
}

/** Wire theme/locale side effects; returns a disposer. */
export function initSettings(): () => void {
  applyTheme();
  applyLocale();
  let media: MediaQueryList | null = null;
  try {
    media = globalThis.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', () => applyTheme());
  } catch {
    media = null;
  }
  return () => {
    try {
      media?.removeEventListener?.('change', () => applyTheme());
    } catch {
      /* noop */
    }
  };
}

export { SETTINGS_DEFAULTS };
