<script lang="ts">
  import Card from '../../ui/Card.svelte';
  import Icon from '../../ui/Icon.svelte';
  import {
    loadQuranIndex,
    loadSurah,
    type QuranIndexEntry,
    type QuranSurah
  } from '../../data/loader';
  import { t } from '../../i18n/index.svelte';
  import { settings } from '../../stores/settings.svelte';
  import { quranState, toggleBookmark, setLastRead } from './quran-store.svelte';

  let selected = $state<number | null>(null);
  let surah = $state<QuranSurah | null>(null);
  let index = $state<QuranIndexEntry[] | null>(null);
  let failed = $state(false);
  let showTranslation = $state(true);

  async function loadIndex(): Promise<void> {
    const data = await loadQuranIndex();
    failed = false;
    index = data;
  }

  async function openSurah(n: number): Promise<void> {
    selected = n;
    surah = null;
    try {
      const data = await loadSurah(n);
      failed = false;
      surah = data;
      const last = quranState.lastRead;
      if (!last || last.surah !== n) {
        setLastRead(n, 1);
      }
    } catch {
      failed = true;
    }
  }

  $effect(() => {
    void loadIndex();
  });

  function bookmarkAyah(s: QuranSurah, ayahIndex: number): void {
    const ayah = s.ayahs[ayahIndex];
    if (!ayah) return;
    toggleBookmark({
      ayah: ayah.n,
      surah: s.n,
      ayahInSurah: ayahIndex + 1,
      createdAt: Date.now()
    });
  }

  function isBookmarkedAyah(globalAyah: number): boolean {
    return quranState.bookmarks.some((b) => b.ayah === globalAyah);
  }

  const arabic = $derived(settings.locale === 'ar');
  const bookmarked = $derived(new Set(quranState.bookmarks.map((b) => b.ayah)));
</script>

<div class="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
  <div class="flex items-center justify-between gap-3">
    <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.quran')}</h1>
    {#if selected !== null}
      <button
        type="button"
        onclick={() => {
          selected = null;
          surah = null;
        }}
        class="rounded-lg border border-line-1 px-3 py-1.5 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
      >
        {t('quran.backToList')}
      </button>
    {/if}
  </div>

  {#if selected === null}
    <!-- Surah index -->
    {#if quranState.lastRead}
      <div class="mt-4">
        <Card title="quran.lastRead">
          <button
            type="button"
            onclick={() => void openSurah(quranState.lastRead?.surah ?? 1)}
            class="text-sm font-medium text-accent"
          >
            {t('quran.continueAt')}
            {quranState.lastRead.surah}:{quranState.lastRead.ayahInSurah}
          </button>
        </Card>
      </div>
    {/if}

    <section class="mt-6" aria-label={t('quran.surahList')}>
      {#if failed}
        <p class="text-sm text-ink-2">{t('dashboard.loadError')}</p>
      {:else if !index}
        <p class="text-sm text-ink-3">{t('dashboard.loading')}</p>
      {:else}
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {#each index as entry (entry.n)}
            <button
              type="button"
              onclick={() => void openSurah(entry.n)}
              class="flex items-center justify-between gap-3 rounded-xl border border-line-1 bg-surface-1 px-4 py-3 text-start transition-colors duration-150 hover:bg-surface-2"
            >
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-xs font-semibold text-accent">
                {entry.n}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">{entry.en}</span>
                <span class="block text-xs text-ink-3">
                  {entry.ayahs} {t('quran.ayahs')}
                  - {entry.rev === 'Meccan' ? t('quran.meccan') : t('quran.medinan')}
                </span>
              </span>
              <span class="font-arabic text-lg text-ink-1" dir="rtl">{entry.name}</span>
            </button>
          {/each}
        </div>
      {/if}
    </section>
  {:else}
    <!-- Surah reader -->
    {#if failed}
      <p class="mt-6 text-sm text-ink-2">{t('dashboard.loadError')}</p>
    {:else if !surah}
      <p class="mt-6 text-sm text-ink-3">{t('dashboard.loading')}</p>
    {:else}
      <header class="mt-4 rounded-xl border border-line-1 bg-surface-1 px-5 py-5 text-center">
        <p class="font-arabic text-2xl text-ink-1" dir="rtl">{surah.name}</p>
        <p class="mt-1 text-sm text-ink-2">
          {surah.en}
          {#if surah.enT}
            - {surah.enT}
          {/if}
        </p>
        <p class="mt-1 text-xs text-ink-3">
          {surah.ayahs.length} {t('quran.ayahs')}
          - {surah.rev === 'Meccan' ? t('quran.meccan') : t('quran.medinan')}
        </p>
      </header>

      <div class="mt-4 flex items-center justify-end">
        <button
          type="button"
          onclick={() => (showTranslation = !showTranslation)}
          aria-pressed={showTranslation}
          class="rounded-lg border border-line-1 px-3 py-1.5 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2 {showTranslation ? 'bg-accent-soft text-accent' : ''}"
        >
          {t('quran.translation')}
        </button>
      </div>

      <div class="mt-4 space-y-6">
        {#each surah.ayahs as ayah, i (ayah.n)}
          <article class="rounded-xl border border-line-1 bg-surface-1 p-4">
            <div class="flex items-start justify-between gap-3">
              <span class="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-accent text-xs font-semibold text-accent">
                {i + 1}
              </span>
              <button
                type="button"
                onclick={() => bookmarkAyah(surah as QuranSurah, i)}
                aria-pressed={isBookmarkedAyah(ayah.n)}
                aria-label={isBookmarkedAyah(ayah.n) ? t('quran.bookmarked') : t('quran.bookmark')}
                class="shrink-0 rounded-lg p-1.5 transition-colors duration-150 {bookmarked.has(ayah.n) ? 'text-accent' : 'text-ink-3 hover:text-ink-2'}"
              >
                <Icon name="khatm" size={18} />
              </button>
            </div>
            <p class="mt-2 text-start leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.25rem, 2.2vw, 1.75rem)">
              {ayah.t}
            </p>
            {#if showTranslation && ayah.en}
              <p class="mt-3 text-sm leading-relaxed text-ink-2" dir={arabic ? 'rtl' : 'ltr'}>
                {ayah.en}
              </p>
            {/if}
            <p class="mt-3 border-t border-line-1 pt-2 text-xs text-ink-3">
              {t('quran.page')} {ayah.page}
              - {t('quran.juz')} {ayah.juz}
            </p>
          </article>
        {/each}
      </div>
    {/if}
  {/if}
</div>
