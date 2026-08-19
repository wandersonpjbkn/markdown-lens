import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

const EXTERNAL_URL = /^https?:\/\//i;

/**
 * Marks external links so they open in a new context without handing the
 * opener a reference back to this window (docs/standards/security.md).
 *
 * Runs after sanitisation so the attributes it adds survive.
 */
export function rehypeSafeExternalLinks() {
  return (tree: Root): undefined => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'a') return;

      const href = typeof node.properties['href'] === 'string' ? node.properties['href'] : '';
      if (!EXTERNAL_URL.test(href)) return;

      node.properties['target'] = '_blank';
      node.properties['rel'] = ['noopener', 'noreferrer'];
    });
  };
}
