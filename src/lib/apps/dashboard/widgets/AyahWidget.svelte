<script lang="ts">
  import Card from '../../../ui/Card.svelte';
  import { loadQuranIndex, loadSurah, type QuranSurah } from '../../../data/loader';
  import { pickWithoutRepeat, pushRecent } from '../../../core/random';
  import { t } from '../../../i18n/index.svelte';
  import { settings } from '../../../stores/settings.svelte';

  let surah = $state<QuranSurah | null>(null);
  let ayahIndex = $state(0);
  let failed = $state(false);
  let recent: number[] = [];

  async function draw(): Promise<void> {
    try {
      const index = await loadQuranIndex();
      failed = false;
      const chosen = pickWithoutRepeat(
        index.map((s) => s.n),
        recent
      );
      recent = pushRecent(recent, chosen, 30);
      const data = await loadSurah(chosen);
      ayahIndex = Math.floor(Math.random() * data.ayahs.length);
      surah = data;
    } catch {
      failed = true;
    }
  }

  const ayah = $derived(surah?.ayahs[ayahIndex]);
  const arabic = $derived(settings.locale === 'ar');

  $effect(() => {
    void draw();
  });
</script>

<Card title="dashboard.verseOfMoment" onRefresh={() => void draw()}>
  {#if failed}
    <p class="text-sm text-ink-2">{t('dashboard.loadError')}</p>
  {:else if !surah || !ayah}
    <p class="text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else}
    <p class="font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.25rem, 2.5vw, 1.75rem)">
      {ayah.t}
    </p>
    {#if ayah.en}
      <p class="mt-3 text-sm leading-relaxed text-ink-2">{ayah.en}</p>
    {/if}
    <p class="mt-3 text-xs text-ink-3" dir={arabic ? 'rtl' : 'ltr'}>
      {surah.en}
      {surah.n}:{ayah.n}
    </p>
  {/if}
</Card>
