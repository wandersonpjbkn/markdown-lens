import { parse as parseYaml } from 'yaml';
import type { FrontMatter } from '../document/markdown-document';

const FRONT_MATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * Extracts the leading YAML front matter block, if present.
 *
 * Phase 1 parses it and keeps it out of the rendered body; displaying it is
 * Phase 5. Malformed YAML is not an error for the reader — the document still
 * renders, and the metadata is simply absent.
 */
export function extractFrontMatter(source: string): FrontMatter | undefined {
  const match = FRONT_MATTER_BLOCK.exec(source);
  if (match?.[1] === undefined) return undefined;

  try {
    const parsed: unknown = parseYaml(match[1]);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
    return Object.freeze({ ...(parsed as Record<string, unknown>) });
  } catch {
    // A document with broken front matter is still a readable document.
    return undefined;
  }
}
