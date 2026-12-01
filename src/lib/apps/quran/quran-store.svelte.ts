/**
 * Qur'an reading state (Svelte 5 runes) persisted through the schema-versioned
 * store layer. Pure validation lives in quran-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import {
  normalizeQuranState,
  withBookmarkToggled,
  type AyahStudyState,
  type QuranBookmark,
  type QuranReadingState
} from './quran-store-schema';

const QURAN_STATE_KEY = 'imuslim.quran';
const QURAN_STATE_SCHEMA_VERSION = 1;

function loadInitial(): QuranReadingState {
  return normalizeQuranState(loadStore<unknown>(QURAN_STATE_KEY, QURAN_STATE_SCHEMA_VERSION));
}

export const quranState = $state<QuranReadingState>(loadInitial());

function persist(): void {
  saveStore(QURAN_STATE_KEY, QURAN_STATE_SCHEMA_VERSION, {
    bookmarks: [...quranState.bookmarks],
    lastRead: quranState.lastRead ? { ...quranState.lastRead } : null,
    states: { ...quranState.states }
  });
}

export function toggleBookmark(bookmark: QuranBookmark): void {
  const next = withBookmarkToggled(
    { bookmarks: [...quranState.bookmarks], lastRead: quranState.lastRead, states: { ...quranState.states } },
    bookmark
  );
  quranState.bookmarks = next.bookmarks;
  persist();
}

export function setLastRead(surah: number, ayahInSurah: number): void {
  quranState.lastRead = { surah, ayahInSurah };
  persist();
}

export function setAyahStudyState(ayah: number, studyState: AyahStudyState): void {
  if (studyState === 'new') {
    delete quranState.states[String(ayah)];
  } else {
    quranState.states[String(ayah)] = studyState;
  }
  persist();
}

export type { AyahStudyState, QuranBookmark, QuranReadingState };
