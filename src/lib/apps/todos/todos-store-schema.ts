/**
 * Todos persistence schema - quick capture with recurrence (SPEC Section 12.2).
 */
export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  /** ISO date the item is due (defaults to capture day) */
  dueDate?: string;
  recurrence: 'none' | 'daily' | 'weekly';
  /** unix ms of last completion, for recurrence rescheduling */
  lastCompletedAt?: number;
  createdAt: number;
}

export interface TodosState {
  items: TodoItem[];
}

export const MAX_TODOS = 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value: unknown): string | undefined {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? undefined : value;
}

export function normalizeTodos(input: unknown): TodosState {
  if (typeof input !== 'object' || input === null || !Array.isArray((input as Record<string, unknown>)['items'])) {
    return { items: [] };
  }
  const items: TodoItem[] = [];
  for (const raw of ((input as Record<string, unknown>)['items'] as unknown[]).slice(0, MAX_TODOS)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const text = typeof r['text'] === 'string' ? r['text'].slice(0, 300) : '';
    if (!text.trim()) continue;
    const recurrence = r['recurrence'] === 'daily' || r['recurrence'] === 'weekly' ? r['recurrence'] : 'none';
    items.push({
      id: typeof r['id'] === 'string' && r['id'].length > 0 && r['id'].length <= 64 ? r['id'] : `${Date.now()}-${Math.random()}`,
      text: text.trim(),
      done: r['done'] === true,
      dueDate: validDate(r['dueDate']),
      recurrence,
      lastCompletedAt: typeof r['lastCompletedAt'] === 'number' ? r['lastCompletedAt'] : undefined,
      createdAt: typeof r['createdAt'] === 'number' && r['createdAt'] > 0 ? r['createdAt'] : Date.now()
    });
  }
  return { items };
}

export function makeTodo(text: string, recurrence: TodoItem['recurrence'], dueDate?: string): TodoItem {
  return {
    id: `${Date.now()}-${Math.floor(Math.random() * 1e9)}`,
    text: text.trim().slice(0, 300),
    done: false,
    dueDate: validDate(dueDate),
    recurrence,
    createdAt: Date.now()
  };
}

/** Next due date after completing a recurring todo, or undefined for 'none'. */
export function nextDueDate(recurrence: TodoItem['recurrence'], from: Date = new Date()): string | undefined {
  const next = new Date(from.getTime());
  if (recurrence === 'daily') {
    next.setUTCDate(next.getUTCDate() + 1);
  } else if (recurrence === 'weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
  } else {
    return undefined;
  }
  return next.toISOString().slice(0, 10);
}

/** Roll a completed recurring todo to its next occurrence. */
export function rescheduleRecurring(todo: TodoItem, now: Date = new Date()): TodoItem | null {
  const due = nextDueDate(todo.recurrence, now);
  if (!due) return null;
  return { ...todo, done: false, dueDate: due, lastCompletedAt: now.getTime() };
}

/** Todos due today or earlier and not done. */
export function overdueOrToday(items: TodoItem[], todayISO: string): TodoItem[] {
  return items.filter((t) => !t.done && t.dueDate !== undefined && t.dueDate <= todayISO);
}
