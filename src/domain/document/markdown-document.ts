import type { FileReference } from './file-reference';

/** Metadata lifted from the document's YAML front matter, when present. */
export type FrontMatter = Readonly<Record<string, unknown>>;

export interface MarkdownDocument {
  readonly reference: FileReference;
  readonly source: string;
  readonly byteLength: number;
}

export function createMarkdownDocument(
  reference: FileReference,
  source: string,
): MarkdownDocument {
  return Object.freeze({
    reference,
    source,
    byteLength: new TextEncoder().encode(source).byteLength,
  });
}
