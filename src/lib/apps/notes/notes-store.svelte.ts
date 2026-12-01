/**
 * Notes state (Svelte 5 runes) persisted through the schema-versioned store.
 * Pure logic lives in notes-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import {
  deleteNote,
  makeNote,
  normalizeNotes,
  updateNoteBody,
  type Note,
  type NotesState
} from './notes-store-schema';

const NOTES_KEY = 'imuslim.notes';
const NOTES_SCHEMA_VERSION = 1;

function loadInitial(): NotesState {
  return normalizeNotes(loadStore<unknown>(NOTES_KEY, NOTES_SCHEMA_VERSION));
}

export const notesState = $state<NotesState>(loadInitial());

function persist(): void {
  saveStore(NOTES_KEY, NOTES_SCHEMA_VERSION, {
    notes: notesState.notes.map((n) => ({ ...n })),
    history: { ...notesState.history }
  });
}

export function addNote(title: string, notebook = '', tags: string[] = []): Note {
  const note = makeNote(title, notebook, tags);
  notesState.notes = [...notesState.notes, note];
  persist();
  return note;
}

export function saveNote(id: string, title: string, body: string, notebook: string, tags: string[]): void {
  const next = updateNoteBody(
    { notes: notesState.notes.map((n) => ({ ...n })), history: { ...notesState.history } },
    id,
    title,
    body,
    notebook,
    tags
  );
  notesState.notes = next.notes;
  notesState.history = next.history;
  persist();
}

export function removeNote(id: string): void {
  const next = deleteNote({ notes: notesState.notes, history: notesState.history }, id);
  notesState.notes = next.notes;
  notesState.history = next.history;
  persist();
}

export function restoreVersion(id: string, savedAt: number): boolean {
  const versions = notesState.history[id] ?? [];
  const version = versions.find((v) => v.savedAt === savedAt);
  const note = notesState.notes.find((n) => n.id === id);
  if (!version || !note) return false;
  note.body = version.body;
  note.updatedAt = Date.now();
  persist();
  return true;
}

export function searchNotes(query: string): Note[] {
  const q = query.trim().toLowerCase();
  if (!q) return notesState.notes;
  return notesState.notes.filter(
    (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.tags.some((t) => t.toLowerCase().includes(q))
  );
}
