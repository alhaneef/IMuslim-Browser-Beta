/**
 * Khatm state (Svelte 5 runes) wrapping the pure plan engine. Persistence
 * through the schema-versioned store; validation in khatm-store-schema.ts.
 */
import { loadStore, saveStore } from '../../core/storage';
import {
  assignForAnchor,
  computeProgress,
  createEngineState,
  markPagesRead,
  recordAssignment,
  type KhatmAssignment,
  type KhatmEngineState
} from '../../islamic/khatm';
import { normalizeKhatm, type KhatmPersisted } from './khatm-store-schema';

const KHATM_KEY = 'imuslim.khatm';
const KHATM_SCHEMA_VERSION = 1;

function loadInitial(): KhatmPersisted {
  return normalizeKhatm(loadStore<unknown>(KHATM_KEY, KHATM_SCHEMA_VERSION));
}

export const khatmState = $state<KhatmPersisted>(loadInitial());

function persist(): void {
  saveStore(KHATM_KEY, KHATM_SCHEMA_VERSION, {
    plan: { ...khatmState.plan, anchors: khatmState.plan.anchors.map((a) => ({ ...a })) },
    readPages: [...khatmState.readPages],
    cursor: khatmState.cursor,
    debt: khatmState.debt,
    streak: khatmState.streak,
    ledgers: { ...khatmState.ledgers }
  });
}

function engineSnapshot(): KhatmEngineState {
  return createEngineState(khatmState.plan, khatmState.readPages);
}

export function setPagesPerDay(pages: number): void {
  if (Number.isInteger(pages) && pages >= 1 && pages <= 604) {
    khatmState.plan.pagesPerDay = pages;
    persist();
  }
}

export function setAzm(enabled: boolean): void {
  khatmState.plan.azm = enabled;
  persist();
}

export function setDebtFirst(enabled: boolean): void {
  khatmState.plan.debtFirst = enabled;
  persist();
}

export function toggleAnchor(kind: KhatmPersisted['plan']['anchors'][number]['kind'], pages = 1): void {
  const existing = khatmState.plan.anchors.find((a) => a.kind === kind);
  if (existing) {
    khatmState.plan.anchors = khatmState.plan.anchors.filter((a) => a.kind !== kind);
  } else {
    khatmState.plan.anchors = [...khatmState.plan.anchors, { kind, pages }];
  }
  persist();
}

export function setAnchorPages(kind: KhatmPersisted['plan']['anchors'][number]['kind'], pages: number): void {
  const existing = khatmState.plan.anchors.find((a) => a.kind === kind);
  if (existing && Number.isInteger(pages) && pages >= 1 && pages <= 604) {
    existing.pages = pages;
    persist();
  }
}

/** The assignment drawn for an anchor right now (pure view, no state change). */
export function currentAssignment(kind: KhatmPersisted['plan']['anchors'][number]['kind']): KhatmAssignment | null {
  const state = engineSnapshot();
  const anchor = khatmState.plan.anchors.find((a) => a.kind === kind);
  if (!anchor) return null;
  return assignForAnchor(state, anchor);
}

/** Mark a page range as read; advances cursor and clears Azm debt. */
export function confirmRead(assignment: KhatmAssignment): void {
  const state = markPagesRead(engineSnapshot(), assignment.fromPage, assignment.toPage);
  const advanced = recordAssignment(state, assignment);
  khatmState.readPages = advanced.readPages;
  khatmState.cursor = advanced.cursor;
  khatmState.debt = advanced.debt;
  persist();
}

export function progress(): ReturnType<typeof computeProgress> {
  return computeProgress(engineSnapshot());
}
