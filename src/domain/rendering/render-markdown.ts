import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';

import type { FrontMatter } from '../document/markdown-document';
import { extractFrontMatter } from './front-matter';
import { HIGHLIGHT_ALIASES, HIGHLIGHT_LANGUAGES } from './highlight-languages';
import { SANITIZE_SCHEMA } from './sanitize-schema';
import { rehypeRelativeImagePlaceholder } from './plugins/rehype-relative-image-placeholder';
import { rehypeSafeExternalLinks } from './plugins/rehype-safe-external-links';

export interface RenderResult {
  /** Sanitised HTML, safe to insert into the document body. */
  readonly html: string;
  /** Parsed front matter, or undefined when the document has none. */
  readonly frontMatter: FrontMatter | undefined;
}

/**
 * The pipeline. Composed once at module load; `unified` processors are
 * reusable and stateless across runs.
 *
 * Stage order is load-bearing (ADR-0003):
 *  - sanitisation runs on the tree, before anything trusts the markup;
 *  - highlighting runs after, so the classes it adds are not stripped and an
 *    author cannot smuggle class names through a fence info string;
 *  - the placeholder and external-link plugins run last, for the same reason.
 */
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkFrontmatter, ['yaml'])
  .use(remarkRehype, { allowDangerousHtml: true })
  // Parses raw HTML into real tree nodes so the sanitiser can inspect it.
  // Without this stage raw HTML is dropped wholesale, which is safe but loses
  // legitimate formatting people rely on: <details>, <kbd>, <sub>, <br>.
  // See ADR-0007 for the reasoning and the risk this accepts.
  .use(rehypeRaw)
  .use(rehypeSanitize, SANITIZE_SCHEMA)
  .use(rehypeHighlight, {
    languages: HIGHLIGHT_LANGUAGES,
    aliases: HIGHLIGHT_ALIASES,
    detect: false,
    // An unknown language must render as plain monospace, never as an error.
    plainText: [],
  })
  .use(rehypeRelativeImagePlaceholder)
  .use(rehypeSafeExternalLinks)
  .use(rehypeStringify)
  .freeze();

/**
 * Renders Markdown source to sanitised HTML.
 *
 * Pure: no DOM, no file system, no network. That is what makes it testable in
 * Node and identical on every platform.
 *
 * @param source Raw Markdown text. Treated as untrusted input.
 */
export function renderMarkdown(source: string): RenderResult {
  const html = String(processor.processSync(source));
  return { html, frontMatter: extractFrontMatter(source) };
}
