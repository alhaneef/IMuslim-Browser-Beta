<script lang="ts">
  import Card from '../../ui/Card.svelte';
  import { t } from '../../i18n/index.svelte';
  import {
    confirmRead,
    currentAssignment,
    khatmState,
    progress,
    setAzm,
    setAnchorPages,
    setDebtFirst,
    setPagesPerDay,
    toggleAnchor
  } from './khatm-store.svelte';
  import { unreadRanges } from '../../islamic/khatm';
  import { todayDayKey } from '../adhkar/adhkar-store.svelte';

  const stats = $derived(progress());
  const anchors = $derived(khatmState.plan.anchors);
  const todayLedger = $derived(khatmState.ledgers[todayDayKey()] ?? null);
  const nextRanges = $derived(unreadRanges(khatmState.readPages, 3));

  const ANCHOR_LABELS: Record<string, Parameters<typeof t>[0]> = {
    morning: 'khatm.anchorMorning',
    evening: 'khatm.anchorEvening',
    newTab: 'khatm.anchorNewTab',
    newWindow: 'khatm.anchorNewWindow',
    appLaunch: 'khatm.anchorLaunch'
  };
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.khatm')}</h1>

  <!-- Progress -->
  <section class="mt-6 rounded-xl border border-line-1 bg-surface-1 px-5 py-6 text-center">
    <p class="text-sm text-ink-2">{t('khatm.progress')}</p>
    <p class="mt-2 text-4xl font-semibold text-accent">{stats.percent}%</p>
    <p class="mt-1 text-sm text-ink-2">
      {stats.pagesRead} / 604 {t('khatm.pages')} - {stats.pagesRemaining} {t('khatm.remaining')}
    </p>
    <p class="mt-3 text-sm text-ink-2">
      {t('khatm.streak')}: <span class="font-semibold text-ink-1">{khatmState.streak}</span>
      {#if khatmState.debt > 0}
        - {t('khatm.debt')}: <span class="font-semibold text-danger">{khatmState.debt}</span>
      {/if}
      {#if todayLedger}
        - {t('khatm.todayRead')}: {todayLedger.read}
      {/if}
    </p>
    {#if nextRanges.length > 0}
      <p class="mt-2 text-xs text-ink-3">
        {t('khatm.nextUp')}: {nextRanges.map((r) => (r.fromPage === r.toPage ? String(r.fromPage) : `${r.fromPage}-${r.toPage}`)).join(', ')}
      </p>
    {/if}
  </section>

  <!-- Today's assignments per anchor -->
  {#if anchors.length > 0}
    <section class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label={t('khatm.assignments')}>
      {#each anchors as anchor (anchor.kind)}
        {@const assignment = currentAssignment(anchor.kind)}
        <Card title={ANCHOR_LABELS[anchor.kind] ?? 'khatm.progress'}>
          {#if assignment}
            <p class="text-2xl font-semibold text-ink-1">
              {assignment.fromPage === assignment.toPage
                ? `p. ${assignment.fromPage}`
                : `p. ${assignment.fromPage}-${assignment.toPage}`}
            </p>
            <button
              type="button"
              onclick={() => confirmRead(assignment)}
              class="mt-3 w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
            >
              {t('khatm.markRead')}
            </button>
          {:else}
            <p class="text-sm text-ink-2">{t('khatm.complete')}</p>
          {/if}
        </Card>
      {/each}
    </section>
  {/if}

  <!-- Plan editor -->
  <section class="mt-8 rounded-xl border border-line-1 bg-surface-1 p-4" aria-label={t('khatm.plan')}>
    <h2 class="text-base font-semibold">{t('khatm.plan')}</h2>

    <label class="mt-3 flex items-center gap-3 text-sm text-ink-2" for="khatm-ppd">
      {t('khatm.pagesPerDay')}
      <input
        id="khatm-ppd"
        type="number"
        min="1"
        max="604"
        value={khatmState.plan.pagesPerDay}
        onchange={(e) => setPagesPerDay(Number(e.currentTarget.value))}
        class="h-9 w-24 rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
      />
    </label>

    <fieldset class="mt-4">
      <legend class="text-sm text-ink-2">{t('khatm.anchors')}</legend>
      <div class="mt-2 space-y-2">
        {#each ['morning', 'evening', 'newTab', 'newWindow', 'appLaunch'] as kind (kind)}
          {@const enabled = anchors.some((a) => a.kind === kind)}
          <div class="flex items-center gap-3">
            <label class="flex flex-1 items-center gap-2 text-sm text-ink-1" for="anchor-{kind}">
              <input
                id="anchor-{kind}"
                type="checkbox"
                checked={enabled}
                onchange={() => toggleAnchor(kind as Parameters<typeof toggleAnchor>[0], 1)}
                class="h-4 w-4 accent-[var(--color-accent)]"
              />
              {t(ANCHOR_LABELS[kind] ?? 'khatm.progress')}
            </label>
            {#if enabled}
              <input
                type="number"
                min="1"
                max="604"
                value={anchors.find((a) => a.kind === kind)?.pages ?? 1}
                onchange={(e) => setAnchorPages(kind as Parameters<typeof setAnchorPages>[0], Number(e.currentTarget.value))}
                aria-label={t(ANCHOR_LABELS[kind] ?? 'khatm.progress') + ' ' + t('khatm.pages')}
                class="h-9 w-20 rounded-md border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
              />
            {/if}
          </div>
        {/each}
      </div>
    </fieldset>

    <label class="mt-4 flex items-center gap-2 text-sm text-ink-1" for="khatm-azm">
      <input
        id="khatm-azm"
        type="checkbox"
        checked={khatmState.plan.azm}
        onchange={(e) => setAzm(e.currentTarget.checked)}
        class="h-4 w-4 accent-[var(--color-accent)]"
      />
      {t('khatm.azm')}
    </label>
    <p class="mt-1 ps-6 text-xs text-ink-3">{t('khatm.azmDesc')}</p>

    <label class="mt-3 flex items-center gap-2 text-sm text-ink-1" for="khatm-debt-first">
      <input
        id="khatm-debt-first"
        type="checkbox"
        checked={khatmState.plan.debtFirst}
        onchange={(e) => setDebtFirst(e.currentTarget.checked)}
        class="h-4 w-4 accent-[var(--color-accent)]"
      />
      {t('khatm.debtFirst')}
    </label>
    <p class="mt-1 ps-6 text-xs text-ink-3">{t('khatm.debtFirstDesc')}</p>
  </section>
</div>
