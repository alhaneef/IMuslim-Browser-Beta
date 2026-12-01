import { describe, expect, it } from 'vitest';
import { makeTodo, nextDueDate, normalizeTodos, overdueOrToday, rescheduleRecurring, type TodoItem } from './todos-store-schema';

describe('todos normalization', () => {
  it('falls back to empty state for garbage input', () => {
    expect(normalizeTodos(null)).toEqual({ items: [] });
    expect(normalizeTodos({ items: 'nope' })).toEqual({ items: [] });
  });

  it('drops empty-text items and unknown recurrences', () => {
    const state = normalizeTodos({
      items: [
        { text: 'Real task', recurrence: 'daily' },
        { text: '   ' },
        { text: 'No recurrence', recurrence: 'hourly' },
        'junk'
      ]
    });
    expect(state.items).toHaveLength(2);
    expect(state.items[0]?.recurrence).toBe('daily');
    expect(state.items[1]?.recurrence).toBe('none');
  });

  it('rejects impossible dates and bounds text', () => {
    const state = normalizeTodos({ items: [{ text: 'T'.repeat(500), dueDate: '2026-02-30' }] });
    expect(state.items[0]?.text).toHaveLength(300);
    expect(state.items[0]?.dueDate).toBeUndefined();
  });

  it('caps at the documented limit', () => {
    const many = Array.from({ length: 1100 }, (_, i) => ({ text: `t${i}` }));
    expect(normalizeTodos({ items: many }).items).toHaveLength(1000);
  });
});

describe('recurrence', () => {
  it('computes next due dates', () => {
    const from = new Date('2026-12-01T12:00:00Z');
    expect(nextDueDate('daily', from)).toBe('2026-12-02');
    expect(nextDueDate('weekly', from)).toBe('2026-12-08');
    expect(nextDueDate('none', from)).toBeUndefined();
  });

  it('rolls a completed recurring todo forward', () => {
    const todo: TodoItem = { ...makeTodo('Pray sunnah', 'daily', '2026-12-01'), done: false };
    const rolled = rescheduleRecurring(todo, new Date('2026-12-01T20:00:00Z'));
    expect(rolled?.done).toBe(false);
    expect(rolled?.dueDate).toBe('2026-12-02');
    expect(rolled?.lastCompletedAt).toBeTypeOf('number');
  });

  it('returns null for non-recurring reschedule', () => {
    expect(rescheduleRecurring(makeTodo('once', 'none'), new Date())).toBeNull();
  });
});

describe('today filter', () => {
  it('returns undone items due today or earlier', () => {
    const items = [
      { ...makeTodo('today', 'none'), dueDate: '2026-12-01', done: false },
      { ...makeTodo('overdue', 'none'), dueDate: '2026-11-30', done: false },
      { ...makeTodo('future', 'none'), dueDate: '2026-12-05', done: false },
      { ...makeTodo('done', 'none'), dueDate: '2026-12-01', done: true },
      makeTodo('no date', 'none')
    ] as TodoItem[];
    const due = overdueOrToday(items, '2026-12-01');
    expect(due).toHaveLength(2);
    expect(due.map((t) => t.text).sort()).toEqual(['overdue', 'today']);
  });
});
