/**
 * Projects state (Svelte 5 runes) persisted through the schema-versioned
 * store. Pure validation lives in pm-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import {
  makeProject,
  makeTask,
  normalizePmState,
  type Project,
  type PmState,
  type Task,
  type TaskPriority
} from './pm-store-schema';

const PM_KEY = 'imuslim.pm';
const PM_SCHEMA_VERSION = 1;

function loadInitial(): PmState {
  return normalizePmState(loadStore<unknown>(PM_KEY, PM_SCHEMA_VERSION));
}

export const pmState = $state<PmState>(loadInitial());

function persist(): void {
  saveStore(PM_KEY, PM_SCHEMA_VERSION, { projects: pmState.projects.map((p) => ({ ...p })) });
}

export function addProject(name: string, color: string): Project | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const project = makeProject(trimmed, color);
  pmState.projects = [...pmState.projects, project];
  persist();
  return project;
}

export function removeProject(id: string): void {
  pmState.projects = pmState.projects.filter((p) => p.id !== id);
  persist();
}

export function setProjectStatus(id: string, status: Project['status']): void {
  const project = pmState.projects.find((p) => p.id === id);
  if (project) {
    project.status = status;
    persist();
  }
}

export function addTask(projectId: string, title: string, priority: TaskPriority = 'normal', dueDate?: string): void {
  const project = pmState.projects.find((p) => p.id === projectId);
  if (!project || !title.trim()) return;
  project.tasks = [...project.tasks, makeTask(title, priority, dueDate)];
  persist();
}

export function toggleTask(projectId: string, taskId: string): void {
  const project = pmState.projects.find((p) => p.id === projectId);
  const task = project?.tasks.find((t) => t.id === taskId);
  if (task) {
    task.done = !task.done;
    persist();
  }
}

export function removeTask(projectId: string, taskId: string): void {
  const project = pmState.projects.find((p) => p.id === projectId);
  if (project) {
    project.tasks = project.tasks.filter((t) => t.id !== taskId);
    persist();
  }
}

export function toggleSubtask(projectId: string, taskId: string, subtaskId: string): void {
  const project = pmState.projects.find((p) => p.id === projectId);
  const task = project?.tasks.find((t) => t.id === taskId);
  const subtask = task?.subtasks.find((s) => s.id === subtaskId);
  if (subtask) {
    subtask.done = !subtask.done;
    persist();
  }
}

export function addSubtask(projectId: string, taskId: string, title: string): void {
  const project = pmState.projects.find((p) => p.id === projectId);
  const task = project?.tasks.find((t) => t.id === taskId);
  if (!task || !title.trim()) return;
  task.subtasks = [...task.subtasks, { id: crypto.randomUUID(), title: title.trim().slice(0, 200), done: false }];
  persist();
}

export function setProjectNotes(id: string, notes: string): void {
  const project = pmState.projects.find((p) => p.id === id);
  if (project) {
    project.notes = notes.slice(0, 5000);
    persist();
  }
}

/** Tasks due today (or earlier, not done) across all active projects. */
export function tasksDueToday(now: Date = new Date()): Array<{ project: Project; task: Task }> {
  const today = now.toISOString().slice(0, 10);
  const out: Array<{ project: Project; task: Task }> = [];
  for (const project of pmState.projects) {
    for (const task of project.tasks) {
      if (!task.done && task.dueDate && task.dueDate <= today) {
        out.push({ project, task });
      }
    }
  }
  return out;
}
