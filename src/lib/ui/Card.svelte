<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t, type TranslationKey } from '../i18n/index.svelte';

  let {
    title,
    onRefresh,
    children
  }: { title: TranslationKey; onRefresh?: () => void; children?: Snippet } = $props();
</script>

<section class="rounded-xl border border-line-1 bg-surface-1 p-4 sm:p-5">
  <header class="mb-3 flex items-center justify-between gap-2">
    <h3 class="text-sm font-semibold text-ink-2">{t(title)}</h3>
    {#if onRefresh}
      <button
        type="button"
        onclick={onRefresh}
        class="rounded-lg px-2 py-1 text-xs font-medium text-accent transition-colors duration-150 hover:bg-accent-soft"
        aria-label={t('dashboard.refresh')}
      >
        {t('dashboard.refresh')}
      </button>
    {/if}
  </header>
  {@render children?.()}
</section>
