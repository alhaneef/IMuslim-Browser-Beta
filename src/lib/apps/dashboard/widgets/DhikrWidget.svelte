<script lang="ts">
  import Card from '../../../ui/Card.svelte';
  import { loadAdhkar } from '../../../data/loader';
  import { pickWithoutRepeat, pushRecent } from '../../../core/random';
  import { t } from '../../../i18n/index.svelte';

  interface DhikrItem {
    chapter: string;
    text: string;
    repeat?: number;
  }

  let dhikr = $state<DhikrItem | null>(null);
  let failed = $state(false);
  let recent: string[] = [];

  async function draw(): Promise<void> {
    try {
      const data = await loadAdhkar();
      failed = false;
      const items: DhikrItem[] = data.chapters.flatMap((ch) =>
        ch.items.map((item) => ({ chapter: ch.category, text: item.text, repeat: item.repeat }))
      );
      const chosenText = pickWithoutRepeat(
        items.map((item) => item.text),
        recent
      );
      recent = pushRecent(recent, chosenText, 30);
      const chosen = items.find((item) => item.text === chosenText);
      if (!chosen) throw new Error('adhkar: selection vanished');
      dhikr = chosen;
    } catch {
      failed = true;
    }
  }
  $effect(() => {
    void draw();
  });
</script>

<Card title="dashboard.dhikrOfMoment" onRefresh={() => void draw()}>
  {#if failed}
    <p class="text-sm text-ink-2">{t('dashboard.loadError')}</p>
  {:else if !dhikr}
    <p class="text-sm text-ink-3">{t('dashboard.loading')}</p>
  {:else}
    <p class="font-arabic leading-loose text-ink-1" dir="rtl" style="font-size: clamp(1.125rem, 2vw, 1.5rem)">
      {dhikr.text}
    </p>
    {#if dhikr.repeat && dhikr.repeat > 1}
      <p class="mt-2 text-xs text-ink-3" dir="rtl">x{dhikr.repeat}</p>
    {/if}
    <p class="mt-3 text-xs text-ink-3" dir="rtl">{dhikr.chapter}</p>
  {/if}
</Card>
