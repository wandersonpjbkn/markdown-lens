import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

const ABSOLUTE_URL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

function isRelative(source: string): boolean {
  return source.length > 0 && !ABSOLUTE_URL.test(source);
}

/**
 * Replaces images with a relative source by a visible placeholder.
 *
 * A relative path cannot resolve in the web build: the browser hands the
 * application a file, not a directory, so there is no base to resolve against
 * (SPEC-001 D-1).
 *
 * Hiding the image would be silent content loss — the reader could not tell
 * whether the author included one. The placeholder states the unresolved path
 * so the failure is legible.
 *
 * Runs AFTER sanitisation, so the markup it injects is not stripped.
 */
export function rehypeRelativeImagePlaceholder() {
  return (tree: Root): undefined => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'img' || parent === undefined || index === undefined) return;

      const source = typeof node.properties['src'] === 'string' ? node.properties['src'] : '';
      if (!isRelative(source)) return;

      const alt = typeof node.properties['alt'] === 'string' ? node.properties['alt'] : '';

      const placeholder: Element = {
        type: 'element',
        tagName: 'span',
        properties: { className: ['ml-unresolved-image'], role: 'img', 'aria-label': alt },
        children: [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['ml-unresolved-image__path'] },
            children: [{ type: 'text', value: source }],
          },
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['ml-unresolved-image__note'] },
            children: [
              {
                type: 'text',
                value: alt
                  ? `Image not available here — ${alt}`
                  : 'Image not available in this context',
              },
            ],
          },
        ],
      };

      parent.children[index] = placeholder;
    });
  };
}
