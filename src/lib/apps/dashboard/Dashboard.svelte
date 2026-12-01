<script lang="ts">
  import Icon, { type IconName } from '../../ui/Icon.svelte';
  import { navigate, type RouteId } from '../../core/router';
  import { t } from '../../i18n/index.svelte';
  import { settings } from '../../stores/settings.svelte';
  import { formatGregorian, formatHijri, toHijri } from '../../islamic/hijri';
  import AyahWidget from './widgets/AyahWidget.svelte';
  import HadithWidget from './widgets/HadithWidget.svelte';
  import DhikrWidget from './widgets/DhikrWidget.svelte';
  import SalahCountdownWidget from './widgets/SalahCountdownWidget.svelte';
  import KhatmWidget from './widgets/KhatmWidget.svelte';

  const now = $state(new Date());

  $effect(() => {
    const interval = setInterval(() => {
      now.setTime(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  });

  const hijriLine = $derived(formatHijri(toHijri(now, settings.locale), settings.locale));
  const gregorianLine = $derived(formatGregorian(now, settings.locale));
  const weekdayLine = $derived(toHijri(now, settings.locale).weekdayName);

  const APPS: Array<{ id: RouteId; icon: IconName; label: Parameters<typeof t>[0] }> = [
    { id: 'quran', icon: 'quran', label: 'nav.quran' },
    { id: 'hadith', icon: 'hadith', label: 'nav.hadith' },
    { id: 'adhkar', icon: 'adhkar', label: 'nav.adhkar' },
    { id: 'salah', icon: 'salah', label: 'nav.salah' },
    { id: 'projects', icon: 'projects', label: 'nav.projects' },
    { id: 'todos', icon: 'khatm', label: 'nav.todos' },
    { id: 'notes', icon: 'notes', label: 'nav.notes' },
    { id: 'search', icon: 'search', label: 'nav.search' },
    { id: 'settings', icon: 'settings', label: 'nav.settings' }
  ];
</script>

<div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('dashboard.title')}</h1>

  <!-- Date + salah row: Hijri first (SPEC Section 13.1) -->
  <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
    <section
      class="rounded-xl border border-line-1 bg-surface-1 px-5 py-6 text-center"
      aria-label={t('dashboard.today')}
    >
      <p class="text-sm text-ink-2">{weekdayLine}</p>
      <p class="mt-2 font-semibold text-ink-1" style="font-size: clamp(1.25rem, 2.5vw, 1.75rem)">
        {hijriLine}
      </p>
      <p class="mt-1 text-sm text-ink-2">{gregorianLine}</p>
      <p class="mt-3 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
        {t('date.hijri')}
      </p>
    </section>
    <SalahCountdownWidget />
  </div>

  <!-- Khatm/Azm: dashboard-top position per SPEC Section 11.1 -->
  <div class="mt-4 grid grid-cols-1 md:grid-cols-3">
    <div class="md:col-span-1">
      <KhatmWidget />
    </div>
  </div>

  <!-- Sacred content row -->
  <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
    <div class="lg:col-span-2">
      <AyahWidget />
    </div>
    <DhikrWidget />
    <div class="lg:col-span-2">
      <HadithWidget />
    </div>
  </div>

  <!-- Applications launcher: lists shipped apps; grows as milestones land -->
  <section class="mt-8" aria-label={t('dashboard.launcher')}>
    <h2 class="text-base font-semibold">{t('dashboard.launcher')}</h2>
    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {#each APPS as app (app.id)}
        <button
          type="button"
          onclick={() => navigate(app.id)}
          class="flex items-center gap-3 rounded-xl border border-line-1 bg-surface-1 px-4 py-4 text-start transition-colors duration-150 hover:bg-surface-2"
        >
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
            <Icon name={app.icon} />
          </span>
          <span class="min-w-0 truncate font-medium">{t(app.label)}</span>
        </button>
      {/each}
    </div>
    <p class="mt-4 text-sm text-ink-3">{t('dashboard.welcome')}</p>
  </section>
</div>
