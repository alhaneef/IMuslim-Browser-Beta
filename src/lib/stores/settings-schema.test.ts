import { describe, expect, it } from 'vitest';
import { normalizeSettings, SETTINGS_DEFAULTS } from './settings-schema';

describe('settings normalization', () => {
  it('falls back to defaults for null or garbage input', () => {
    expect(normalizeSettings(null)).toEqual(SETTINGS_DEFAULTS);
    expect(normalizeSettings(undefined)).toEqual(SETTINGS_DEFAULTS);
    expect(normalizeSettings('junk')).toEqual(SETTINGS_DEFAULTS);
    expect(normalizeSettings(42)).toEqual(SETTINGS_DEFAULTS);
  });

  it('falls back per-field for invalid values', () => {
    expect(normalizeSettings({ theme: 'neon', locale: 'de' })).toEqual(SETTINGS_DEFAULTS);
    expect(normalizeSettings({ theme: 'dark', locale: 'de' })).toEqual({
      theme: 'dark',
      locale: 'en',
      onboarded: false
    });
    expect(normalizeSettings({ theme: 'light', locale: 'ar' })).toEqual({
      theme: 'light',
      locale: 'ar',
      onboarded: false
    });
  });

  it('accepts valid values verbatim', () => {
    expect(normalizeSettings({ theme: 'system', locale: 'en' })).toEqual({
      theme: 'system',
      locale: 'en',
      onboarded: false
    });
  });

  it('tracks the onboarding flag strictly', () => {
    expect(SETTINGS_DEFAULTS.onboarded).toBe(false);
    expect(normalizeSettings({ theme: 'dark', locale: 'ar', onboarded: true })).toEqual({
      theme: 'dark',
      locale: 'ar',
      onboarded: true
    });
    // only the exact boolean true counts; everything else means "not onboarded"
    expect(normalizeSettings({ onboarded: 'yes' }).onboarded).toBe(false);
    expect(normalizeSettings({ onboarded: 1 }).onboarded).toBe(false);
    expect(normalizeSettings({ onboarded: null }).onboarded).toBe(false);
  });
});
