<script lang="ts">
  import type { Component } from 'svelte';
  import Dashboard from './lib/apps/dashboard/Dashboard.svelte';
  import Hadith from './lib/apps/hadith/Hadith.svelte';
  import Icon, { type IconName } from './lib/ui/Icon.svelte';
  import Notes from './lib/apps/notes/Notes.svelte';
  import Projects from './lib/apps/projects/Projects.svelte';
  import Quran from './lib/apps/quran/Quran.svelte';
  import Khatm from './lib/apps/khatm/Khatm.svelte';
  import Adhkar from './lib/apps/adhkar/Adhkar.svelte';
  import ReminderModal from './lib/apps/adhkar/ReminderModal.svelte';
  import { startReminders } from './lib/apps/adhkar/reminder.svelte';
  import Salah from './lib/apps/salah/Salah.svelte';
  import SalahMode from './lib/apps/salah/SalahMode.svelte';
  import Search from './lib/search/Search.svelte';
  import Settings from './lib/apps/settings/Settings.svelte';
  import Todos from './lib/apps/todos/Todos.svelte';
  import Toaster from './lib/ui/Toaster.svelte';
  import MobileNav from './lib/ui/MobileNav.svelte';
  import Onboarding from './lib/apps/onboarding/Onboarding.svelte';
  import { currentRoute, navigate, onRouteChange, type RouteId } from './lib/core/router';
  import { t, type TranslationKey } from './lib/i18n/index.svelte';
  import { settings } from './lib/stores/settings.svelte';

  let route = $state<RouteId>(currentRoute());

  $effect(() => {
    const unsubscribe = onRouteChange(() => {
      route = currentRoute();
    });
    return unsubscribe;
  });

  const PAGES: Partial<Record<RouteId, Component>> = {
    dashboard: Dashboard,
    quran: Quran,
    hadith: Hadith,
    adhkar: Adhkar,
    salah: Salah,
    khatm: Khatm,
    projects: Projects,
    todos: Todos,
    notes: Notes,
    search: Search,
    settings: Settings
  };

  const NAV: Array<{ id: RouteId; icon: IconName; label: TranslationKey }> = [
    { id: 'dashboard', icon: 'dashboard', label: 'nav.dashboard' },
    { id: 'quran', icon: 'quran', label: 'nav.quran' },
    { id: 'hadith', icon: 'hadith', label: 'nav.hadith' },
    { id: 'adhkar', icon: 'adhkar', label: 'nav.adhkar' },
    { id: 'salah', icon: 'salah', label: 'nav.salah' },
    { id: 'khatm', icon: 'khatm', label: 'nav.khatm' },
    { id: 'projects', icon: 'projects', label: 'nav.projects' },
    { id: 'todos', icon: 'khatm', label: 'nav.todos' },
    { id: 'notes', icon: 'notes', label: 'nav.notes' },
    { id: 'search', icon: 'search', label: 'nav.search' },
    { id: 'settings', icon: 'settings', label: 'nav.settings' }
  ];

  $effect(() => {
    return startReminders();
  });

  // Accessibility: move focus to the content area on every route change
  // (WCAG 2.2 focus visibility, SPEC Section 16.1).
  $effect(() => {
    route;
    if (typeof document !== 'undefined') {
      const main = document.getElementById('app-main');
      main?.focus({ preventScroll: true });
    }
  });

  const Page = $derived(PAGES[route] ?? Dashboard);
</script>

<a
  href="#app-main"
  class="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-white"
>
  {t('a11y.skip')}
</a>

<div class="flex min-h-screen bg-surface-0 text-ink-1">
  <nav
    aria-label="Primary"
    class="hidden w-14 shrink-0 flex-col items-center gap-1 border-e border-line-1 bg-surface-1 py-3 md:flex"
  >
    <div
      class="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-accent text-sm font-semibold text-white"
      aria-label={t('app.name')}
    >
      IM
    </div>
    {#each NAV as item (item.id)}
      <button
        type="button"
        onclick={() => navigate(item.id)}
        aria-current={route === item.id ? 'page' : undefined}
        aria-label={t(item.label)}
        title={t(item.label)}
        class="grid h-10 w-10 place-items-center rounded-lg transition-colors duration-150
          {route === item.id
            ? 'bg-accent-soft text-accent'
            : 'text-ink-2 hover:bg-surface-2 hover:text-ink-1'}"
      >
        <Icon name={item.icon} />
      </button>
    {/each}
  </nav>
  <main id="app-main" tabindex="-1" class="min-w-0 flex-1 pb-20 outline-none md:pb-0">
    <Page />
  </main>
</div>
<MobileNav />
<Toaster />
<ReminderModal />
<SalahMode />
{#if !settings.onboarded}
  <Onboarding />
{/if}
