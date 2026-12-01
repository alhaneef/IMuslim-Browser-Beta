import { describe, expect, it } from 'vitest';
import { externalUrl, parseBang } from './bangs';
import { parseAyahRef, parseIntent } from './intent';
import { normalizeWikipedia, stripHtml } from './adapters';

describe('bang parsing', () => {
  it('parses known bangs', () => {
    expect(parseBang('!g prayer times')).toEqual({ bang: 'g', rest: 'prayer times' });
    expect(parseBang('!w tawhid')).toEqual({ bang: 'w', rest: 'tawhid' });
    expect(parseBang('!A التوحيد')).toEqual({ bang: 'a', rest: 'التوحيد' });
  });

  it('rejects unknown bangs and malformed input', () => {
    expect(parseBang('!x something')).toBeNull();
    expect(parseBang('!g')).toBeNull();
    expect(parseBang('no bang here')).toBeNull();
    expect(parseBang('!w ')).toBeNull();
  });

  it('builds deterministic external URLs', () => {
    expect(externalUrl('g', 'quran 2:255')).toBe('https://www.google.com/search?q=quran%202%3A255');
    expect(externalUrl('x', 'rest')).toBeNull();
  });
});

describe('intent parsing', () => {
  it('parses ayah references in several forms', () => {
    expect(parseAyahRef('2:255')).toEqual({ surah: 2, ayah: 255 });
    expect(parseAyahRef('ayah 112:1')).toEqual({ surah: 112, ayah: 1 });
    expect(parseAyahRef('AYAH 1:7')).toEqual({ surah: 1, ayah: 7 });
  });

  it('rejects out-of-range ayah references', () => {
    expect(parseAyahRef('115:1')).toBeNull();
    expect(parseAyahRef('0:1')).toBeNull();
    expect(parseAyahRef('2:9999')).toBeNull();
    expect(parseAyahRef('abc:def')).toBeNull();
  });

  it('parses hadith, salah, and hijri intents', () => {
    expect(parseIntent('hadith bukhari 1')).toEqual({ kind: 'hadith', collection: 'bukhari', number: 1 });
    expect(parseIntent('HADITH Muslim 2564')).toEqual({ kind: 'hadith', collection: 'muslim', number: 2564 });
    expect(parseIntent('hadith evil 1')).toBeNull();
    expect(parseIntent('salah')).toEqual({ kind: 'salah' });
    expect(parseIntent('Salah Times')).toEqual({ kind: 'salah' });
    expect(parseIntent('hijri date')).toEqual({ kind: 'hijri' });
    expect(parseIntent('random query')).toBeNull();
  });
});

describe('adapter response handling', () => {
  it('strips markup from snippets', () => {
    expect(stripHtml('<span class="searchmatch">tawhid</span> means')).toBe('tawhid means');
    expect(stripHtml('<b>x</b><i>y</i>')).toBe('xy');
  });

  it('normalizes a valid Wikipedia response into plain-text results', () => {
    const fixture = {
      query: {
        search: [
          { title: 'Tawhid', snippet: '<span>Islamic monotheism</span>', pageid: 1 },
          { title: '', snippet: 'no title - skipped' }
        ]
      }
    };
    const results = normalizeWikipedia(fixture, 'en');
    expect(results).toHaveLength(1);
    expect(results[0]?.title).toBe('Tawhid');
    expect(results[0]?.snippet).toBe('Islamic monotheism');
    expect(results[0]?.url).toBe('https://en.wikipedia.org/wiki/Tawhid');
    expect(results[0]?.snippet).not.toContain('<span');
  });

  it('throws on malformed responses (never crashes silently into markup)', () => {
    expect(() => normalizeWikipedia(null, 'en')).toThrow(/malformed/);
    expect(() => normalizeWikipedia({ query: {} }, 'en')).toThrow(/malformed/);
    expect(() => normalizeWikipedia({ query: { search: 'nope' } }, 'en')).toThrow(/malformed/);
  });
});
