import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { renderMarkdown } from '@/domain/rendering/render-markdown';

const FIXTURES = join(import.meta.dirname, '../fixtures');

function readFixture(relativePath: string): string {
  return readFileSync(join(FIXTURES, relativePath), 'utf8');
}

function listFixtures(directory: string): string[] {
  return readdirSync(join(FIXTURES, directory))
    .filter((name: string) => name.endsWith('.md'))
    .sort();
}

describe('renderMarkdown — snapshots over the fixture corpus', () => {
  for (const directory of ['commonmark', 'gfm', 'edge', 'preserve']) {
    for (const name of listFixtures(directory)) {
      it(`${directory}/${name} renders consistently`, () => {
        expect(renderMarkdown(readFixture(`${directory}/${name}`)).html).toMatchSnapshot();
      });
    }
  }
});

describe('renderMarkdown — GFM support', () => {
  it('renders tables', () => {
    const { html } = renderMarkdown(readFixture('gfm/features.md'));
    expect(html).toContain('<table>');
    expect(html).toContain('<th');
  });

  it('renders task list checkboxes as disabled inputs', () => {
    const { html } = renderMarkdown(readFixture('gfm/features.md'));
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('disabled');
  });

  it('renders strikethrough', () => {
    expect(renderMarkdown('~~gone~~').html).toContain('<del>');
  });

  it('renders autolinks', () => {
    expect(renderMarkdown('See https://example.com now').html).toContain(
      'href="https://example.com"',
    );
  });
});

describe('renderMarkdown — syntax highlighting', () => {
  it('highlights a registered language', () => {
    const { html } = renderMarkdown('```typescript\nconst x: number = 1;\n```');
    expect(html).toContain('language-typescript');
    expect(html).toContain('hljs-');
  });

  it('resolves an alias to its grammar', () => {
    expect(renderMarkdown('```ts\nconst x = 1;\n```').html).toContain('hljs-');
  });

  it('renders an unregistered language as plain monospace, not an error', () => {
    const { html } = renderMarkdown("```klingon\nQapla'\n```");
    expect(html).toContain('<code');
    expect(html).toContain("Qapla'");
    expect(html).not.toContain('hljs-keyword');
  });

  it('renders a fence with no language without failing', () => {
    expect(renderMarkdown('```\nplain\n```').html).toContain('<code');
  });
});

describe('renderMarkdown — front matter', () => {
  it('parses front matter and keeps it out of the body', () => {
    const { html, frontMatter } = renderMarkdown(readFixture('edge/front-matter.md'));
    expect(frontMatter).toEqual({
      title: 'Fixture',
      author: 'Wanderson',
      tags: ['one', 'two'],
      draft: false,
    });
    expect(html).not.toContain('Fixture');
    expect(html).toContain('Body starts here');
  });

  it('still renders the document when front matter is malformed', () => {
    const { html, frontMatter } = renderMarkdown(readFixture('edge/broken-front-matter.md'));
    expect(frontMatter).toBeUndefined();
    expect(html).toContain('Still renders');
  });

  it('returns undefined when there is no front matter', () => {
    expect(renderMarkdown('# Plain').frontMatter).toBeUndefined();
  });
});

describe('renderMarkdown — relative images (SPEC-001 D-1)', () => {
  it('replaces a relative image with a placeholder naming the path', () => {
    const { html } = renderMarkdown('![A diagram](./diagram.png)');
    expect(html).toContain('ml-unresolved-image');
    expect(html).toContain('./diagram.png');
    expect(html).toContain('A diagram');
    expect(html).not.toContain('<img');
  });

  it('leaves an absolute image alone', () => {
    const { html } = renderMarkdown('![Remote](https://example.com/a.png)');
    expect(html).toContain('<img src="https://example.com/a.png"');
    expect(html).not.toContain('ml-unresolved-image');
  });
});

describe('renderMarkdown — external links', () => {
  it('opens external links in a new context without an opener reference', () => {
    const { html } = renderMarkdown('[ext](https://example.com)');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('leaves in-document anchors alone', () => {
    const { html } = renderMarkdown('[section](#heading)');
    expect(html).not.toContain('target="_blank"');
  });
});

describe('renderMarkdown — edge cases', () => {
  it('renders an empty document without throwing', () => {
    expect(renderMarkdown('').html).toBe('');
  });

  it('renders a document with no trailing newline', () => {
    expect(renderMarkdown('No trailing newline').html).toContain('No trailing newline');
  });

  it('treats non-Markdown text as Markdown rather than guessing a format', () => {
    const { html } = renderMarkdown('{"key": "value"}');
    expect(html).toBe('<p>{"key": "value"}</p>');
  });

  it('handles deep nesting without throwing', () => {
    expect(() => renderMarkdown(readFixture('edge/deep-nesting.md'))).not.toThrow();
  });
});
