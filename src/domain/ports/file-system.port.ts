import type { FileReference } from '../document/file-reference';

/**
 * What the current platform can do with documents.
 *
 * Declared as data rather than discovered by feature detection at call sites,
 * so that the application asks the port what it can do and never asks the
 * browser (ADR-0006).
 */
export type FileSystemCapability =
  /** Can open a document and write back to the file it came from. */
  | 'full'
  /** Can open a document; saving produces a copy, the original is untouched. */
  | 'readOnly'
  /** Cannot reach storage at all; content arrives by paste. */
  | 'unsupported';

export type Unsubscribe = () => void;

/** The bytes and name of a document handed to the application by the platform. */
export interface OpenedDocument {
  readonly reference: FileReference;
  readonly content: string;
}

/**
 * Access to document storage.
 *
 * Contract, binding on every implementation:
 *
 *  - `capability` is fixed at construction and never changes for the lifetime
 *    of the adapter.
 *  - `readTextFile` rejects with `FileNotFoundError` when the reference does
 *    not resolve, and with `PermissionDeniedError` when access is refused.
 *  - `readTextFile` rejects with `UnsupportedEncodingError` when the bytes are
 *    not valid UTF-8. It never returns replacement characters silently.
 *  - Content is always decoded as UTF-8, and a leading byte order mark is
 *    stripped.
 *  - `openDocument` resolves to `undefined` when the user dismisses the picker.
 *    Dismissal is not an error.
 *  - `writeTextFile` rejects with `CapabilityUnavailableError` when
 *    `capability` is not `'full'`. It never silently downloads a copy instead —
 *    the caller decides how to degrade, because only the caller can tell the
 *    user what actually happened.
 *  - `writeTextFile` either fully succeeds or leaves the previous content
 *    intact.
 *  - `watch` returns an `Unsubscribe` that is safe to call more than once, and
 *    resolves to a no-op unsubscribe when the platform cannot watch.
 */
export interface FileSystemPort {
  readonly capability: FileSystemCapability;

  /** Presents the platform's picker. Resolves to `undefined` if dismissed. */
  openDocument(): Promise<OpenedDocument | undefined>;

  /**
   * Adopts content the platform handed over directly — a dropped file, an
   * input element, a launch argument in Phase 3.
   *
   * Takes bytes rather than a platform file object so the port stays free of
   * DOM types. Decoding is the adapter's job, because encoding failures are
   * platform failures.
   */
  adoptContent(name: string, bytes: ArrayBuffer): Promise<OpenedDocument>;

  /** Reads a reference obtained earlier. */
  readTextFile(reference: FileReference): Promise<string>;

  /** Writes back to the original file. Requires `capability === 'full'`. */
  writeTextFile(reference: FileReference, content: string): Promise<void>;

  /** Notifies when the underlying document changes outside the application. */
  watch(reference: FileReference, onChange: () => void): Unsubscribe;
}
