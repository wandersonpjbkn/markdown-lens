import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { renderMarkdown } from '@/domain/rendering/render-markdown';

const FIXTURES = join(import.meta.dirname, '../fixtures');
const hostile = readFileSync(join(FIXTURES, 'hostile/injection.md'), 'utf8');
const preserve = readFileSync(join(FIXTURES, 'preserve/inline-html.md'), 'utf8');

/**
 * The primary security control (docs/standards/security.md).
 *
 * The hostile corpus must be neutralised and the preserve corpus must survive.
 * Both directions matter: a change that makes one pass by breaking the other
 * is not a fix. See ADR-0007.
 */
describe('sanitisation — the hostile corpus is neutralised', () => {
  const { html } = renderMarkdown(hostile);

  const forbiddenMarkup = [
    '<script',
    '<iframe',
    '<object',
    '<embed',
    '<meta',
    '<base',
    '<link',
    '<style',
    '<form',
    '<button',
    '<textarea',
  ];

  for (const marker of forbiddenMarkup) {
    it(`removes ${marker}`, () => {
      expect(html.toLowerCase()).not.toContain(marker);
    });
  }

  const forbiddenAttributes = ['onerror', 'onload', 'onclick', 'onfocus', 'autofocus', 'style='];

  for (const marker of forbiddenAttributes) {
    it(`removes ${marker}`, () => {
      expect(html.toLowerCase()).not.toContain(marker);
    });
  }

  // An unsafe scheme appearing as inert body text is harmless; the same scheme
  // inside an attribute is not. Assert on attribute values, not on the string.
  const attributeValues = [
    ...html.matchAll(/\b(?:href|src|action|formaction|data|cite)\s*=\s*"([^"]*)"/gi),
  ].map((match) => (match[1] ?? '').toLowerCase());

  it.each(['javascript:', 'vbscript:', 'data:text/html', 'file:'])(
    'never emits %s inside a URL attribute',
    (scheme) => {
      expect(attributeValues.some((value) => value.startsWith(scheme))).toBe(false);
    },
  );

  it('does not leak the text content of stripped elements into the body', () => {
    expect(html).not.toContain('display: none');
    expect(html).not.toContain('alert(');
  });

  it('leaves no executable content of any kind', () => {
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
  });

  it('never emits an enabled form control', () => {
    // The schema rewrites any input into the disabled checkbox GFM produces.
    const inputs = html.match(/<input[^>]*>/gi) ?? [];
    for (const input of inputs) {
      expect(input).toContain('disabled');
    }
  });
});

describe('sanitisation — the preserve corpus survives', () => {
  const { html } = renderMarkdown(preserve);

  const required = [
    '<details',
    '<summary',
    '<kbd>',
    '<sub>',
    '<sup>',
    '<br>',
    '<code>',
    '<em>',
    '<strong>',
    '<blockquote>',
    '<li>',
  ];

  for (const marker of required) {
    it(`keeps ${marker}`, () => {
      expect(html).toContain(marker);
    });
  }

  it('keeps the align attribute used for centred blocks', () => {
    expect(html).toContain('align="center"');
  });
});

describe('sanitisation — link protocols', () => {
  it.each([
    ['javascript:alert(1)'],
    ['data:text/html,<script>alert(1)</script>'],
    ['vbscript:alert(1)'],
    ['file:///etc/passwd'],
  ])('strips href %s', (href) => {
    expect(renderMarkdown(`[x](${href})`).html).not.toContain('href=');
  });

  it.each([['https://example.com'], ['http://example.com'], ['mailto:a@example.com']])(
    'keeps href %s',
    (href) => {
      expect(renderMarkdown(`[x](${href})`).html).toContain('href=');
    },
  );
});
