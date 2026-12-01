/**
 * Bang shortcuts (SPEC Section 4.2.2): `!g query` opens an external engine,
 * `!w` / `!a` route straight to the Wikipedia adapters. Parsing is pure.
 */
export const KNOWN_BANGS = ['w', 'a', 'g'] as const;

export interface ParsedBang {
  bang: (typeof KNOWN_BANGS)[number];
  rest: string;
}

export function parseBang(query: string): ParsedBang | null {
  const match = query.trim().match(/^!(\w+)\s+(.+)$/);
  if (!match) return null;
  const bang = match[1]?.toLowerCase() ?? '';
  const rest = match[2]?.trim() ?? '';
  if (!((KNOWN_BANGS as readonly string[]).includes(bang) && rest.length > 0)) return null;
  return { bang: bang as ParsedBang['bang'], rest };
}

/** Deterministic external URL for a bang, or null when the bang is internal-only. */
export function externalUrl(bang: string, rest: string): string | null {
  const encoded = encodeURIComponent(rest);
  switch (bang) {
    case 'g':
      return `https://www.google.com/search?q=${encoded}`;
    case 'w':
      return `https://en.wikipedia.org/wiki/Special:Search?search=${encoded}`;
    case 'a':
      return `https://ar.wikipedia.org/wiki/Special:Search?search=${encoded}`;
    default:
      return null;
  }
}
