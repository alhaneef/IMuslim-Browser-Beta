<script lang="ts">
  import Icon from '../ui/Icon.svelte';
  import { loadSurah, loadHadithCollection } from '../data/loader';
  import { externalUrl, parseBang } from './bangs';
  import { parseIntent } from './intent';
  import { searchWikipedia, type AdapterHealth, type WebResult } from './adapters';
  import { t } from '../i18n/index.svelte';
  import { settings } from '../stores/settings.svelte';
  import { formatHijri, toHijri } from '../islamic/hijri';

  interface InstantAnswer {
    title: string;
    lines: Array<{ label: string; text: string }>;
  }

  let query = $state('');
  let submitted = $state('');
  let instant = $state<InstantAnswer | null>(null);
  let webResults = $state<WebResult[]>([]);
  let health = $state<AdapterHealth | null>(null);
  let searching = $state(false);
  let externalLink = $state<string | null>(null);
  let searchSeq = 0;

  async function resolveInstant(intent: ReturnType<typeof parseIntent>): Promise<InstantAnswer | null> {
    try {
      if (intent?.kind === 'ayah') {
        const surah = await loadSurah(intent.ref.surah);
        const ayah = surah.ayahs[intent.ref.ayah - 1];
        if (!ayah) return null;
        return {
          title: t('search.ayahTitle'),
          lines: [
            { label: `${surah.en} ${intent.ref.surah}:${intent.ref.ayah}`, text: ayah.t },
            { label: '', text: ayah.en ?? '' }
          ]
        };
      }
      if (intent?.kind === 'hadith') {
        const collection = await loadHadithCollection(intent.collection);
        const entry = collection.hadiths.find((h) => h.n === intent.number || h.an === intent.number);
        if (!entry) return null;
        return {
          title: t('search.hadithTitle'),
          lines: [
            { label: `${collection.name} - ${entry.ref?.book ?? ''}:${entry.ref?.hadith ?? entry.n}`, text: entry.ar },
            { label: '', text: entry.en ?? '' }
          ]
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  function localSummary(): InstantAnswer | null {
    if (!submitted) return null;
    const intent = parseIntent(submitted);
    if (intent?.kind === 'hijri') {
      return { title: t('search.hijriTitle'), lines: [{ label: '', text: formatHijri(toHijri(new Date(), settings.locale), settings.locale) }] };
    }
    return null;
  }

  async function run(): Promise<void> {
    const seq = ++searchSeq;
    const q = query.trim();
    if (!q) return;
    submitted = q;
    instant = null;
    webResults = [];
    externalLink = null;
    health = null;

    const bang = parseBang(q);
    const effective = bang?.rest ?? q;
    if (bang) {
      const url = externalUrl(bang.bang, bang.rest);
      if (url && (bang.bang === 'g' || (bang.bang !== 'w' && bang.bang !== 'a'))) {
        externalLink = url;
        return;
      }
    }

    searching = true;
    try {
      const intent = parseIntent(effective);
      if (intent?.kind === 'ayah' || intent?.kind === 'hadith') {
        instant = await resolveInstant(intent);
      }
      const hijri = localSummary();
      if (hijri && !instant) instant = hijri;

      // salah intent is answered on-device from the salah store's own computation
      if (intent?.kind === 'salah') {
        instant = { title: t('search.salahTitle'), lines: [{ label: '', text: t('search.salahHint') }] };
      }

      const lang = bang?.bang === 'a' || settings.locale === 'ar' ? 'ar' : 'en';
      const results = await searchWikipedia(effective, lang);
      if (seq !== searchSeq) return; // a newer search superseded this one
      webResults = results;
      health = 'ok';
    } catch {
      if (seq !== searchSeq) return;
      webResults = [];
      health = typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'unavailable';
    } finally {
      if (seq === searchSeq) searching = false;
    }
  }
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.search')}</h1>

  <!-- Search box -->
  <form
    class="mt-6 flex gap-2"
    onsubmit={(e) => {
      e.preventDefault();
      void run();
    }}
  >
    <div class="relative flex-1">
      <span class="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-ink-3">
        <Icon name="search" size={18} />
      </span>
      <input
        type="search"
        bind:value={query}
        placeholder={t('search.placeholder')}
        aria-label={t('nav.search')}
        class="h-11 w-full rounded-lg border border-line-1 bg-surface-0 ps-10 pe-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
      />
    </div>
    <button
      type="submit"
      class="h-11 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
    >
      {t('search.go')}
    </button>
  </form>
  <p class="mt-2 text-xs text-ink-3">{t('search.privacyNote')}</p>

  <!-- External bang -->
  {#if externalLink}
    <div class="mt-6 rounded-xl border border-line-1 bg-surface-1 p-4">
      <p class="text-sm text-ink-2">{t('search.external')}</p>
      <a href={externalLink} target="_blank" rel="noopener noreferrer" class="mt-1 block break-all text-sm font-medium text-accent">
        {externalLink}
      </a>
    </div>
  {/if}

  <!-- Instant answer from verified datasets -->
  {#if instant}
    <section class="mt-6 rounded-xl border border-accent bg-accent-soft p-4" aria-label={t('search.instant')}>
      <p class="text-xs font-semibold text-accent">{t('search.instant')} - {instant.title}</p>
      {#each instant.lines as line (line.label + line.text)}
        {#if line.label}
          <p class="mt-2 text-xs font-medium text-ink-2">{line.label}</p>
        {/if}
        {#if line.text}
          <p class="mt-1 leading-relaxed text-ink-1" dir={/[\u0600-\u06FF]/.test(line.text) ? 'rtl' : 'ltr'}>{line.text}</p>
        {/if}
      {/each}
      <p class="mt-3 text-xs text-ink-3">{t('search.fromDatasets')}</p>
    </section>
  {/if}

  <!-- Web results -->
  <section class="mt-6" aria-label={t('search.webResults')}>
    <h2 class="text-base font-semibold">{t('search.webResults')}</h2>
    {#if searching}
      <p class="mt-3 text-sm text-ink-3">{t('dashboard.loading')}</p>
    {:else if health === 'offline' || health === 'unavailable' || health === 'malformed'}
      <p class="mt-3 text-sm text-ink-2">{t('search.adapterDown')}</p>
    {:else if webResults.length === 0 && submitted}
      <p class="mt-3 text-sm text-ink-3">{t('search.noResults')}</p>
    {:else}
      <div class="mt-3 space-y-4">
        {#each webResults as result (result.url)}
          <article>
            <a href={result.url} target="_blank" rel="noopener noreferrer" class="text-sm font-medium text-accent">{result.title}</a>
            <p class="text-xs text-ink-3">{result.source}</p>
            <p class="mt-1 text-sm leading-relaxed text-ink-2">{result.snippet}</p>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</div>
