/**
 * An opaque handle identifying where a document lives.
 *
 * The shape is deliberately platform-neutral: a path in a native shell, a
 * FileSystemFileHandle in a capable browser, an identifier for a pasted
 * document. Nothing outside an adapter may inspect `origin` (ADR-0004).
 */
export interface FileReference {
  /** Human-readable name, used for window titles and error messages. */
  readonly name: string;
  /** Stable identity within one session. */
  readonly id: string;
  /** Adapter-private payload. Opaque to every other layer. */
  readonly origin: unknown;
}

export function createFileReference(name: string, id: string, origin: unknown): FileReference {
  return Object.freeze({ name, id, origin });
}

/** Reference for a document that was pasted rather than opened from storage. */
export function createUntitledReference(id: string): FileReference {
  return createFileReference('Untitled', id, null);
}
