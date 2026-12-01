/**
 * IMuslim Search provider adapters (SPEC Sections 5.1-5.2): declarative,
 * HTTPS-only, timeout- and size-bounded, schema-validated on response.
 * A malformed or unreachable provider yields zero results plus a visible
 * adapter health state - never a crash, never injected markup.
 *
 * Privacy: the client issues stateless requests; nothing about the user is
 * sent beyond the query text itself to the allow-listed endpoint.
 */
export interface WebResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

export type AdapterHealth = 'ok' | 'unavailable' | 'malformed' | 'offline';

/** Remove markup from provider snippets so only plain text is ever rendered. */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

/** Validate + normalize a Wikipedia API response; throws on malformed shapes. */
export function normalizeWikipedia(data: unknown, lang: 'en' | 'ar'): WebResult[] {
  if (typeof data !== 'object' || data === null) throw new Error('adapter: malformed response');
  const query = (data as Record<string, unknown>)['query'];
  if (typeof query !== 'object' || query === null) throw new Error('adapter: malformed response');
  const search = (query as Record<string, unknown>)['search'];
  if (!Array.isArray(search)) throw new Error('adapter: malformed response');
  const out: WebResult[] = [];
  for (const raw of search.slice(0, 8)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const title = typeof r['title'] === 'string' ? r['title'] : '';
    const snippetHtml = typeof r['snippet'] === 'string' ? r['snippet'] : '';
    if (!title) continue;
    out.push({
      title,
      // URL is constructed locally from the validated title - never taken from the wire
      url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
      snippet: stripHtml(snippetHtml).slice(0, 300),
      source: `${lang}.wikipedia.org`
    });
  }
  return out;
}

export class TimeoutError extends Error {
  constructor() {
    super('adapter: timeout');
  }
}

export async function searchWikipedia(
  query: string,
  lang: 'en' | 'ar',
  timeoutMs = 5000
): Promise<WebResult[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}` +
      `&format=json&origin=*&srlimit=8`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`adapter: HTTP ${response.status}`);
    const json: unknown = await response.json();
    return normalizeWikipedia(json, lang);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new TimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
