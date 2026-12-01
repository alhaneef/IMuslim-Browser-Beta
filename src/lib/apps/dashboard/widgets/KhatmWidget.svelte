<script lang="ts">
  import Card from '../../../ui/Card.svelte';
  import { t } from '../../../i18n/index.svelte';
  import { confirmRead, currentAssignment, khatmState, progress } from '../../khatm/khatm-store.svelte';

  /**
   * New-tab Azm hook (SPEC Sections 10.2, 11.1): every dashboard visit is one
   * new-tab event; when the plan enables the newTab anchor under Azm, the
   * assigned page-range is surfaced here first and stays pinned for this tab.
   */
  let pinned = $state(false);

  $effect(() => {
    const assignment = currentAssignment('newTab');
    if (khatmState.plan.azm && assignment) pinned = true;
  });

  const assignment = $derived(currentAssignment('newTab'));
  const stats = $derived(progress());
</script>

<Card title="khatm.progress">
  <p class="text-2xl font-semibold text-accent">{stats.percent}%</p>
  <p class="mt-1 text-xs text-ink-3">{stats.pagesRead}/604 {t('khatm.pages')}</p>
  {#if pinned && assignment}
    <div class="mt-3 rounded-lg border border-accent bg-accent-soft p-3">
      <p class="text-xs font-semibold text-accent">{t('khatm.azmNewTab')}</p>
      <p class="mt-1 text-lg font-semibold text-ink-1">
        {assignment.fromPage === assignment.toPage ? `p. ${assignment.fromPage}` : `p. ${assignment.fromPage}-${assignment.toPage}`}
      </p>
      <button
        type="button"
        onclick={() => {
          confirmRead(assignment);
          pinned = false;
        }}
        class="mt-2 w-full rounded-md bg-accent px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
      >
        {t('khatm.markRead')}
      </button>
    </div>
  {:else if khatmState.plan.azm && khatmState.debt > 0}
    <p class="mt-3 text-xs text-danger">{t('khatm.debtNote')} {khatmState.debt}</p>
  {/if}
</Card>
