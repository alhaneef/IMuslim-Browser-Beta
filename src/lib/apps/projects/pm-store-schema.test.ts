import { describe, expect, it } from 'vitest';
import {
  makeProject,
  makeTask,
  MAX_PROJECTS,
  normalizePmState,
  projectProgress
} from './pm-store-schema';

describe('pm state normalization', () => {
  it('falls back to an empty state for garbage input', () => {
    expect(normalizePmState(null)).toEqual({ projects: [] });
    expect(normalizePmState('junk')).toEqual({ projects: [] });
    expect(normalizePmState({ projects: 'nope' })).toEqual({ projects: [] });
  });

  it('drops nameless projects and unknown colors/statuses', () => {
    const state = normalizePmState({
      projects: [
        { name: 'Valid', color: '#FF00FF', status: 'weird', tasks: [{ title: 'T', priority: 'extreme' }] },
        { name: '' },
        { notes: 'no name' }
      ]
    });
    expect(state.projects).toHaveLength(1);
    const p = state.projects[0]!;
    expect(p.name).toBe('Valid');
    expect(p.color).toBe('#0E7A5F'); // first palette color
    expect(p.status).toBe('planned');
    expect(p.tasks[0]?.priority).toBe('normal');
  });

  it('caps projects and tasks at the documented limits', () => {
    const manyProjects = Array.from({ length: MAX_PROJECTS + 10 }, (_, i) => ({ name: `P${i}` }));
    expect(normalizePmState({ projects: manyProjects }).projects).toHaveLength(MAX_PROJECTS);
    const manyTasks = Array.from({ length: 600 }, (_, i) => ({ title: `T${i}` }));
    const state = normalizePmState({ projects: [{ name: 'P', tasks: manyTasks }] });
    expect(state.projects[0]?.tasks).toHaveLength(500);
  });

  it('rejects malformed dates and bounds labels', () => {
    const state = normalizePmState({
      projects: [
        {
          name: 'P',
          dueDate: 'tomorrow',
          tasks: [{ title: 'T', dueDate: '2026-13-45', labels: Array.from({ length: 30 }, (_, i) => `l${i}`) }]
        }
      ]
    });
    expect(state.projects[0]?.dueDate).toBeUndefined();
    expect(state.projects[0]?.tasks[0]?.dueDate).toBeUndefined();
    expect(state.projects[0]?.tasks[0]?.labels).toHaveLength(12);
  });

  it('truncates oversized text fields', () => {
    const state = normalizePmState({ projects: [{ name: 'x'.repeat(500), notes: 'y'.repeat(9999) }] });
    expect(state.projects[0]?.name).toHaveLength(120);
    expect(state.projects[0]?.notes).toHaveLength(5000);
  });
});

describe('factories and progress', () => {
  it('creates trimmed projects and tasks', () => {
    const p = makeProject('  Build the masjid app  ', '#155E9C');
    expect(p.name).toBe('Build the masjid app');
    expect(p.status).toBe('planned');
    const t = makeTask('  Write spec  ', 'high', '2026-12-15');
    expect(t.title).toBe('Write spec');
    expect(t.priority).toBe('high');
    expect(t.dueDate).toBe('2026-12-15');
  });

  it('rejects invalid due dates in the factory', () => {
    expect(makeTask('T', 'low', 'someday').dueDate).toBeUndefined();
  });

  it('computes progress', () => {
    const p = makeProject('P', '#0E7A5F');
    expect(projectProgress(p)).toBeNull();
    const withTasks = { ...p, tasks: [makeTask('a'), { ...makeTask('b'), done: true }] };
    expect(projectProgress(withTasks)).toBe(50);
  });
});
