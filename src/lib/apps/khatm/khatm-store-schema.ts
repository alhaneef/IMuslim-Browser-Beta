/**
 * Khatm persistence schema (SPEC Section 10) wrapping the pure plan engine:
 * plan, read pages, assignment cursor, Azm debt/streak, and per-day ledgers.
 * Pure validation; the arithmetic lives in islamic/khatm.ts.
 */
import type { AnchorKind, KhatmPlan } from '../../islamic/khatm';
import { TOTAL_MUSHAF_PAGES } from '../../islamic/khatm';

export interface KhatmLedgerEntry {
  planned: number;
  read: number;
}

export interface KhatmPersisted {
  plan: KhatmPlan;
  readPages: number[];
  cursor: number;
  debt: number;
  streak: number;
  /** per Hijri day key */
  ledgers: Record<string, KhatmLedgerEntry>;
}

export const ANCHOR_KINDS: AnchorKind[] = ['morning', 'evening', 'newTab', 'newWindow', 'appLaunch'];

export const KHATM_DEFAULTS: KhatmPersisted = {
  plan: {
    pagesPerDay: 4,
    endDate: null,
    anchors: [
      { kind: 'morning', pages: 2 },
      { kind: 'evening', pages: 2 },
      { kind: 'newTab', pages: 1 }
    ],
    azm: true,
    debtFirst: false
  },
  readPages: [],
  cursor: 0,
  debt: 0,
  streak: 0,
  ledgers: {}
};

const DAY_KEY = /^\d{4}-\d{1,2}-\d{1,2}$/;

function validPageSet(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value)]
    .filter((p): p is number => typeof p === 'number' && Number.isInteger(p) && p >= 1 && p <= TOTAL_MUSHAF_PAGES)
    .sort((a, b) => a - b)
    .slice(0, TOTAL_MUSHAF_PAGES);
}

function validAnchors(value: unknown): KhatmPlan['anchors'] {
  if (!Array.isArray(value)) return KHATM_DEFAULTS.plan.anchors;
  const out: KhatmPlan['anchors'] = [];
  for (const raw of value.slice(0, ANCHOR_KINDS.length)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const kind = ANCHOR_KINDS.includes(r['kind'] as AnchorKind) ? (r['kind'] as AnchorKind) : null;
    const pages = typeof r['pages'] === 'number' && Number.isInteger(r['pages']) && r['pages'] >= 1 && r['pages'] <= TOTAL_MUSHAF_PAGES ? r['pages'] : null;
    if (kind && pages !== null && !out.some((a) => a.kind === kind)) {
      out.push({ kind, pages });
    }
  }
  return out;
}

export function normalizeKhatm(input: unknown): KhatmPersisted {
  const base: KhatmPersisted = {
    plan: { ...KHATM_DEFAULTS.plan, anchors: [...KHATM_DEFAULTS.plan.anchors] },
    readPages: [],
    cursor: 0,
    debt: 0,
    streak: 0,
    ledgers: {}
  };
  if (typeof input !== 'object' || input === null) return base;
  const raw = input as Record<string, unknown>;

  base.readPages = validPageSet(raw['readPages']);

  if (typeof raw['plan'] === 'object' && raw['plan'] !== null) {
    const p = raw['plan'] as Record<string, unknown>;
    const pagesPerDay = typeof p['pagesPerDay'] === 'number' && p['pagesPerDay'] >= 1 && p['pagesPerDay'] <= TOTAL_MUSHAF_PAGES ? p['pagesPerDay'] : KHATM_DEFAULTS.plan.pagesPerDay;
    base.plan = {
      pagesPerDay,
      endDate: typeof p['endDate'] === 'string' && DAY_KEY.test(p['endDate']) ? p['endDate'] : null,
      anchors: validAnchors(p['anchors']),
      azm: p['azm'] === true,
      debtFirst: p['debtFirst'] === true
    };
  }

  const cursor = raw['cursor'];
  base.cursor = typeof cursor === 'number' && Number.isInteger(cursor) && cursor >= 0 && cursor <= TOTAL_MUSHAF_PAGES ? cursor : 0;
  const debt = raw['debt'];
  base.debt = typeof debt === 'number' && Number.isInteger(debt) && debt >= 0 && debt <= TOTAL_MUSHAF_PAGES ? debt : 0;
  const streak = raw['streak'];
  base.streak = typeof streak === 'number' && Number.isInteger(streak) && streak >= 0 && streak <= 100000 ? streak : 0;

  if (typeof raw['ledgers'] === 'object' && raw['ledgers'] !== null) {
    for (const [key, value] of Object.entries(raw['ledgers'] as Record<string, unknown>)) {
      if (!DAY_KEY.test(key) || typeof value !== 'object' || value === null) continue;
      const entry = value as Record<string, unknown>;
      const planned = entry['planned'];
      const read = entry['read'];
      if (typeof planned === 'number' && planned >= 0 && typeof read === 'number' && read >= 0) {
        base.ledgers[key] = { planned: Math.min(planned, TOTAL_MUSHAF_PAGES * 10), read: Math.min(read, TOTAL_MUSHAF_PAGES * 10) };
      }
    }
  }
  return base;
}
