<script lang="ts">
  import { computePrayerTimes, METHODS, type PrayerTimes } from '../../islamic/prayer-times';
  import { pendingSalahTrigger, type SalahPrayer } from '../../islamic/salah-mode';
  import { loadAdhkar } from '../../data/loader';
  import { t } from '../../i18n/index.svelte';
  import { salahSettings } from './salah-store.svelte';

  /**
   * Salah Mode (SPEC Section 9.3): a full-screen, non-dismissable modal at the
   * Iqamah trigger. Times are evaluated in UTC hours so the trigger fires
   * correctly on every device timezone.
   */
  let activePrayer = $state<SalahPrayer | null>(null);
  let prepDhikr = $state<{ text: string; chapter: string } | null>(null);
  let now = $state(new Date());

  $effect(() => {
    const interval = setInterval(() => {
      now = new Date();
    }, 10000);
    return () => clearInterval(interval);
  });

  const nowUtcHours = $derived(now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600);

  const utcTimes = $derived.by(() => {
    const s = salahSettings;
    return computePrayerTimes({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      latitude: s.location.latitude,
      longitude: s.location.longitude,
      utcOffsetHours: 0,
      method: METHODS[s.method],
      asrSchool: s.asrSchool,
      highLatitude: s.highLatitude
    });
  });

  const profile = $derived(salahSettings.iqamahOffsets ? { id: 'active', name: '', offsets: salahSettings.iqamahOffsets } : null);
  const pending = $derived(
    salahSettings.salahModeEnabled ? pendingSalahTrigger(utcTimes, profile, nowUtcHours, salahSettings.salahModeGraceMinutes) : null
  );

  $effect(() => {
    activePrayer = pending;
  });

  $effect(() => {
    if (!prepDhikr) {
      void (async () => {
        try {
          const data = await loadAdhkar();
          const chapter = data.chapters.find((ch) => ch.category.includes('المسجد')) ?? data.chapters[0];
          const item = chapter?.items[0];
          if (chapter && item) {
            prepDhikr = { text: item.text, chapter: chapter.category };
          }
        } catch {
          prepDhikr = null;
        }
      })();
    }
  });

  function confirmPrayed(): void {
    activePrayer = null;
  }
</script>

{#if activePrayer}
  <div
    class="fixed inset-0 z-50 grid place-items-center bg-[rgba(6,8,12,0.92)]"
    role="alertdialog"
    aria-modal="true"
    aria-label={t(`prayer.${activePrayer}` as Parameters<typeof t>[0])}
  >
    <div class="mx-4 w-full max-w-xl rounded-2xl bg-surface-0 p-6 text-center sm:p-10">
      <p class="text-sm font-medium text-accent">{t('salah.modeTitle')}</p>
      <p class="mt-3 text-4xl font-semibold text-ink-1">{t(`prayer.${activePrayer}` as Parameters<typeof t>[0])}</p>
      <p class="mt-2 text-sm text-ink-2">{t('salah.modeBody')}</p>

      {#if prepDhikr}
        <p class="mt-6 text-xs font-medium text-ink-3">{prepDhikr.chapter}</p>
        <p class="mt-2 font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.125rem, 2.2vw, 1.5rem)">
          {prepDhikr.text}
        </p>
      {/if}

      <button
        type="button"
        onclick={confirmPrayed}
        class="mt-8 w-full rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
      >
        {t('salah.prayed')}
      </button>
    </div>
  </div>
{/if}
