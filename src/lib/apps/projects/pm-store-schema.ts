/**
 * Project management persistence schema - pure validation and factories
 * (SPEC Section 12.1). All user-entered strings are length-bounded; statuses,
 * priorities, and colors come from fixed lists so no free-form values enter
 * storage. Corrupt entries are dropped on load, never crash.
 */

export type ProjectStatus = 'planned' | 'active' | 'paused' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: TaskPriority;
  dueDate?: string;
  labels: string[];
  subtasks: Subtask[];
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  status: ProjectStatus;
  dueDate?: string;
  notes: string;
  tasks: Task[];
  createdAt: number;
}

export interface PmState {
  projects: Project[];
}

export const PROJECT_COLORS = ['#0E7A5F', '#155E9C', '#8A5A00', '#B3261E', '#5B21B6', '#374151'] as const;
export const PROJECT_STATUSES: ProjectStatus[] = ['planned', 'active', 'paused', 'done'];
export const TASK_PRIORITIES: TaskPriority[] = ['low', 'normal', 'high', 'urgent'];

export const MAX_PROJECTS = 100;
export const MAX_TASKS_PER_PROJECT = 500;
export const MAX_SUBTASKS_PER_TASK = 50;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function newId(): string {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return `id-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }
}

function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function cleanDate(value: unknown): string | undefined {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  // reject impossible calendar dates like 2026-13-45 or 2026-02-30
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? undefined : value;
}

function cleanLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((l): l is string => typeof l === 'string')
    .map((l) => l.trim().slice(0, 24))
    .filter((l) => l.length > 0)
    .slice(0, 12);
}

function normalizeSubtasks(value: unknown): Subtask[] {
  if (!Array.isArray(value)) return [];
  const out: Subtask[] = [];
  for (const raw of value.slice(0, MAX_SUBTASKS_PER_TASK)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const title = cleanText(r['title'], 200);
    if (!title) continue;
    out.push({ id: cleanText(r['id'], 64) || newId(), title, done: r['done'] === true });
  }
  return out;
}

function normalizeTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return [];
  const out: Task[] = [];
  for (const raw of value.slice(0, MAX_TASKS_PER_PROJECT)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const title = cleanText(r['title'], 200);
    if (!title) continue;
    const priority = TASK_PRIORITIES.includes(r['priority'] as TaskPriority)
      ? (r['priority'] as TaskPriority)
      : 'normal';
    out.push({
      id: cleanText(r['id'], 64) || newId(),
      title,
      done: r['done'] === true,
      priority,
      dueDate: cleanDate(r['dueDate']),
      labels: cleanLabels(r['labels']),
      subtasks: normalizeSubtasks(r['subtasks']),
      createdAt: typeof r['createdAt'] === 'number' && r['createdAt'] > 0 ? r['createdAt'] : Date.now()
    });
  }
  return out;
}

export function normalizePmState(input: unknown): PmState {
  if (typeof input !== 'object' || input === null || !Array.isArray((input as Record<string, unknown>)['projects'])) {
    return { projects: [] };
  }
  const projects: Project[] = [];
  for (const raw of ((input as Record<string, unknown>)['projects'] as unknown[]).slice(0, MAX_PROJECTS)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const name = cleanText(r['name'], 120);
    if (!name) continue;
    const color = PROJECT_COLORS.includes(r['color'] as (typeof PROJECT_COLORS)[number])
      ? (r['color'] as string)
      : PROJECT_COLORS[0];
    const status = PROJECT_STATUSES.includes(r['status'] as ProjectStatus)
      ? (r['status'] as ProjectStatus)
      : 'planned';
    projects.push({
      id: cleanText(r['id'], 64) || newId(),
      name,
      color,
      status,
      dueDate: cleanDate(r['dueDate']),
      notes: cleanText(r['notes'], 5000),
      tasks: normalizeTasks(r['tasks']),
      createdAt: typeof r['createdAt'] === 'number' && r['createdAt'] > 0 ? r['createdAt'] : Date.now()
    });
  }
  return { projects };
}

/** Percent of done tasks, or null for a taskless project. */
export function projectProgress(project: Project): number | null {
  const total = project.tasks.length;
  if (total === 0) return null;
  const done = project.tasks.filter((t) => t.done).length;
  return Math.round((done / total) * 100);
}

export function makeProject(name: string, color: string): Project {
  return {
    id: newId(),
    name: name.trim().slice(0, 120),
    color,
    status: 'planned',
    notes: '',
    tasks: [],
    createdAt: Date.now()
  };
}

export function makeTask(title: string, priority: TaskPriority = 'normal', dueDate?: string): Task {
  return {
    id: newId(),
    title: title.trim().slice(0, 200),
    done: false,
    priority,
    dueDate: dueDate && ISO_DATE.test(dueDate) && new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) === dueDate ? dueDate : undefined,
    labels: [],
    subtasks: [],
    createdAt: Date.now()
  };
}
