/**
 * Salah settings state (Svelte 5 runes) persisted through the schema-versioned
 * store. Pure validation lives in salah-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import {
  normalizeSalahSettings,
  SALAH_SETTINGS_DEFAULTS,
  type SalahLocation,
  type SalahSettings
} from './salah-store-schema';
import type { AsrSchool, HighLatitudeMode, MethodId } from '../../islamic/prayer-times';
import type { SalahPrayer } from '../../islamic/salah-mode';

const SALAH_KEY = 'imuslim.salah';
const SALAH_SCHEMA_VERSION = 1;

function loadInitial(): SalahSettings {
  return normalizeSalahSettings(loadStore<unknown>(SALAH_KEY, SALAH_SCHEMA_VERSION));
}

export const salahSettings = $state<SalahSettings>(loadInitial());

function persist(): void {
  saveStore(SALAH_KEY, SALAH_SCHEMA_VERSION, {
    location: { ...salahSettings.location },
    method: salahSettings.method,
    asrSchool: salahSettings.asrSchool,
    highLatitude: salahSettings.highLatitude,
    iqamahOffsets: { ...salahSettings.iqamahOffsets },
    salahModeEnabled: salahSettings.salahModeEnabled,
    salahModeGraceMinutes: salahSettings.salahModeGraceMinutes
  });
}

export function setLocation(location: SalahLocation): void {
  salahSettings.location = { ...location };
  persist();
}

export function setMethod(method: Exclude<MethodId, 'CUSTOM'>): void {
  salahSettings.method = method;
  persist();
}

export function setAsrSchool(school: AsrSchool): void {
  salahSettings.asrSchool = school;
  persist();
}

export function setHighLatitude(mode: HighLatitudeMode): void {
  salahSettings.highLatitude = mode;
  persist();
}

export function setIqamahOffset(prayer: SalahPrayer, minutes: number): void {
  if (!Number.isFinite(minutes) || minutes < 0 || minutes > 120) return;
  salahSettings.iqamahOffsets = { ...salahSettings.iqamahOffsets, [prayer]: Math.round(minutes) };
  persist();
}

export function setSalahModeEnabled(enabled: boolean): void {
  salahSettings.salahModeEnabled = enabled;
  persist();
}

export { SALAH_SETTINGS_DEFAULTS };
