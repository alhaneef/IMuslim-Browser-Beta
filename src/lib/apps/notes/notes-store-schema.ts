/**
 * Notes persistence schema (SPEC Section 12.3): markdown bodies, notebooks,
 * tags, bounded sizes, and a capped per-note version history. Pure logic.
 */

export interface NoteVersion {
  body: string;
  savedAt: number;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  notebook: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface NotesState {
  notes: Note[];
  /** capped version history per note id (last 20 bodies) */
  history: Record<string, NoteVersion[]>;
}

export const MAX_NOTES = 2000;
export const MAX_NOTE_BODY = 100_000;
export const MAX_NOTE_TITLE = 200;
export const MAX_NOTEBOOK = 60;
export const MAX_VERSIONS = 20;

export function normalizeNotes(input: unknown): NotesState {
  if (typeof input !== 'object' || input === null) return { notes: [], history: {} };
  const raw = input as Record<string, unknown>;
  const notes: Note[] = [];
  if (Array.isArray(raw['notes'])) {
    for (const candidate of (raw['notes'] as unknown[]).slice(0, MAX_NOTES)) {
      if (typeof candidate !== 'object' || candidate === null) continue;
      const c = candidate as Record<string, unknown>;
      const title = typeof c['title'] === 'string' ? c['title'].slice(0, MAX_NOTE_TITLE) : '';
      const body = typeof c['body'] === 'string' ? c['body'].slice(0, MAX_NOTE_BODY) : '';
      const id = typeof c['id'] === 'string' && c['id'].length > 0 && c['id'].length <= 64 ? c['id'] : '';
      if (!id || (!title && !body)) continue;
      notes.push({
        id,
        title,
        body,
        notebook: typeof c['notebook'] === 'string' ? c['notebook'].slice(0, MAX_NOTEBOOK) : '',
        tags: Array.isArray(c['tags'])
          ? (c['tags'] as unknown[])
              .filter((t): t is string => typeof t === 'string')
              .map((t) => t.trim().slice(0, 24))
              .filter((t) => t.length > 0)
              .slice(0, 12)
          : [],
        createdAt: typeof c['createdAt'] === 'number' && c['createdAt'] > 0 ? c['createdAt'] : Date.now(),
        updatedAt: typeof c['updatedAt'] === 'number' && c['updatedAt'] > 0 ? c['updatedAt'] : Date.now()
      });
    }
  }
  const history: Record<string, NoteVersion[]> = {};
  if (typeof raw['history'] === 'object' && raw['history'] !== null) {
    const validIds = new Set(notes.map((n) => n.id));
    for (const [id, versions] of Object.entries(raw['history'] as Record<string, unknown>)) {
      if (!validIds.has(id) || !Array.isArray(versions)) continue;
      history[id] = (versions as unknown[])
        .filter((v): v is NoteVersion => {
          if (typeof v !== 'object' || v === null) return false;
          const r = v as Record<string, unknown>;
          return typeof r['body'] === 'string' && typeof r['savedAt'] === 'number';
        })
        .map((v) => ({ body: (v as NoteVersion).body.slice(0, MAX_NOTE_BODY), savedAt: (v as NoteVersion).savedAt }))
        .slice(-MAX_VERSIONS);
    }
  }
  return { notes, history };
}

export function makeNote(title: string, notebook = '', tags: string[] = []): Note {
  const now = Date.now();
  return {
    id: `${now}-${Math.floor(Math.random() * 1e9)}`,
    title: title.trim().slice(0, MAX_NOTE_TITLE),
    body: '',
    notebook: notebook.trim().slice(0, MAX_NOTEBOOK),
    tags: tags.map((t) => t.trim().slice(0, 24)).filter(Boolean).slice(0, 12),
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Apply a body update, archiving the previous body into history (capped).
 * Pure: returns the next notes + history.
 */
export function updateNoteBody(
  state: NotesState,
  id: string,
  title: string,
  body: string,
  notebook: string,
  tags: string[],
  now: number = Date.now()
): NotesState {
  const note = state.notes.find((n) => n.id === id);
  if (!note) return state;
  const clippedBody = body.slice(0, MAX_NOTE_BODY);
  const previous = note.body;
  const versions = state.history[id] ?? [];
  const archived = previous !== clippedBody ? [...versions, { body: previous, savedAt: note.updatedAt }].slice(-MAX_VERSIONS) : versions;
  const nextNotes = state.notes.map((n) =>
    n.id === id
      ? {
          ...n,
          title: title.trim().slice(0, MAX_NOTE_TITLE),
          body: clippedBody,
          notebook: notebook.trim().slice(0, MAX_NOTEBOOK),
          tags: tags.map((t) => t.trim().slice(0, 24)).filter(Boolean).slice(0, 12),
          updatedAt: now
        }
      : n
  );
  return { notes: nextNotes, history: archived.length > 0 ? { ...state.history, [id]: archived } : state.history };
}

export function deleteNote(state: NotesState, id: string): NotesState {
  const history = { ...state.history };
  delete history[id];
  return { notes: state.notes.filter((n) => n.id !== id), history };
}
