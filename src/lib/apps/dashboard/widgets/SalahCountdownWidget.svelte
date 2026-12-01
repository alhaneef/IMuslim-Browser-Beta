<script lang="ts">
  import Card from '../../../ui/Card.svelte';
  import { computePrayerTimes, fixHour, formatHours, METHODS, type PrayerTimes } from '../../../islamic/prayer-times';
  import { nextPrayerFrom, formatCountdown, type NextPrayer } from '../../../islamic/next-prayer';
  import { t } from '../../../i18n/index.svelte';

  /**
   * Makkah default until a user location lands in Settings (SPEC Section 9);
   * countdown math runs entirely in UTC hours so the duration is correct on
   * every device regardless of its own timezone.
   */
  const MAKKAH = { latitude: 21.4225, longitude: 39.8262, utcOffsetHours: 3 };

  let now = $state(new Date());

  $effect(() => {
    const interval = setInterval(() => {
      now = new Date();
    }, 15000);
    return () => clearInterval(interval);
  });

  const utcTimes = $derived(
    computePrayerTimes({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      latitude: MAKKAH.latitude,
      longitude: MAKKAH.longitude,
      utcOffsetHours: 0,
      method: METHODS.UMM_AL_QURA,
      asrSchool: 'standard',
      highLatitude: 'angle'
    })
  );

  const nowUtcHours = $derived(now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600);
  const next = $derived<NextPrayer | null>(nextPrayerFrom(utcTimes, nowUtcHours));
  const displayed = $derived<PrayerTimes>({
    fajr: fixHour(utcTimes.fajr + MAKKAH.utcOffsetHours),
    sunrise: fixHour(utcTimes.sunrise + MAKKAH.utcOffsetHours),
    dhuhr: fixHour(utcTimes.dhuhr + MAKKAH.utcOffsetHours),
    asr: fixHour(utcTimes.asr + MAKKAH.utcOffsetHours),
    maghrib: fixHour(utcTimes.maghrib + MAKKAH.utcOffsetHours),
    isha: fixHour(utcTimes.isha + MAKKAH.utcOffsetHours)
  });
</script>

<Card title="dashboard.nextPrayer">
  {#if !next}
    <p class="text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else}
    <p class="text-lg font-semibold text-ink-1">{t(`prayer.${next.name}` as Parameters<typeof t>[0])}</p>
    {#if !next.dayComplete}
      <p class="mt-1 text-3xl font-semibold text-accent">{formatCountdown(next.minutesUntil)}</p>
      <p class="mt-1 text-sm text-ink-2">{formatHours(displayed[next.name])}</p>
    {:else}
      <p class="mt-2 text-sm text-ink-2">{formatHours(displayed.fajr)}</p>
    {/if}
    <p class="mt-3 text-xs text-ink-3">{t('dashboard.locationNote')}</p>
  {/if}
</Card>
