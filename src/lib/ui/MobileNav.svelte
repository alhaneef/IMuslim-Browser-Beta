<script lang="ts">
  /**
   * Mobile navigation: a fixed bottom bar with the five primary destinations
   * plus a "More" sheet for the remaining applications. Hidden from `md` up,
   * where the desktop rail takes over.
   */
  import Icon from './Icon.svelte';
  import { currentRoute, navigate, onRouteChange, type RouteId } from '../core/router';
  import { t } from '../i18n/index.svelte';
  import { PRIMARY_NAV, SECONDARY_NAV } from '../core/nav';

  let route = $state<RouteId>(currentRoute());
  let moreOpen = $state(false);

  $effect(() => {
    const unsubscribe = onRouteChange(() => {
      route = currentRoute();
      moreOpen = false;
    });
    return unsubscribe;
  });
</script>

<nav
  aria-label="Mobile"
  class="fixed inset-x-0 bottom-0 z-40 border-t border-line-1 bg-surface-1 md:hidden"
  style="padding-bottom: env(safe-area-inset-bottom)"
>
  <div class="flex items-stretch justify-around">
    {#each PRIMARY_NAV as item (item.id)}
      <button
        type="button"
        onclick={() => navigate(item.id)}
        aria-current={route === item.id ? 'page' : undefined}
        aria-label={t(item.label)}
        class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] leading-tight transition-colors duration-150
          {route === item.id ? 'text-accent' : 'text-ink-2'}"
      >
        <Icon name={item.icon} size={20} />
        <span class="max-w-full truncate px-0.5">{t(item.label)}</span>
      </button>
    {/each}
    <button
      type="button"
      onclick={() => (moreOpen = true)}
      aria-haspopup="dialog"
      aria-expanded={moreOpen}
      aria-label={t('nav.more')}
      class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] leading-tight text-ink-2 transition-colors duration-150"
    >
      <span class="text-base leading-none tracking-widest" aria-hidden="true">···</span>
      <span class="max-w-full truncate px-0.5">{t('nav.more')}</span>
    </button>
  </div>
</nav>

{#if moreOpen}
  <div
    class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6"
    role="dialog"
    aria-modal="true"
    aria-label={t('nav.more')}
  >
    <div class="w-full rounded-t-2xl border border-line-1 bg-surface-1 p-4 sm:max-w-sm sm:rounded-2xl">
      <div class="flex items-center justify-between">
        <p class="text-sm font-semibold">{t('nav.more')}</p>
        <button
          type="button"
          onclick={() => (moreOpen = false)}
          class="rounded-lg border border-line-1 px-2 py-1 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
          aria-label={t('nav.more')}
        >
          ✕
        </button>
      </div>
      <div class="mt-3 grid grid-cols-2 gap-2">
        {#each SECONDARY_NAV as item (item.id)}
          <button
            type="button"
            onclick={() => navigate(item.id)}
            aria-current={route === item.id ? 'page' : undefined}
            class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-150
              {route === item.id
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line-1 bg-surface-0 text-ink-2 hover:bg-surface-2'}"
          >
            <Icon name={item.icon} size={18} />
            <span class="truncate">{t(item.label)}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>
{/if}
