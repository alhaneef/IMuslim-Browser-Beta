<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  import { loadHadithCollection, type HadithCollection, type HadithEntry } from '../../data/loader';
  import { matchesQuery } from '../../core/normalize';
  import { normalizeArabic } from '../../core/normalize';
  import { t } from '../../i18n/index.svelte';
  import { settings } from '../../stores/settings.svelte';

  const COLLECTIONS = [
    { id: 'bukhari', label: 'nav.hadith', name: 'Sahih al-Bukhari' },
    { id: 'muslim', label: 'nav.hadith', name: 'Sahih Muslim' },
    { id: 'nawawi', label: 'nav.hadith', name: 'Al-Arba’in an-Nawawiyyah' }
  ] as const;

  type CollectionId = (typeof COLLECTIONS)[number]['id'];

  let active = $state<CollectionId>('nawawi');
  let collection = $state<HadithCollection | null>(null);
  let loading = $state(false);
  let failed = $state(false);
  let query = $state('');
  let visibleCount = $state(50);

  // precomputed, diacritic-insensitive search hay per entry (built once per load)
  let searchIndex: Array<{ entry: HadithEntry; hay: string }> = [];

  async function select(id: CollectionId): Promise<void> {
    active = id;
    collection = null;
    searchIndex = [];
    visibleCount = 50;
    loading = true;
    try {
      const data = await loadHadithCollection(id);
      searchIndex = data.hadiths.map((entry) => ({
        entry,
        hay: normalizeArabic(`${entry.ar} ${entry.en ?? ''}`)
      }));
      failed = false;
      loading = false;
      collection = data;
    } catch {
      loading = false;
      failed = true;
    }
  }

  $effect(() => {
    void select(active);
  });

  const filtered = $derived.by(() => {
    if (!collection) return [];
    if (query.trim() === '') return collection.hadiths;
    const terms = query
      .toLowerCase()
      .split(' ')
      .filter((term) => term.length > 0);
    if (terms.length === 0) return collection.hadiths;
    const normalizedTerms = terms.map((term) => normalizeArabic(term));
    return searchIndex
      .filter((item) => normalizedTerms.every((term) => item.hay.includes(term)))
      .map((item) => item.entry);
  });

  const visible = $derived(filtered.slice(0, visibleCount));
  const arabic = $derived(settings.locale === 'ar');

  function bookName(bookNumber: number): string {
    if (!collection) return '';
    return collection.sections[String(bookNumber)] ?? '';
  }
</script>

<div class="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.hadith')}</h1>

  <!-- Collection selector -->
  <div role="tablist" aria-label={t('hadith.collection')} class="mt-4 flex flex-wrap gap-2">
    {#each COLLECTIONS as col (col.id)}
      <button
        type="button"
        role="tab"
        aria-selected={active === col.id}
        onclick={() => void select(col.id)}
        class="rounded-lg border px-3 py-2 text-sm transition-colors duration-150
          {active === col.id
            ? 'border-accent bg-accent-soft text-accent'
            : 'border-line-1 bg-surface-1 text-ink-2 hover:bg-surface-2'}"
      >
        {col.name}
      </button>
    {/each}
  </div>

  <!-- Search -->
  <div class="mt-4">
    <label class="sr-only" for="hadith-search">{t('hadith.search')}</label>
    <div class="relative">
      <span class="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-ink-3">
        <Icon name="search" size={18} />
      </span>
      <input
        id="hadith-search"
        type="search"
        bind:value={query}
        oninput={() => (visibleCount = 50)}
        placeholder={t('hadith.search')}
        class="h-10 w-full rounded-lg border border-line-1 bg-surface-0 ps-10 pe-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
      />
    </div>
  </div>

  {#if loading}
    <p class="mt-6 text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else if failed}
    <p class="mt-6 text-sm text-ink-2">{t('dashboard.loadError')}</p>
  {:else if collection}
    <p class="mt-3 text-xs text-ink-3">
      {visible.length} / {filtered.length}
      {#if query.trim() !== ''}
        - {t('hadith.search')}
      {/if}
    </p>

    <div class="mt-4 space-y-5">
      <!-- Keyed by index: the dataset preserves its own numbering verbatim,
           which contains duplicate/undefined numbers (docs/DATA_SOURCES.md). -->
      {#each visible as hadith, idx (`${hadith.n}-${hadith.an}-${hadith.ref?.book}-${hadith.ref?.hadith}-${idx}`)}
        <article class="rounded-xl border border-line-1 bg-surface-1 p-4 sm:p-5">
          <p class="font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.125rem, 2vw, 1.5rem)">
            {hadith.ar}
          </p>
          {#if hadith.en}
            <p class="mt-3 text-sm leading-relaxed text-ink-2" dir={arabic ? 'rtl' : 'ltr'}>
              {hadith.en}
            </p>
          {/if}
          <p class="mt-3 border-t border-line-1 pt-2 text-xs text-ink-3" dir={arabic ? 'rtl' : 'ltr'}>
            {collection.name}
            {#if hadith.ref}
              - {bookName(hadith.ref.book)} - {hadith.ref.hadith}
            {/if}
            {#if hadith.grades.length > 0}
              - {t('hadith.grades')}:
              {hadith.grades.map((g) => `${g.name} (${g.grade})`).join(', ')}
            {/if}
          </p>
        </article>
      {/each}
    </div>

    {#if visible.length < filtered.length}
      <div class="mt-5 text-center">
        <button
          type="button"
          onclick={() => (visibleCount += 50)}
          class="rounded-lg border border-line-1 px-4 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
        >
          {t('hadith.loadMore')}
        </button>
      </div>
    {/if}
  {/if}
</div>
