<script lang="ts">
  import { dismissToast, toasts } from './toasts.svelte';
</script>

<div class="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2 px-4" aria-live="polite">
  {#each toasts.items as toast (toast.id)}
    <div class="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border border-line-1 bg-surface-0 p-3 shadow-lg">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-accent">{toast.title}</p>
        <p class="mt-1 text-sm text-ink-1">{toast.text}</p>
      </div>
      <button
        type="button"
        onclick={() => dismissToast(toast.id)}
        aria-label="Dismiss"
        class="shrink-0 rounded-lg p-1 text-ink-3 transition-colors duration-150 hover:text-ink-1"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  {/each}
</div>
