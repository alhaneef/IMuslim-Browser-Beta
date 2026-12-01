<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  import { renderMarkdown } from '../../core/safe-markdown';
  import { t } from '../../i18n/index.svelte';
  import { addNote, notesState, removeNote, restoreVersion, saveNote, searchNotes } from './notes-store.svelte';
  import type { Note } from './notes-store-schema';

  let activeId = $state<string | null>(null);
  let title = $state('');
  let body = $state('');
  let notebook = $state('');
  let tags = $state('');
  let search = $state('');
  let preview = $state(false);
  let showHistory = $state(false);

  const filtered = $derived(searchNotes(search));
  const active = $derived(notesState.notes.find((n) => n.id === activeId) ?? null);
  const rendered = $derived(active && preview ? renderMarkdown(body) : '');
  const versions = $derived(active ? (notesState.history[active.id] ?? []) : []);

  function open(note: Note): void {
    activeId = note.id;
    title = note.title;
    body = note.body;
    notebook = note.notebook;
    tags = note.tags.join(', ');
    preview = false;
    showHistory = false;
  }

  function create(): void {
    const note = addNote(title || t('notes.untitled'), notebook, tags.split(',').map((s) => s.trim()).filter(Boolean));
    open(note);
  }

  function save(): void {
    if (!activeId) return;
    saveNote(activeId, title, body, notebook, tags.split(',').map((s) => s.trim()).filter(Boolean));
  }

  function del(): void {
    if (!activeId) return;
    removeNote(activeId);
    activeId = null;
    body = '';
    title = '';
  }

  function doRestore(savedAt: number): void {
    if (restoreVersion(activeId ?? '', savedAt)) {
      const note = notesState.notes.find((n) => n.id === activeId);
      if (note) body = note.body;
    }
  }
</script>

<div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.notes')}</h1>

  <div class="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[280px,1fr]">
    <!-- List pane -->
    <div>
      <div class="flex gap-2">
        <input
          type="search"
          bind:value={search}
          placeholder={t('notes.search')}
          class="h-10 w-full rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
          aria-label={t('notes.search')}
        />
        <button
          type="button"
          onclick={() => {
            title = '';
            body = '';
            activeId = null;
            create();
          }}
          class="h-10 shrink-0 rounded-lg bg-accent px-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
          aria-label={t('notes.new')}
        >
          +
        </button>
      </div>
      <div class="mt-3 max-h-[60vh] space-y-2 overflow-y-auto pe-1">
        {#each filtered as note (note.id)}
          <button
            type="button"
            onclick={() => open(note)}
            class="w-full rounded-lg border px-3 py-2.5 text-start transition-colors duration-150
              {activeId === note.id ? 'border-accent bg-accent-soft' : 'border-line-1 bg-surface-1 hover:bg-surface-2'}"
          >
            <span class="block truncate text-sm font-medium text-ink-1">{note.title || t('notes.untitled')}</span>
            <span class="mt-0.5 block truncate text-xs text-ink-3">
              {#if note.notebook}{note.notebook} - {/if}{note.body.slice(0, 60)}
            </span>
          </button>
        {/each}
      </div>
    </div>

    <!-- Editor pane -->
    <div>
      {#if active}
        <div class="rounded-xl border border-line-1 bg-surface-1 p-4">
          <input
            type="text"
            maxlength="200"
            bind:value={title}
            placeholder={t('notes.title')}
            class="h-10 w-full rounded-lg border border-line-1 bg-surface-0 px-3 text-base font-medium text-ink-1 placeholder:text-ink-3 focus:border-accent"
            aria-label={t('notes.title')}
          />
          <div class="mt-2 flex flex-wrap gap-2">
            <input
              type="text"
              maxlength="60"
              bind:value={notebook}
              placeholder={t('notes.notebook')}
              class="h-9 w-40 rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
              aria-label={t('notes.notebook')}
            />
            <input
              type="text"
              bind:value={tags}
              placeholder={t('notes.tags')}
              class="h-9 w-56 rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
              aria-label={t('notes.tags')}
            />
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onclick={save}
              class="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
            >
              {t('notes.save')}
            </button>
            <button
              type="button"
              onclick={() => (preview = !preview)}
              aria-pressed={preview}
              class="rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2 {preview ? 'bg-accent-soft text-accent' : ''}"
            >
              {t('notes.preview')}
            </button>
            <button
              type="button"
              onclick={() => (showHistory = !showHistory)}
              aria-pressed={showHistory}
              class="rounded-lg border border-line-1 px-3 py-2 text-sm text-ink-2 transition-colors duration-150 hover:bg-surface-2"
            >
              {t('notes.history')} ({versions.length})
            </button>
            <button
              type="button"
              onclick={del}
              class="rounded-lg border border-danger px-3 py-2 text-sm text-danger transition-colors duration-150 hover:bg-accent-soft"
            >
              {t('notes.delete')}
            </button>
          </div>

          {#if preview}
            <div class="prose-notes mt-3 min-h-[40vh] rounded-lg border border-line-1 bg-surface-0 p-4 text-ink-1">
              {@html rendered}
            </div>
          {:else}
            <textarea
              bind:value={body}
              rows="16"
              maxlength="100000"
              placeholder={t('notes.body')}
              class="mt-3 w-full rounded-lg border border-line-1 bg-surface-0 p-4 font-mono text-sm leading-relaxed text-ink-1 placeholder:text-ink-3 focus:border-accent"
              aria-label={t('notes.body')}
            ></textarea>
          {/if}

          {#if showHistory && versions.length > 0}
            <div class="mt-3 rounded-lg border border-line-1 bg-surface-0 p-3">
              <p class="text-xs font-semibold text-ink-2">{t('notes.history')}</p>
              <div class="mt-2 max-h-48 space-y-2 overflow-y-auto">
                {#each versions.slice().reverse() as version (version.savedAt)}
                  <div class="flex items-center justify-between gap-2 rounded-md bg-surface-1 px-3 py-2">
                    <span class="text-xs text-ink-3">{new Date(version.savedAt).toLocaleString()}</span>
                    <button
                      type="button"
                      onclick={() => doRestore(version.savedAt)}
                      class="rounded-md border border-line-1 px-2 py-1 text-xs text-accent transition-colors duration-150 hover:bg-accent-soft"
                    >
                      {t('notes.restore')}
                    </button>
                  </div>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {:else}
        <div class="grid min-h-[40vh] place-items-center rounded-xl border border-line-1 bg-surface-1 text-center">
          <div>
            <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-accent">
              <Icon name="notes" />
            </span>
            <p class="mt-3 text-sm text-ink-3">{t('notes.empty')}</p>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>
