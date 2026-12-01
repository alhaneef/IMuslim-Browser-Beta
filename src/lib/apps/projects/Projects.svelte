<script lang="ts">
  import Card from '../../ui/Card.svelte';
  import { t } from '../../i18n/index.svelte';
  import {
    pmState,
    addProject,
    addTask,
    removeProject,
    removeTask,
    setProjectNotes,
    setProjectStatus,
    toggleTask
  } from './pm-store.svelte';
  import { projectProgress, PROJECT_COLORS, PROJECT_STATUSES, TASK_PRIORITIES, type Project, type ProjectStatus, type TaskPriority } from './pm-store-schema';

  let selectedId = $state<string | null>(null);
  let newProjectName = $state('');
  let newProjectColor = $state<string>(PROJECT_COLORS[0] as string);
  let newTaskTitle = $state('');
  let newTaskPriority = $state<TaskPriority>('normal');
  let newTaskDue = $state('');

  const selected = $derived(pmState.projects.find((p) => p.id === selectedId) ?? null);

  function create(): void {
    const project = addProject(newProjectName, newProjectColor);
    if (project) {
      newProjectName = '';
      selectedId = project.id;
    }
  }

  function addTaskTo(project: Project): void {
    addTask(project.id, newTaskTitle, newTaskPriority, newTaskDue || undefined);
    newTaskTitle = '';
    newTaskDue = '';
  }
</script>

<div class="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
  <h1 class="text-2xl font-semibold sm:text-3xl">{t('nav.projects')}</h1>

  <!-- Create -->
  <div class="mt-6 flex flex-wrap items-end gap-2">
    <label class="text-sm text-ink-2" for="pm-name">
      <span class="mb-1 block">{t('pm.projectName')}</span>
      <input
        id="pm-name"
        type="text"
        maxlength="120"
        bind:value={newProjectName}
        placeholder={t('pm.projectName')}
        class="h-10 w-56 rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
      />
    </label>
    <div class="text-sm text-ink-2">
      <span class="mb-1 block">{t('pm.color')}</span>
      <div class="flex gap-1.5">
        {#each PROJECT_COLORS as color (color)}
          <button
            type="button"
            aria-label={color}
            aria-pressed={newProjectColor === color}
            onclick={() => (newProjectColor = color)}
            class="h-8 w-8 rounded-lg border-2 {newProjectColor === color ? 'border-ink-1' : 'border-transparent'}"
            style="background-color: {color}"
          ></button>
        {/each}
      </div>
    </div>
    <button
      type="button"
      onclick={create}
      class="h-10 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
    >
      {t('pm.create')}
    </button>
  </div>

  <!-- List -->
  {#if !selected}
    {#if pmState.projects.length === 0}
      <p class="mt-8 text-sm text-ink-3">{t('pm.empty')}</p>
    {:else}
      <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {#each pmState.projects as project (project.id)}
          <button
            type="button"
            onclick={() => (selectedId = project.id)}
            class="rounded-xl border border-line-1 bg-surface-1 p-4 text-start transition-colors duration-150 hover:bg-surface-2"
          >
            <span class="flex items-center gap-2">
              <span class="h-3 w-3 rounded-full" style="background-color: {project.color}"></span>
              <span class="min-w-0 truncate font-medium text-ink-1">{project.name}</span>
            </span>
            <span class="mt-2 block text-xs text-ink-3">
              {project.status} - {project.tasks.filter((task) => task.done).length}/{project.tasks.length} {t('pm.tasks')}
            </span>
            {#if projectProgress(project) !== null}
              <span class="mt-2 block h-1.5 w-full rounded-full bg-surface-2">
                <span class="block h-1.5 rounded-full bg-accent" style="width: {projectProgress(project)}%"></span>
              </span>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
  {:else if selected}
    <!-- Detail -->
    <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <span class="h-3.5 w-3.5 rounded-full" style="background-color: {selected.color}"></span>
        <h2 class="text-xl font-semibold text-ink-1">{selected.name}</h2>
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs text-ink-3" for="pm-status">{t('pm.status')}</label>
        <select
          id="pm-status"
          value={selected.status}
          onchange={(e) => setProjectStatus(selected.id, e.currentTarget.value as ProjectStatus)}
          class="h-9 rounded-lg border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
        >
          {#each PROJECT_STATUSES as status (status)}
            <option value={status}>{status}</option>
          {/each}
        </select>
        <button
          type="button"
          onclick={() => {
            removeProject(selected.id);
            selectedId = null;
          }}
          class="rounded-lg border border-danger px-3 py-2 text-xs text-danger transition-colors duration-150 hover:bg-accent-soft"
        >
          {t('pm.deleteProject')}
        </button>
        <button
          type="button"
          onclick={() => (selectedId = null)}
          class="rounded-lg border border-line-1 px-3 py-2 text-xs text-ink-2 transition-colors duration-150 hover:bg-surface-2"
        >
          {t('pm.back')}
        </button>
      </div>
    </div>

    <!-- Add task -->
    <div class="mt-4 flex flex-wrap items-end gap-2">
      <input
        type="text"
        maxlength="200"
        bind:value={newTaskTitle}
        placeholder={t('pm.taskTitle')}
        class="h-10 w-64 rounded-lg border border-line-1 bg-surface-0 px-3 text-sm text-ink-1 placeholder:text-ink-3 focus:border-accent"
        aria-label={t('pm.taskTitle')}
      />
      <select
        bind:value={newTaskPriority}
        aria-label={t('pm.priority')}
        class="h-10 rounded-lg border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
      >
        {#each TASK_PRIORITIES as priority (priority)}
          <option value={priority}>{priority}</option>
        {/each}
      </select>
      <input
        type="date"
        bind:value={newTaskDue}
        aria-label={t('pm.dueDate')}
        class="h-10 rounded-lg border border-line-1 bg-surface-0 px-2 text-sm text-ink-1 focus:border-accent"
      />
      <button
        type="button"
        onclick={() => addTaskTo(selected)}
        class="h-10 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-strong"
      >
        {t('pm.addTask')}
      </button>
    </div>

    <!-- Tasks -->
    <div class="mt-5 space-y-3">
      {#each selected.tasks as task (task.id)}
        <div class="rounded-xl border border-line-1 bg-surface-1 p-3">
          <div class="flex items-center gap-3">
            <input
              type="checkbox"
              checked={task.done}
              onchange={() => toggleTask(selected.id, task.id)}
              aria-label={task.title}
              class="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span class="min-w-0 flex-1 truncate text-sm text-ink-1 {task.done ? 'line-through text-ink-3' : ''}">
              {task.title}
              <span class="ms-2 rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-2">{task.priority}</span>
              {#if task.dueDate}
                <span class="ms-1 text-xs text-ink-3">{task.dueDate}</span>
              {/if}
            </span>
            <button
              type="button"
              onclick={() => removeTask(selected.id, task.id)}
              aria-label={t('pm.removeTask')}
              class="rounded-lg p-1.5 text-ink-3 transition-colors duration-150 hover:text-danger"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        </div>
      {/each}
    </div>

    <!-- Notes -->
    <div class="mt-6">
      <Card title="pm.projectNotes">
        <textarea
          value={selected.notes}
          maxlength="5000"
          rows="4"
          aria-label={t('pm.projectNotes')}
          onchange={(e) => setProjectNotes(selected.id, e.currentTarget.value)}
          class="w-full rounded-lg border border-line-1 bg-surface-0 p-3 text-sm text-ink-1 focus:border-accent"
        ></textarea>
      </Card>
    </div>
  {/if}
</div>
