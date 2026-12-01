/**
 * Adhkar settings + counter state (Svelte 5 runes), persisted through the
 * schema-versioned store. Pure validation lives in adhkar-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import { incrementCounter, normalizeAdhkarSettings, type AdhkarSettings, type ReminderChannel } from './adhkar-store-schema';
import { toHijri } from '../../islamic/hijri';

const ADHKAR_KEY = 'imuslim.adhkar';
const ADHKAR_SCHEMA_VERSION = 1;

function loadInitial(): AdhkarSettings {
  return normalizeAdhkarSettings(loadStore<unknown>(ADHKAR_KEY, ADHKAR_SCHEMA_VERSION));
}

export const adhkarSettings = $state<AdhkarSettings>(loadInitial());

function persist(): void {
  saveStore(ADHKAR_KEY, ADHKAR_SCHEMA_VERSION, {
    remindersEnabled: adhkarSettings.remindersEnabled,
    intervalMinutes: adhkarSettings.intervalMinutes,
    channels: [...adhkarSettings.channels],
    quietHours: { ...adhkarSettings.quietHours },
    counters: { ...adhkarSettings.counters }
  });
}

export function setRemindersEnabled(enabled: boolean): void {
  adhkarSettings.remindersEnabled = enabled;
  persist();
}

export function setIntervalMinutes(minutes: number): void {
  if (Number.isFinite(minutes) && minutes >= 5 && minutes <= 720) {
    adhkarSettings.intervalMinutes = Math.round(minutes);
    persist();
  }
}

export function setChannels(channels: ReminderChannel[]): void {
  if (channels.length > 0) {
    adhkarSettings.channels = [...channels];
    persist();
  }
}

export function setQuietHours(enabled: boolean, startHour: number, endHour: number): void {
  const clamp = (h: number) => (Number.isFinite(h) ? Math.min(23, Math.max(0, Math.round(h))) : 0);
  adhkarSettings.quietHours = { enabled, startHour: clamp(startHour), endHour: clamp(endHour) };
  persist();
}

/** Hijri day key for today's counters. */
export function todayDayKey(now: Date = new Date()): string {
  const h = toHijri(now, 'en', 0);
  return `${h.year}-${h.month}-${h.day}`;
}

export function currentCount(itemId: string, dayKey = todayDayKey()): number {
  return adhkarSettings.counters[dayKey]?.[itemId] ?? 0;
}

export function bumpCounter(itemId: string, target?: number, dayKey = todayDayKey()): number {
  const result = incrementCounter(adhkarSettings.counters, dayKey, itemId, target);
  adhkarSettings.counters = result.counters;
  persist();
  return result.count;
}

export type { AdhkarSettings, ReminderChannel };
