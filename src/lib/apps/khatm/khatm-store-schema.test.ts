import { describe, expect, it } from 'vitest';
import { KHATM_DEFAULTS, normalizeKhatm } from './khatm-store-schema';
import { TOTAL_MUSHAF_PAGES } from '../../islamic/khatm';

describe('khatm persistence normalization', () => {
  it('falls back to defaults for garbage input', () => {
    expect(normalizeKhatm(null)).toEqual(KHATM_DEFAULTS);
    expect(normalizeKhatm('junk')).toEqual(KHATM_DEFAULTS);
  });

  it('keeps only valid pages, sorted and deduplicated', () => {
    const state = normalizeKhatm({ readPages: [5, 3, 3, 0, 605, -1, 2] });
    expect(state.readPages).toEqual([2, 3, 5]);
  });

  it('rejects invalid plan fields and duplicate anchors', () => {
    const state = normalizeKhatm({
      plan: {
        pagesPerDay: 5000,
        anchors: [
          { kind: 'morning', pages: 2 },
          { kind: 'morning', pages: 3 },
          { kind: 'nope', pages: 1 },
          { kind: 'newTab', pages: 0 }
        ],
        azm: 'yes',
        endDate: '2026/01/01'
      }
    });
    expect(state.plan.pagesPerDay).toBe(KHATM_DEFAULTS.plan.pagesPerDay);
    expect(state.plan.anchors).toEqual([{ kind: 'morning', pages: 2 }]);
    expect(state.plan.azm).toBe(false);
    expect(state.plan.endDate).toBeNull();
  });

  it('bounds debt, streak, and cursor', () => {
    const state = normalizeKhatm({ debt: 5000, streak: -3, cursor: 999999 });
    expect(state.debt).toBe(0);
    expect(state.streak).toBe(0);
    expect(state.cursor).toBe(0);
    const valid = normalizeKhatm({ debt: 5, streak: 12, cursor: TOTAL_MUSHAF_PAGES });
    expect(valid.debt).toBe(5);
    expect(valid.streak).toBe(12);
    expect(valid.cursor).toBe(TOTAL_MUSHAF_PAGES);
  });

  it('keeps only well-formed ledger days', () => {
    const state = normalizeKhatm({
      ledgers: { '1448-6-21': { planned: 4, read: 2 }, 'bad-key': { planned: 1, read: 1 }, '1448-6-22': { planned: -1, read: 2 } }
    });
    expect(Object.keys(state.ledgers)).toEqual(['1448-6-21']);
    expect(state.ledgers['1448-6-21']).toEqual({ planned: 4, read: 2 });
  });
});
