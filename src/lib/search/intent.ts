/**
 * Query intent parsing for offline instant answers (SPEC Section 5.2.2):
 * bundled verified datasets answer ayah, hadith, salah, and hijri intents
 * with zero network. Parsing is pure; resolution happens in the page.
 */
export interface AyahRef {
  surah: number;
  ayah: number;
}

export type SearchIntent =
  | { kind: 'ayah'; ref: AyahRef }
  | { kind: 'hadith'; collection: 'bukhari' | 'muslim' | 'nawawi'; number: number }
  | { kind: 'salah' }
  | { kind: 'hijri' };

export function parseAyahRef(query: string): AyahRef | null {
  const match = query.trim().match(/^(?:ayah\s+)?(\d{1,3}):(\d{1,3})$/i);
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  if (surah < 1 || surah > 114 || ayah < 1 || ayah > 286) return null;
  return { surah, ayah };
}

export function parseIntent(query: string): SearchIntent | null {
  const trimmed = query.trim();
  const ayah = parseAyahRef(trimmed);
  if (ayah) return { kind: 'ayah', ref: ayah };
  const hadith = trimmed.match(/^hadith\s+(bukhari|muslim|nawawi)\s+(\d{1,5})$/i);
  if (hadith) {
    return { kind: 'hadith', collection: hadith[1]!.toLowerCase() as 'bukhari' | 'muslim' | 'nawawi', number: Number(hadith[2]) };
  }
  if (/^salah( times)?$/i.test(trimmed)) return { kind: 'salah' };
  if (/^hijri( date)?$/i.test(trimmed)) return { kind: 'hijri' };
  return null;
}
