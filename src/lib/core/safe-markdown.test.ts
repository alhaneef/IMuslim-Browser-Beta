import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './safe-markdown';

describe('safe markdown rendering', () => {
  it('renders headings, emphasis, lists, and code', () => {
    const html = renderMarkdown('# Title\n\nSome **bold** and *italic* and `code`.\n\n- one\n- two\n\n1. first\n2. second\n\n> quoted\n\n```\nraw code\n```');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<ol>');
    expect(html).toContain('<blockquote>quoted</blockquote>');
    expect(html).toContain('<pre><code>raw code</code></pre>');
  });

  it('escapes all raw HTML (XSS corpus)', () => {
    const attacks = [
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '<svg onload=alert(1)>',
      '<iframe src="evil">',
      '<a href="javascript:alert(1)">x</a>',
      '<body onload=alert(1)>'
    ];
    for (const attack of attacks) {
      const html = renderMarkdown(attack);
      expect(html, attack).not.toMatch(/<(script|img|svg|iframe|body|a)\b/i);
      expect(html, attack).toContain('&lt;');
    }
  });

  it('blocks javascript: and other unsafe link schemes', () => {
    const html = renderMarkdown('[click](javascript:alert(1))');
    expect(html).not.toContain('<a ');
    expect(html).toContain('click');

    const data = renderMarkdown('[click](data:text/html,<script>alert(1)</script>)');
    expect(data).not.toContain('<a ');
  });

  it('renders allow-listed links with noopener', () => {
    const html = renderMarkdown('[site](https://example.com/page)');
    expect(html).toContain('<a href="https://example.com/page" rel="noopener noreferrer" target="_blank">site</a>');
    const anchor = renderMarkdown('[section](#surah-1)');
    expect(anchor).toContain('href="#surah-1"');
    const ftp = renderMarkdown('[f](ftp://example.com)');
    expect(ftp).not.toContain('<a ');
  });

  it('never lets attribute injection through', () => {
    const html = renderMarkdown('[x](https://ok" onmouseover="alert(1))');
    // the URL contains a quote and a space, so it is rejected: no link element
    // is created and the leftover text stays fully escaped (inert)
    expect(html).not.toContain('<a ');
    expect(html).toContain('&quot;');
  });

  it('handles empty input', () => {
    expect(renderMarkdown('')).toBe('');
    expect(renderMarkdown('\n\n')).toBe('');
  });
});
