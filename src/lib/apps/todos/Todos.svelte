<script lang="ts">
  import { t } from '../../i18n/index.svelte';
  import { addTodo, clearCompleted, completeTodo, removeTodo, todosState, todosForToday } from './todos-store.svelte';
  import type { TodoItem } from './todos-store-schema';

  let text = $state('');
  let recurrence = $state<TodoItem['recurrence']>('none');

  const todayISO = $derived(new Date().toISOString().slice(0, 10));
  const todayItems = $derived(todosForToday(todayISO));
  const laterItems = $derived(
    todosState.items.filter((t) => !t.done && t.dueDate && t.dueDate > todayISO)
  );

  function capture(): void {
    const todo = addTodo(text, recurrence, todayISO);
    if (todo) text = '';
  }

  const RECURRENCE_LABELS: Record<TodoItem['recurrence'], Parameters<typeof t>[0]> = {
    none: 'todos.once',
    daily: 'todos.daily',
    weekly: 'todos.weekly'
  };
</script>

<div class="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.todos')}</h1>

  <!-- Quick capture -->
  <div class="mt-6 flex flex-wrap items-center gap-2">
    <input
      type="text"
      maxlength="300"
      bind:value={text}
      onkeydown={(e) => {
        if (e.key === 'Enter') capture();
      }}
      placeholder={t('todos.capture')}
      class="h-10 w-64 flex-1 rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
      aria-label={t('todos.capture')}
    />
    <select
      bind:value={recurrence}
      aria-label={t('todos.recurrence')}
      class="h-10 rounded-lg border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
    >
      {#each Object.keys(RECURRENCE_LABELS) as r (r)}
        <option value={r}>{t(RECURRENCE_LABELS[r as TodoItem['recurrence']])}</option>
      {/each}
    </select>
    <button
      type="button"
      onclick={capture}
      class="h-10 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
    >
      {t('todos.add')}
    </button>
  </div>

  <!-- Today -->
  <section class="mt-8" aria-label={t('todos.today')}>
    <h2 class="text-base font-semibold">{t('todos.today')}</h2>
    {#if todayItems.length === 0}
      <p class="mt-3 text-sm text-ink-3">{t('todos.emptyToday')}</p>
    {:else}
      <div class="mt-3 space-y-2">
        {#each todayItems as item (item.id)}
          <div class="flex items-center gap-3 rounded-lg border border-line-1 bg-surface-1 px-3 py-2.5">
            <input
              type="checkbox"
              checked={item.done}
              onchange={() => completeTodo(item.id)}
              aria-label={item.text}
              class="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span class="min-w-0 flex-1 truncate text-sm text-ink-1">{item.text}</span>
            {#if item.recurrence !== 'none'}
              <span class="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">{t(RECURRENCE_LABELS[item.recurrence])}</span>
            {/if}
            {#if item.dueDate && item.dueDate < todayISO}
              <span class="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-danger">{t('todos.overdue')}</span>
            {/if}
            <button
              type="button"
              onclick={() => removeTodo(item.id)}
              aria-label={t('todos.remove')}
              class="rounded-lg p-1.5 text-ink-3 transition-colors duration-150 hover:text-danger"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        {/each}
      </div>
    {/if}
  </section>

  <!-- Later -->
  {#if laterItems.length > 0}
    <section class="mt-8" aria-label={t('todos.later')}>
      <h2 class="text-base font-semibold">{t('todos.later')}</h2>
      <div class="mt-3 space-y-2">
        {#each laterItems as item (item.id)}
          <div class="flex items-center gap-3 rounded-lg border border-line-1 bg-surface-1 px-3 py-2.5">
            <span class="min-w-0 flex-1 truncate text-sm text-ink-2">{item.text}</span>
            <span class="text-xs text-ink-3">{item.dueDate}</span>
            <button
              type="button"
              onclick={() => removeTodo(item.id)}
              aria-label={t('todos.remove')}
              class="rounded-lg p-1.5 text-ink-3 transition-colors duration-150 hover:text-danger"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  {#if todosState.items.some((item) => item.done)}
    <div class="mt-8">
      <button
        type="button"
        onclick={() => clearCompleted()}
        class="rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
      >
        {t('todos.clearCompleted')}
      </button>
    </div>
  {/if}
</div>
