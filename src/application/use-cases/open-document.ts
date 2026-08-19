import { createMarkdownDocument, type MarkdownDocument } from '@/domain/document/markdown-document';
import { createUntitledReference } from '@/domain/document/file-reference';
import type { FileSystemPort, OpenedDocument } from '@/domain/ports/file-system.port';
import { renderMarkdown, type RenderResult } from '@/domain/rendering/render-markdown';

export interface RenderedDocument {
  readonly document: MarkdownDocument;
  readonly rendered: RenderResult;
  /** Milliseconds spent in the pipeline. Feeds the performance budget. */
  readonly renderDurationMs: number;
}

/**
 * Renders an opened document.
 *
 * Deliberately does not catch: the caller decides how a failure is presented,
 * because only the caller knows what the user was trying to do.
 */
export function renderOpenedDocument(opened: OpenedDocument): RenderedDocument {
  const document = createMarkdownDocument(opened.reference, opened.content);
  const startedAt = performance.now();
  const rendered = renderMarkdown(document.source);
  return { document, rendered, renderDurationMs: performance.now() - startedAt };
}

/** Opens through the platform picker. Resolves to undefined if dismissed. */
export async function openDocumentFromPicker(
  fileSystem: FileSystemPort,
): Promise<RenderedDocument | undefined> {
  const opened = await fileSystem.openDocument();
  return opened === undefined ? undefined : renderOpenedDocument(opened);
}

/** Renders text the user pasted, with no file behind it. */
export function openPastedDocument(source: string, id: string): RenderedDocument {
  return renderOpenedDocument({ reference: createUntitledReference(id), content: source });
}
