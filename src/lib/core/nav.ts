/**
 * Shared navigation model for the mobile bottom bar (desktop keeps its own
 * rail definition in App.svelte). PRIMARY items live in the fixed bottom bar;
 * SECONDARY items open from the "More" sheet.
 */
import type { RouteId } from './router';
import type { TranslationKey } from '../i18n/en';
import type { IconName } from '../ui/Icon.svelte';

export interface NavItem {
  id: RouteId;
  icon: IconName;
  label: TranslationKey;
}

/** The five primary destinations pinned to the mobile bottom bar. */
export const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', icon: 'dashboard', label: 'nav.dashboard' },
  { id: 'quran', icon: 'quran', label: 'nav.quran' },
  { id: 'salah', icon: 'salah', label: 'nav.salah' },
  { id: 'adhkar', icon: 'adhkar', label: 'nav.adhkar' },
  { id: 'search', icon: 'search', label: 'nav.search' }
];

/** Destinations reachable from the mobile "More" sheet. */
export const SECONDARY_NAV: NavItem[] = [
  { id: 'hadith', icon: 'hadith', label: 'nav.hadith' },
  { id: 'khatm', icon: 'khatm', label: 'nav.khatm' },
  { id: 'projects', icon: 'projects', label: 'nav.projects' },
  { id: 'todos', icon: 'khatm', label: 'nav.todos' },
  { id: 'notes', icon: 'notes', label: 'nav.notes' },
  { id: 'settings', icon: 'settings', label: 'nav.settings' }
];
