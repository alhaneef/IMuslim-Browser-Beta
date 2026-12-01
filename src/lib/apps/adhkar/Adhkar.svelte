<script lang="ts">
  import Card from '../../ui/Card.svelte';
  import { loadAdhkar, type AdhkarChapter } from '../../data/loader';
  import { t } from '../../i18n/index.svelte';
  import {
    adhkarSettings,
    bumpCounter,
    currentCount,
    setChannels,
    setQuietHours,
    setRemindersEnabled,
    setIntervalMinutes
  } from './adhkar-store.svelte';
  import { REMINDER_CHANNELS, type ReminderChannel } from './adhkar-store-schema';

  let chapters = $state<AdhkarChapter[] | null>(null);
  let failed = $state(false);
  let openChapter = $state<number | null>(null);

  $effect(() => {
    void (async () => {
      try {
        const data = await loadAdhkar();
        failed = false;
        chapters = data.chapters;
      } catch {
        failed = true;
      }
    })();
  });

  const CHANNEL_LABELS: Record<ReminderChannel, Parameters<typeof t>[0]> = {
    toast: 'adhkar.channelToast',
    notification: 'adhkar.channelNotification',
    modal: 'adhkar.channelModal'
  };

  function toggleChannel(channel: ReminderChannel): void {
    const current = new Set(adhkarSettings.channels);
    if (current.has(channel)) {
      const remaining = adhkarSettings.channels.filter((c) => c !== channel);
      if (remaining.length > 0) setChannels(remaining);
    } else {
      setChannels([...adhkarSettings.channels, channel]);
    }
  }

  async function enableNotifications(): Promise<void> {
    try {
      if (typeof Notification !== 'undefined') {
        await Notification.requestPermission();
      }
    } catch {
      // permission prompt unavailable on this platform
    }
  }
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.adhkar')}</h1>

  {#if failed}
    <p class="mt-6 text-sm text-ink-2">{t('dashboard.loadError')}</p>
  {:else if !chapters}
    <p class="mt-6 text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else}
    <!-- Chapters with counter mode (SPEC Section 8.2) -->
    <section class="mt-6 space-y-3" aria-label={t('adhkar.chapters')}>
      {#each chapters as chapter (chapter.id)}
        <div class="rounded-xl border border-line-1 bg-surface-1">
          <button
            type="button"
            onclick={() => (openChapter = openChapter === chapter.id ? null : chapter.id)}
            aria-expanded={openChapter === chapter.id}
            class="flex w-full items-center justify-between gap-3 px-4 py-3 text-start"
          >
            <span class="font-arabic text-base text-ink-1" dir="rtl">{chapter.category}</span>
            <span class="shrink-0 text-xs text-ink-3">{chapter.items.length}</span>
          </button>
          {#if openChapter === chapter.id}
            <div class="border-t border-line-1 p-4">
              <div class="space-y-4">
                <!-- Composite keys: dataset item ids may repeat within a chapter
                     (numbering preserved verbatim, docs/DATA_SOURCES.md). -->
                {#each chapter.items as item, idx (`${chapter.id}:${item.id}:${idx}`)}
                  <div class="rounded-lg border border-line-1 bg-surface-0 p-3">
                    <p class="font-arabic leading-loose text-ink-1" dir="rtl">{item.text}</p>
                    <div class="mt-3 flex items-center justify-between gap-3">
                      <span class="text-xs text-ink-3">
                        {#if item.repeat && item.repeat > 1}
                          {t('adhkar.counterTarget')} {item.repeat}
                        {:else}
                          {t('adhkar.counterTarget')} 1
                        {/if}
                      </span>
                      <span class="flex items-center gap-3">
                        <span class="text-sm font-semibold text-accent">
                          {currentCount(`${chapter.id}:${item.id}`)}/{item.repeat ?? 1}
                        </span>
                        <button
                          type="button"
                          onclick={() => bumpCounter(`${chapter.id}:${item.id}`, item.repeat)}
                          class="grid h-11 w-11 place-items-center rounded-full bg-accent text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
                          aria-label={t('adhkar.count')}
                        >
                          {currentCount(`${chapter.id}:${item.id}`)}
                        </button>
                      </span>
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </section>
  {/if}

  <!-- Reminder settings (SPEC Section 8.3, 8.5) -->
  <section class="mt-8">
    <Card title="adhkar.reminders">
      <label class="flex items-center gap-2 text-sm text-ink-1" for="adhkar-reminders-enabled">
        <input
          id="adhkar-reminders-enabled"
          type="checkbox"
          checked={adhkarSettings.remindersEnabled}
          onchange={(e) => setRemindersEnabled(e.currentTarget.checked)}
          class="h-4 w-4 accent-[var(--color-accent)]"
        />
        {t('adhkar.remindersEnabled')}
      </label>

      <label class="mt-4 block text-sm text-ink-2" for="adhkar-interval">
        {t('adhkar.interval')}
        <input
          id="adhkar-interval"
          type="number"
          min="5"
          max="720"
          value={adhkarSettings.intervalMinutes}
          onchange={(e) => setIntervalMinutes(Number(e.currentTarget.value))}
          class="mt-1 h-9 w-32 rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        />
      </label>

      <fieldset class="mt-4">
        <legend class="text-sm text-ink-2">{t('adhkar.channels')}</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each REMINDER_CHANNELS as channel (channel)}
            <button
              type="button"
              aria-pressed={adhkarSettings.channels.includes(channel)}
              onclick={() => toggleChannel(channel)}
              class="rounded-lg border px-3 py-2 text-sm transition-colors duration-150
                {adhkarSettings.channels.includes(channel)
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line-1 bg-surface-0 text-ink-2 hover:bg-surface-2'}"
            >
              {t(CHANNEL_LABELS[channel])}
            </button>
          {/each}
        </div>
      </fieldset>

      {#if adhkarSettings.channels.includes('notification')}
        <button
          type="button"
          onclick={() => void enableNotifications()}
          class="mt-3 rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
        >
          {t('adhkar.enableNotifications')}
        </button>
      {/if}

      <label class="mt-4 flex items-center gap-2 text-sm text-ink-1" for="adhkar-quiet-enabled">
        <input
          id="adhkar-quiet-enabled"
          type="checkbox"
          checked={adhkarSettings.quietHours.enabled}
          onchange={(e) => setQuietHours(e.currentTarget.checked, adhkarSettings.quietHours.startHour, adhkarSettings.quietHours.endHour)}
          class="h-4 w-4 accent-[var(--color-accent)]"
        />
        {t('adhkar.quietHours')}
      </label>
      {#if adhkarSettings.quietHours.enabled}
        <div class="mt-2 flex items-center gap-3 text-sm text-ink-2">
          <label for="quiet-start">{t('adhkar.quietStart')}</label>
          <input
            id="quiet-start"
            type="number"
            min="0"
            max="23"
            value={adhkarSettings.quietHours.startHour}
            onchange={(e) => setQuietHours(true, Number(e.currentTarget.value), adhkarSettings.quietHours.endHour)}
            class="h-9 w-20 rounded-md border border-line-1 bg-surface-0 px-2 text-ink-1 focus:border-accent"
          />
          <label for="quiet-end">{t('adhkar.quietEnd')}</label>
          <input
            id="quiet-end"
            type="number"
            min="0"
            max="23"
            value={adhkarSettings.quietHours.endHour}
            onchange={(e) => setQuietHours(true, adhkarSettings.quietHours.startHour, Number(e.currentTarget.value))}
            class="h-9 w-20 rounded-md border border-line-1 bg-surface-0 px-2 text-ink-1 focus:border-accent"
          />
        </div>
      {/if}
    </Card>
  </section>
</div>
