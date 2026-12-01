<script lang="ts">
  import Card from '../../../ui/Card.svelte';
  import { loadHadithCollection, type HadithEntry } from '../../../data/loader';
  import { pickWithoutRepeat, pushRecent } from '../../../core/random';
  import { t } from '../../../i18n/index.svelte';
  import { settings } from '../../../stores/settings.svelte';

  /**
   * The dashboard draws from al-Arba'in an-Nawawiyyah: the collection is small
   * (42 entries), so the widget stays within the memory budget. The full
   * collections live in the Hadith application with lazy loading.
   */
  let hadith = $state<HadithEntry | null>(null);
  let collectionName = $state('');
  let failed = $state(false);
  let recent: HadithEntry[] = [];

  async function draw(): Promise<void> {
    try {
      const collection = await loadHadithCollection('nawawi');
      failed = false;
      collectionName = collection.name;
      const entry = pickWithoutRepeat(collection.hadiths, recent);
      recent = pushRecent(recent, entry, 30);
      hadith = entry;
    } catch {
      failed = true;
    }
  }

  const arabic = $derived(settings.locale === 'ar');

  $effect(() => {
    void draw();
  });
</script>

<Card title="dashboard.hadithOfMoment" onRefresh={() => void draw()}>
  {#if failed}
    <p class="text-sm text-ink-2">{t('dashboard.loadError')}</p>
  {:else if !hadith}
    <p class="text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else}
    <p class="font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.125rem, 2vw, 1.5rem)">
      {hadith.ar}
    </p>
    {#if hadith.en}
      <p class="mt-3 text-sm leading-relaxed text-ink-2">{hadith.en}</p>
    {/if}
    <p class="mt-3 border-t border-line-1 pt-2 text-xs text-ink-3" dir={arabic ? 'rtl' : 'ltr'}>
      {collectionName}
      {#if hadith.ref}
        - {hadith.ref.book}:{hadith.ref.hadith}
      {/if}
    </p>
  {/if}
</Card>
