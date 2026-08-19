import { createFileReference, type FileReference } from '@/domain/document/file-reference';
import { CapabilityUnavailableError, FileNotFoundError } from '@/domain/errors';
import type {
  FileSystemCapability,
  FileSystemPort,
  OpenedDocument,
  Unsubscribe,
} from '@/domain/ports/file-system.port';

interface InMemoryOrigin {
  readonly key: string;
}

function isInMemoryOrigin(value: unknown): value is InMemoryOrigin {
  return (
    typeof value === 'object' && value !== null && typeof (value as InMemoryOrigin).key === 'string'
  );
}

/**
 * Test double, and the reference implementation of the port contract.
 *
 * Written before the real adapters on purpose: a bad contract is cheapest to
 * discover here (docs/architecture/ports-and-adapters.md §7).
 */
export class InMemoryFileSystemAdapter implements FileSystemPort {
  readonly capability: FileSystemCapability;

  readonly #files = new Map<string, string>();
  readonly #watchers = new Map<string, Set<() => void>>();
  #nextPick: string | undefined;

  constructor(capability: FileSystemCapability = 'full') {
    this.capability = capability;
  }

  /** Seeds a document. Test-only affordance, not part of the port. */
  seed(name: string, content: string): FileReference {
    this.#files.set(name, stripByteOrderMark(content));
    return createFileReference(name, `in-memory:${name}`, { key: name } satisfies InMemoryOrigin);
  }

  /** Arranges what the next `openDocument` call returns. Test-only. */
  queuePick(name: string | undefined): void {
    this.#nextPick = name;
  }

  openDocument(): Promise<OpenedDocument | undefined> {
    const name = this.#nextPick;
    this.#nextPick = undefined;
    if (name === undefined) return Promise.resolve(undefined);

    const content = this.#files.get(name);
    if (content === undefined) return Promise.reject(new FileNotFoundError(name));

    return Promise.resolve({
      reference: createFileReference(name, `in-memory:${name}`, {
        key: name,
      } satisfies InMemoryOrigin),
      content,
    });
  }

  /**
   * Deferred into a promise rather than declared `async`: the contract says a
   * decoding failure REJECTS, and a synchronous throw from a promise-returning
   * method would bypass every caller's error handling.
   */
  adoptContent(name: string, bytes: ArrayBuffer): Promise<OpenedDocument> {
    return Promise.resolve().then(() => {
      const content = stripByteOrderMark(new TextDecoder('utf-8').decode(bytes));
      this.#files.set(name, content);

      return {
        reference: createFileReference(name, `in-memory:${name}`, {
          key: name,
        } satisfies InMemoryOrigin),
        content,
      };
    });
  }

  readTextFile(reference: FileReference): Promise<string> {
    if (!isInMemoryOrigin(reference.origin)) {
      return Promise.reject(new FileNotFoundError(reference.name));
    }
    const content = this.#files.get(reference.origin.key);
    if (content === undefined) return Promise.reject(new FileNotFoundError(reference.name));
    return Promise.resolve(content);
  }

  writeTextFile(reference: FileReference, content: string): Promise<void> {
    if (this.capability !== 'full') {
      return Promise.reject(new CapabilityUnavailableError('write back to the original file'));
    }
    if (!isInMemoryOrigin(reference.origin)) {
      return Promise.reject(new FileNotFoundError(reference.name));
    }
    this.#files.set(reference.origin.key, content);
    this.#notify(reference.origin.key);
    return Promise.resolve();
  }

  watch(reference: FileReference, onChange: () => void): Unsubscribe {
    if (!isInMemoryOrigin(reference.origin)) return () => undefined;

    const key = reference.origin.key;
    const listeners = this.#watchers.get(key) ?? new Set<() => void>();
    listeners.add(onChange);
    this.#watchers.set(key, listeners);

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      listeners.delete(onChange);
    };
  }

  #notify(key: string): void {
    for (const listener of this.#watchers.get(key) ?? []) listener();
  }
}

function stripByteOrderMark(content: string): string {
  return content.startsWith('﻿') ? content.slice(1) : content;
}
