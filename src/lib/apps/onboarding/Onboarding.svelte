<script lang="ts">
  /**
   * First-time onboarding: a three-step welcome overlay — identity,
   * language/theme, and prayer location — shown once (settings.onboarded),
   * then replayable from Settings. Bottom-sheet on small screens, centered
   * card on larger ones.
   */
  import Icon, { type IconName } from '../../ui/Icon.svelte';
  import { t } from '../../i18n/index.svelte';
  import { setLocale, setOnboarded, setTheme, settings } from '../../stores/settings.svelte';
  import { setLocation } from '../salah/salah-store.svelte';
  import type { Locale, ThemeMode } from '../../stores/settings-schema';
  import type { SalahLocation } from '../salah/salah-store-schema';

  const LAST_STEP = 2;
  let step = $state(0);

  const THEMES: Array<{ value: ThemeMode; icon: IconName; key: Parameters<typeof t>[0] }> = [
    { value: 'light', icon: 'sun', key: 'settings.theme.light' },
    { value: 'dark', icon: 'moon', key: 'settings.theme.dark' },
    { value: 'system', icon: 'monitor', key: 'settings.theme.system' }
  ];
  const LOCALES: Array<{ value: Locale; key: Parameters<typeof t>[0] }> = [
    { value: 'en', key: 'settings.language.english' },
    { value: 'ar', key: 'settings.language.arabic' }
  ];

  interface CityPreset {
    label: string;
    latitude: number;
    longitude: number;
    utcOffsetHours: number;
  }
  const CITY_PRESETS: CityPreset[] = [
    { label: 'Makkah', latitude: 21.4225, longitude: 39.8262, utcOffsetHours: 3 },
    { label: 'Madinah', latitude: 24.4672, longitude: 39.6111, utcOffsetHours: 3 },
    { label: 'Riyadh', latitude: 24.7136, longitude: 46.6753, utcOffsetHours: 3 },
    { label: 'Dubai', latitude: 25.2048, longitude: 55.2708, utcOffsetHours: 4 },
    { label: 'Cairo', latitude: 30.0444, longitude: 31.2357, utcOffsetHours: 2 },
    { label: 'Istanbul', latitude: 41.0082, longitude: 28.9784, utcOffsetHours: 3 },
    { label: 'London', latitude: 51.5074, longitude: -0.1278, utcOffsetHours: 0 },
    { label: 'New York', latitude: 40.7128, longitude: -74.006, utcOffsetHours: -5 },
    { label: 'Jakarta', latitude: -6.2088, longitude: 106.8456, utcOffsetHours: 7 },
    { label: 'Karachi', latitude: 24.8607, longitude: 67.0011, utcOffsetHours: 5 }
  ];

  let custom = $state({ label: '', latitude: '', longitude: '', utcOffsetHours: '' });
  let picked = $state<string | null>(null);
  let locError = $state(false);

  function pickPreset(city: CityPreset): void {
    picked = city.label;
    custom = {
      label: city.label,
      latitude: String(city.latitude),
      longitude: String(city.longitude),
      utcOffsetHours: String(city.utcOffsetHours)
    };
    locError = false;
  }

  function parseCustom(): SalahLocation | null {
    const lat = Number(custom.latitude);
    const lon = Number(custom.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) return null;
    const utcRaw = Number(custom.utcOffsetHours);
    const utc = Number.isFinite(utcRaw) && utcRaw >= -12 && utcRaw <= 14 ? utcRaw : 0;
    const label = custom.label.trim().slice(0, 80) || 'Custom';
    return { latitude: lat, longitude: lon, label, utcOffsetHours: utc };
  }

  function finish(): void {
    const touched = custom.latitude.trim() !== '' && custom.longitude.trim() !== '';
    if (touched) {
      const location = parseCustom();
      if (location === null) {
        locError = true;
        return;
      }
      setLocation(location);
    }
    setOnboarded(true);
  }
</script>

<div
  class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6"
  role="dialog"
  aria-modal="true"
  aria-label={t('onboarding.title')}
>
  <div
    class="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-line-1 bg-surface-1 p-5 sm:max-w-md sm:rounded-2xl sm:p-6"
  >
    <p class="text-xs font-medium text-ink-2">
      {t('onboarding.step')} {step + 1} {t('onboarding.of')} 3
    </p>
    <div class="mt-2 flex gap-1.5" aria-hidden="true">
      {#each [0, 1, 2] as i (i)}
        <span class="h-1.5 w-8 rounded-full {i <= step ? 'bg-accent' : 'bg-surface-2'}"></span>
      {/each}
    </div>

    {#if step === 0}
      <div class="mt-6 text-center">
        <div
          class="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-accent text-lg font-semibold text-white"
          aria-hidden="true"
        >
          IM
        </div>
        <h1 class="mt-4 text-xl font-semibold">{t('onboarding.title')}</h1>
        <p class="mt-3 text-sm leading-relaxed text-ink-2">{t('onboarding.welcome.body')}</p>
      </div>
    {:else if step === 1}
      <h1 class="mt-6 text-lg font-semibold">{t('onboarding.language.title')}</h1>
      <p class="mt-2 text-sm text-ink-2">{t('onboarding.language.hint')}</p>
      <div class="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={t('onboarding.language.title')}>
        {#each LOCALES as option (option.value)}
          <button
            type="button"
            role="radio"
            aria-checked={settings.locale === option.value}
            lang={option.value}
            onclick={() => setLocale(option.value)}
            class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-150
              {settings.locale === option.value
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line-1 bg-surface-0 text-ink-2 hover:bg-surface-2'}"
          >
            <Icon name="globe" size={18} />
            {t(option.key)}
          </button>
        {/each}
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        {#each THEMES as option (option.value)}
          <button
            type="button"
            role="radio"
            aria-checked={settings.theme === option.value}
            onclick={() => setTheme(option.value)}
            class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-150
              {settings.theme === option.value
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line-1 bg-surface-0 text-ink-2 hover:bg-surface-2'}"
          >
            <Icon name={option.icon} size={18} />
            {t(option.key)}
          </button>
        {/each}
      </div>
    {:else}
      <h1 class="mt-6 text-lg font-semibold">{t('onboarding.location.title')}</h1>
      <p class="mt-2 text-sm text-ink-2">{t('onboarding.location.hint')}</p>
      <div class="mt-4 grid grid-cols-2 gap-2">
        {#each CITY_PRESETS as city (city.label)}
          <button
            type="button"
            onclick={() => pickPreset(city)}
            class="rounded-lg border px-3 py-2 text-sm transition-colors duration-150
              {picked === city.label
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line-1 bg-surface-0 text-ink-2 hover:bg-surface-2'}"
          >
            {city.label}
          </button>
        {/each}
      </div>
      <p class="mt-4 text-sm font-medium text-ink-2">{t('onboarding.location.custom')}</p>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <label class="col-span-2 text-xs text-ink-2">
          {t('onboarding.location.label')}
          <input
            type="text"
            bind:value={custom.label}
            class="mt-1 w-full rounded-lg border border-line-1 bg-surface-0 px-3 py-2 text-sm text-ink-1 outline-none focus:border-accent"
          />
        </label>
        <label class="text-xs text-ink-2">
          {t('onboarding.location.lat')}
          <input
            type="text"
            inputmode="decimal"
            bind:value={custom.latitude}
            class="mt-1 w-full rounded-lg border border-line-1 bg-surface-0 px-3 py-2 text-sm text-ink-1 outline-none focus:border-accent"
          />
        </label>
        <label class="text-xs text-ink-2">
          {t('onboarding.location.lon')}
          <input
            type="text"
            inputmode="decimal"
            bind:value={custom.longitude}
            class="mt-1 w-full rounded-lg border border-line-1 bg-surface-0 px-3 py-2 text-sm text-ink-1 outline-none focus:border-accent"
          />
        </label>
        <label class="col-span-2 text-xs text-ink-2">
          {t('onboarding.location.utc')}
          <input
            type="text"
            inputmode="decimal"
            bind:value={custom.utcOffsetHours}
            class="mt-1 w-full rounded-lg border border-line-1 bg-surface-0 px-3 py-2 text-sm text-ink-1 outline-none focus:border-accent"
          />
        </label>
      </div>
      {#if locError}
        <p class="mt-2 text-sm font-medium text-ink-1" role="alert">{t('onboarding.location.invalid')}</p>
      {/if}
    {/if}

    <div class="mt-6 flex items-center justify-between gap-2">
      {#if step > 0}
        <button
          type="button"
          onclick={() => (step = step - 1)}
          class="rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
        >
          {t('onboarding.back')}
        </button>
      {:else}
        <button
          type="button"
          onclick={() => setOnboarded(true)}
          class="text-sm text-ink-2 underline-offset-2 transition-colors duration-150 hover:underline"
        >
          {t('onboarding.skip')}
        </button>
      {/if}
      {#if step < LAST_STEP}
        <button
          type="button"
          onclick={() => (step = step + 1)}
          class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90"
        >
          {t('onboarding.next')}
        </button>
      {:else}
        <button
          type="button"
          onclick={finish}
          class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90"
        >
          {t('onboarding.begin')}
        </button>
      {/if}
    </div>
  </div>
</div>
