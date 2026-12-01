import { describe, expect, it } from 'vitest';
import { deleteNote, makeNote, MAX_VERSIONS, normalizeNotes, updateNoteBody, type NotesState } from './notes-store-schema';

describe('notes normalization', () => {
  it('falls back to empty state for garbage input', () => {
    expect(normalizeNotes(null)).toEqual({ notes: [], history: {} });
    expect(normalizeNotes('junk')).toEqual({ notes: [], history: {} });
  });

  it('drops notes without id or content, bounds fields', () => {
    const state = normalizeNotes({
      notes: [
        { id: 'a', title: 'Keep', body: 'body' },
        { id: '', title: 'No id' },
        { id: 'b', title: '', body: '' },
        // an over-long id cannot be trusted as identity: the entry is dropped
        { id: 'c'.repeat(100), title: 'x'.repeat(500), body: 'y'.repeat(200000), notebook: 'n'.repeat(200), tags: Array.from({ length: 30 }, (_, i) => `t${i}`) }
      ]
    });
    expect(state.notes).toHaveLength(1);
    const bounded = state.notes[0]!;
    expect(bounded.id).toBe('a');
  });

  it('bounds fields on a valid oversized note', () => {
    const state = normalizeNotes({
      notes: [{ id: 'b'.repeat(40), title: 'x'.repeat(500), body: 'y'.repeat(200000), notebook: 'n'.repeat(200), tags: Array.from({ length: 30 }, (_, i) => `t${i}`) }]
    });
    expect(state.notes).toHaveLength(1);
    const bounded = state.notes[0]!;
    expect(bounded.title).toHaveLength(200);
    expect(bounded.body).toHaveLength(100000);
    expect(bounded.notebook).toHaveLength(60);
    expect(bounded.tags).toHaveLength(12);
  });

  it('keeps history only for valid notes and caps versions', () => {
    const many = Array.from({ length: MAX_VERSIONS + 10 }, (_, i) => ({ body: `v${i}`, savedAt: i }));
    const state = normalizeNotes({ notes: [{ id: 'a', title: 'T', body: 'B' }], history: { a: many, ghost: [{ body: 'x', savedAt: 1 }] } });
    expect(state.history['a']).toHaveLength(MAX_VERSIONS);
    expect(state.history['ghost']).toBeUndefined();
  });
});

describe('note updates and history', () => {
  const base = ((): NotesState => {
    const note = makeNote('First');
    return normalizeNotes({ notes: [note], history: {} });
  })();

  it('archives the previous body on change, capped at 20 versions', () => {
    let state = base;
    const id = state.notes[0]!.id;
    for (let i = 0; i < MAX_VERSIONS + 5; i++) {
      state = updateNoteBody(state, id, 'Title', `body ${i}`, '', []);
    }
    expect(state.history[id]).toHaveLength(MAX_VERSIONS);
    // restore check: oldest kept version is body 4 (first five dropped)
    expect(state.history[id]?.[0]?.body).toBe('body 4');
    expect(state.notes[0]?.body).toBe(`body ${MAX_VERSIONS + 4}`);
  });

  it('does not archive when the body is unchanged', () => {
    let state = base;
    const id = state.notes[0]!.id;
    state = updateNoteBody(state, id, 'Title', 'same', '', []);
    state = updateNoteBody(state, id, 'Title', 'same', '', []);
    expect(state.history[id] ?? []).toHaveLength(1); // only the initial '' body archived once
  });

  it('deleteNote removes the note and its history', () => {
    let state = base;
    const id = state.notes[0]!.id;
    state = updateNoteBody(state, id, 'T', 'v2', '', []);
    state = deleteNote(state, id);
    expect(state.notes).toHaveLength(0);
    expect(state.history[id]).toBeUndefined();
  });
});
