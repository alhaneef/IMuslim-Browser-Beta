<script lang="ts">
  import Card from '../../ui/Card.svelte';
  import { computePrayerTimes, fixHour, formatHours, METHODS, type PrayerName, type PrayerTimes } from '../../islamic/prayer-times';
  import { nextPrayerFrom, PRAYER_ORDER, formatCountdown, type NextPrayer } from '../../islamic/next-prayer';
  import { formatTriggerHours, triggerHours, type SalahPrayer } from '../../islamic/salah-mode';
  import { t } from '../../i18n/index.svelte';
  import {
    salahSettings,
    setAsrSchool,
    setHighLatitude,
    setIqamahOffset,
    setLocation,
    setMethod,
    setSalahModeEnabled
  } from './salah-store.svelte';
  import type { AsrSchool, HighLatitudeMode, MethodId } from '../../islamic/prayer-times';

  let now = $state(new Date());

  $effect(() => {
    const interval = setInterval(() => {
      now = new Date();
    }, 15000);
    return () => clearInterval(interval);
  });

  const s = $derived(salahSettings);

  // local civil hours for display
  const times = $derived.by(() => {
    const utc = computePrayerTimes({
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
    const shifted = {} as PrayerTimes;
    for (const name of PRAYER_ORDER) {
      shifted[name] = fixHour(utc[name] + s.location.utcOffsetHours);
    }
    return shifted;
  });

  // UTC hours for the countdown so it is device-timezone independent
  const utcTimes = $derived(
    computePrayerTimes({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      latitude: s.location.latitude,
      longitude: s.location.longitude,
      utcOffsetHours: 0,
      method: METHODS[s.method],
      asrSchool: s.asrSchool,
      highLatitude: s.highLatitude
    })
  );

  const nowUtcHours = $derived(now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600);
  const next = $derived<NextPrayer>(nextPrayerFrom(utcTimes, nowUtcHours));

  const ROWS: Array<{ name: PrayerName; salah: boolean }> = [
    { name: 'fajr', salah: true },
    { name: 'sunrise', salah: false },
    { name: 'dhuhr', salah: true },
    { name: 'asr', salah: true },
    { name: 'maghrib', salah: true },
    { name: 'isha', salah: true }
  ];

  const METHOD_LABELS: Record<Exclude<MethodId, 'CUSTOM'>, string> = {
    MWL: 'Muslim World League',
    ISNA: 'ISNA',
    EGYPT: 'Egyptian General Authority',
    UMM_AL_QURA: 'Umm al-Qura (Makkah)',
    KARACHI: 'University of Islamic Sciences, Karachi',
    SINGAPORE: 'Majlis Ugama Islam Singapura'
  };

  const iqamahFor = (prayer: SalahPrayer): string => formatTriggerHours(triggerHours(times, { id: 'a', name: '', offsets: s.iqamahOffsets }, prayer));
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.salah')}</h1>

  <!-- Countdown -->
  <section class="mt-6 rounded-xl border border-line-1 bg-surface-1 px-5 py-6 text-center">
    <p class="text-sm text-ink-2">{t('dashboard.nextPrayer')}</p>
    {#if !next.dayComplete}
      <p class="mt-2 text-3xl font-semibold text-ink-1">{t(`prayer.${next.name}` as Parameters<typeof t>[0])}</p>
      <p class="mt-1 text-2xl font-semibold text-accent">{formatCountdown(next.minutesUntil)}</p>
      <p class="mt-1 text-sm text-ink-2">{formatHours(times[next.name])}</p>
    {:else}
      <p class="mt-2 text-xl font-semibold text-ink-1">{t(`prayer.fajr` as Parameters<typeof t>[0])}</p>
      <p class="mt-1 text-sm text-ink-2">{formatHours(times.fajr)}</p>
    {/if}
    <p class="mt-3 text-xs text-ink-3">{s.location.label}</p>
  </section>

  <!-- Times table -->
  <section class="mt-6" aria-label={t('salah.timetable')}>
    <div class="overflow-x-auto rounded-xl border border-line-1">
      <table class="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr class="bg-surface-2 text-ink-2">
            <th class="px-4 py-2.5 text-start font-medium">{t('salah.prayer')}</th>
            <th class="px-4 py-2.5 text-end font-medium">{t('salah.adhan')}</th>
            <th class="px-4 py-2.5 text-end font-medium">{t('salah.iqamah')}</th>
          </tr>
        </thead>
        <tbody>
          {#each ROWS as row (row.name)}
            <tr class="border-t border-line-1 {next.name === row.name && !next.dayComplete ? 'bg-accent-soft' : ''}">
              <td class="px-4 py-2.5 text-start font-medium text-ink-1">{t(`prayer.${row.name}` as Parameters<typeof t>[0])}</td>
              <td class="px-4 py-2.5 text-end text-ink-2">{formatHours(times[row.name])}</td>
              <td class="px-4 py-2.5 text-end text-ink-2">
                {#if row.salah}
                  {iqamahFor(row.name as SalahPrayer)}
                {:else}
                  -
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <!-- Iqamah offsets editor -->
  <section class="mt-8" aria-labelledby="salah-iqamah">
    <h2 id="salah-iqamah" class="text-base font-semibold">{t('salah.offsetsTitle')}</h2>
    <p class="mt-1 text-sm text-ink-3">{t('salah.offsetsDesc')}</p>
    <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
      {#each ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as prayer (prayer)}
        <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="iqamah-{prayer}">
          <span class="block text-xs text-ink-2">{t(`prayer.${prayer}` as Parameters<typeof t>[0])}</span>
          <input
            id="iqamah-{prayer}"
            type="number"
            min="0"
            max="120"
            value={s.iqamahOffsets[prayer as SalahPrayer] ?? ''}
            onchange={(e) => setIqamahOffset(prayer as SalahPrayer, Number(e.currentTarget.value))}
            class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
          />
        </label>
      {/each}
    </div>
  </section>

  <!-- Calculation settings -->
  <section class="mt-8" aria-labelledby="salah-calc">
    <h2 id="salah-calc" class="text-base font-semibold">{t('salah.calcTitle')}</h2>
    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="salah-method">
        <span class="block text-xs text-ink-2">{t('salah.method')}</span>
        <select
          id="salah-method"
          value={s.method}
          onchange={(e) => setMethod(e.currentTarget.value as Exclude<MethodId, 'CUSTOM'>)}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        >
          {#each Object.keys(METHOD_LABELS) as m (m)}
            <option value={m}>{METHOD_LABELS[m as Exclude<MethodId, 'CUSTOM'>]}</option>
          {/each}
        </select>
      </label>
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="salah-school">
        <span class="block text-xs text-ink-2">{t('salah.asrSchool')}</span>
        <select
          id="salah-school"
          value={s.asrSchool}
          onchange={(e) => setAsrSchool(e.currentTarget.value as AsrSchool)}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        >
          <option value="standard">{t('salah.asrStandard')}</option>
          <option value="hanafi">{t('salah.asrHanafi')}</option>
        </select>
      </label>
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="salah-highlat">
        <span class="block text-xs text-ink-2">{t('salah.highLat')}</span>
        <select
          id="salah-highlat"
          value={s.highLatitude}
          onchange={(e) => setHighLatitude(e.currentTarget.value as HighLatitudeMode)}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        >
          <option value="angle">{t('salah.highLatAngle')}</option>
          <option value="middle">{t('salah.highLatMiddle')}</option>
          <option value="seventh">{t('salah.highLatSeventh')}</option>
          <option value="none">{t('salah.highLatNone')}</option>
        </select>
      </label>
    </div>
  </section>

  <!-- Location -->
  <section class="mt-8" aria-labelledby="salah-location">
    <h2 id="salah-location" class="text-base font-semibold">{t('salah.location')}</h2>
    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="loc-label">
        <span class="block text-xs text-ink-2">{t('salah.label')}</span>
        <input
          id="loc-label"
          type="text"
          maxlength="80"
          value={s.location.label}
          onchange={(e) => setLocation({ ...s.location, label: e.currentTarget.value.slice(0, 80) })}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        />
      </label>
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="loc-lat">
        <span class="block text-xs text-ink-2">{t('salah.lat')}</span>
        <input
          id="loc-lat"
          type="number"
          min="-90"
          max="90"
          step="0.0001"
          value={s.location.latitude}
          onchange={(e) => {
            const v = Number(e.currentTarget.value);
            if (Number.isFinite(v) && v >= -90 && v <= 90) setLocation({ ...s.location, latitude: v });
          }}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        />
      </label>
      <label class="block rounded-lg border border-line-1 bg-surface-1 p-3" for="loc-lng">
        <span class="block text-xs text-ink-2">{t('salah.lng')}</span>
        <input
          id="loc-lng"
          type="number"
          min="-180"
          max="180"
          step="0.0001"
          value={s.location.longitude}
          onchange={(e) => {
            const v = Number(e.currentTarget.value);
            if (Number.isFinite(v) && v >= -180 && v <= 180) setLocation({ ...s.location, longitude: v });
          }}
          class="mt-1 h-9 w-full rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        />
      </label>
    </div>
  </section>

  <!-- Salah Mode toggle -->
  <section class="mt-8">
    <Card title="salah.salahMode">
      <p class="text-sm text-ink-2">{t('salah.salahModeDesc')}</p>
      <label class="mt-3 inline-flex items-center gap-2 text-sm text-ink-1" for="salah-mode-enabled">
        <input
          id="salah-mode-enabled"
          type="checkbox"
          checked={s.salahModeEnabled}
          onchange={(e) => setSalahModeEnabled(e.currentTarget.checked)}
          class="h-4 w-4 accent-[var(--color-accent)]"
        />
        {t('salah.salahModeEnabled')}
      </label>
    </Card>
  </section>
</div>
