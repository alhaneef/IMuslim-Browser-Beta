/**
 * Todos state (Svelte 5 runes) persisted through the schema-versioned store.
 * Pure logic lives in todos-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import { makeTodo, normalizeTodos, rescheduleRecurring, type TodoItem, type TodosState } from './todos-store-schema';

const TODOS_KEY = 'imuslim.todos';
const TODOS_SCHEMA_VERSION = 1;

function loadInitial(): TodosState {
  return normalizeTodos(loadStore<unknown>(TODOS_KEY, TODOS_SCHEMA_VERSION));
}

export const todosState = $state<TodosState>(loadInitial());

function persist(): void {
  saveStore(TODOS_KEY, TODOS_SCHEMA_VERSION, { items: todosState.items.map((t) => ({ ...t })) });
}

export function addTodo(text: string, recurrence: TodoItem['recurrence'] = 'none', dueDate?: string): TodoItem | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const todo = makeTodo(trimmed, recurrence, dueDate);
  todosState.items = [...todosState.items, todo];
  persist();
  return todo;
}

/** Toggle done; completing a recurring todo rolls it forward instead of removing it. */
export function completeTodo(id: string, now: Date = new Date()): void {
  const todo = todosState.items.find((t) => t.id === id);
  if (!todo) return;
  if (!todo.done && todo.recurrence !== 'none') {
    const rolled = rescheduleRecurring(todo, now);
    if (rolled) {
      Object.assign(todo, rolled);
      persist();
      return;
    }
  }
  todo.done = !todo.done;
  todo.lastCompletedAt = todo.done ? now.getTime() : undefined;
  persist();
}

export function removeTodo(id: string): void {
  todosState.items = todosState.items.filter((t) => t.id !== id);
  persist();
}

export function clearCompleted(): void {
  todosState.items = todosState.items.filter((t) => !t.done);
  persist();
}

export function todosForToday(todayISO: string): TodoItem[] {
  return todosState.items.filter((t) => !t.done && (!t.dueDate || t.dueDate <= todayISO));
}
