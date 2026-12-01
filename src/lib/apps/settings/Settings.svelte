<script lang="ts">
  import Icon, { type IconName } from '../../ui/Icon.svelte';
  import { t } from '../../i18n/index.svelte';
  import { setLocale, setOnboarded, setTheme, settings } from '../../stores/settings.svelte';
  import type { Locale, ThemeMode } from '../../stores/settings-schema';

  const THEME_OPTIONS: Array<{ value: ThemeMode; icon: IconName; label: Parameters<typeof t>[0] }> = [
    { value: 'light', icon: 'sun', label: 'settings.theme.light' },
    { value: 'dark', icon: 'moon', label: 'settings.theme.dark' },
    { value: 'system', icon: 'monitor', label: 'settings.theme.system' }
  ];

  const LOCALE_OPTIONS: Array<{ value: Locale; label: Parameters<typeof t>[0] }> = [
    { value: 'en', label: 'settings.language.english' },
    { value: 'ar', label: 'settings.language.arabic' }
  ];

  function exportData(): void {
    // All app stores live under the imuslim.* envelope keys; export them as
    // one JSON bundle so the user owns their data (SPEC Section 12.1.2).
    const bundle: Record<string, unknown> = { _exported: 'imuslim-browser', exportedAt: new Date().toISOString() };
    try {
      for (let i = 0; i < globalThis.localStorage.length; i++) {
        const key = globalThis.localStorage.key(i);
        if (key && key.startsWith('imuslim.') && !key.includes('.corrupt-')) {
          bundle[key] = JSON.parse(globalThis.localStorage.getItem(key) ?? 'null');
        }
      }
    } catch {
      // storage unavailable: export what was collected
    }
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `imuslim-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('settings.title')}</h1>

  <!-- Appearance -->
  <section class="mt-8" aria-labelledby="settings-appearance">
    <h2 id="settings-appearance" class="text-base font-semibold">{t('settings.appearance')}</h2>
    <div class="mt-3 rounded-xl border border-line-1 bg-surface-1 p-4">
      <p class="text-sm font-medium text-ink-2">{t('settings.theme')}</p>
      <div role="radiogroup" aria-label={t('settings.theme')} class="mt-3 flex flex-wrap gap-2">
        {#each THEME_OPTIONS as option (option.value)}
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
            {t(option.label)}
          </button>
        {/each}
      </div>
    </div>
  </section>

  <!-- Language -->
  <section class="mt-8" aria-labelledby="settings-language">
    <h2 id="settings-language" class="text-base font-semibold">{t('settings.language')}</h2>
    <div class="mt-3 rounded-xl border border-line-1 bg-surface-1 p-4">
      <div role="radiogroup" aria-label={t('settings.language')} class="flex flex-wrap gap-2">
        {#each LOCALE_OPTIONS as option (option.value)}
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
            {t(option.label)}
          </button>
        {/each}
      </div>
    </div>
  </section>

  <!-- First-time setup -->
  <section class="mt-8" aria-labelledby="settings-onboarding">
    <h2 id="settings-onboarding" class="text-base font-semibold">{t('settings.onboarding')}</h2>
    <div class="mt-3 rounded-xl border border-line-1 bg-surface-1 p-4">
      <p class="text-sm text-ink-2">{t('onboarding.replay.desc')}</p>
      <button
        type="button"
        onclick={() => setOnboarded(false)}
        class="mt-3 rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
      >
        {t('onboarding.replay')}
      </button>
    </div>
  </section>

  <!-- About -->
  <section class="mt-8" aria-labelledby="settings-about">
    <h2 id="settings-about" class="text-base font-semibold">{t('settings.about')}</h2>
    <div class="mt-3 rounded-xl border border-line-1 bg-surface-1 p-4">
      <p class="font-semibold">{t('app.name')}</p>
      <p class="mt-1 text-sm text-ink-2">
        {t('settings.about.version')}: 0.1.0
      </p>
      <p class="mt-3 text-sm leading-relaxed text-ink-2">{t('settings.about.description')}</p>
    </div>
  </section>

  <!-- Data ownership -->
  <section class="mt-8" aria-labelledby="settings-data">
    <h2 id="settings-data" class="text-base font-semibold">{t('settings.data')}</h2>
    <div class="mt-3 rounded-xl border border-line-1 bg-surface-1 p-4">
      <p class="text-sm text-ink-2">{t('settings.exportDesc')}</p>
      <button
        type="button"
        onclick={exportData}
        class="mt-3 rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
      >
        {t('settings.export')}
      </button>
    </div>
  </section>
</div>
