import { createFileReference, type FileReference } from '@/domain/document/file-reference';
import {
  CapabilityUnavailableError,
  FileNotFoundError,
  PermissionDeniedError,
  UnsupportedEncodingError,
} from '@/domain/errors';
import type {
  FileSystemCapability,
  FileSystemPort,
  OpenedDocument,
  Unsubscribe,
} from '@/domain/ports/file-system.port';

/** The subset of the File System Access API this adapter uses. */
interface FileSystemFileHandleLike {
  readonly name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }>;
}

interface WebOrigin {
  readonly handle?: FileSystemFileHandleLike;
  readonly file?: File;
}

interface FilePickerWindow {
  showOpenFilePicker?: (options?: unknown) => Promise<FileSystemFileHandleLike[]>;
}

const MARKDOWN_ACCEPT = {
  description: 'Markdown documents',
  accept: { 'text/markdown': ['.md', '.markdown', '.mdown', '.mkd'] },
};

/**
 * Browser implementation.
 *
 * Capability is detected once, at construction, and exposed as data. Nothing
 * downstream performs its own feature detection (ADR-0006).
 */
export class WebFileSystemAdapter implements FileSystemPort {
  readonly capability: FileSystemCapability;

  readonly #picker: FilePickerWindow['showOpenFilePicker'];

  constructor(host: FilePickerWindow = window as FilePickerWindow) {
    this.#picker = host.showOpenFilePicker?.bind(host);
    this.capability = this.#picker !== undefined ? 'full' : detectFallbackCapability();
  }

  async openDocument(): Promise<OpenedDocument | undefined> {
    if (this.#picker === undefined) {
      throw new CapabilityUnavailableError('open a file with the system picker');
    }

    let handle: FileSystemFileHandleLike;
    try {
      const picked = await this.#picker({ types: [MARKDOWN_ACCEPT], multiple: false });
      const first = picked[0];
      if (first === undefined) return undefined;
      handle = first;
    } catch (cause) {
      // Dismissing the picker is not an error; it is a decision.
      if (isAbortError(cause)) return undefined;
      throw toDomainError(cause, 'the selected document');
    }

    const file = await handle.getFile();
    return {
      reference: createFileReference(handle.name, `web:${handle.name}`, {
        handle,
        file,
      } satisfies WebOrigin),
      content: await decodeUtf8(file, handle.name),
    };
  }

  /** Adopts a file the platform handed us directly, by drop or by input element. */
  async adoptFile(file: File): Promise<OpenedDocument> {
    return {
      reference: createFileReference(file.name, `web:${file.name}:${String(file.lastModified)}`, {
        file,
      } satisfies WebOrigin),
      content: await decodeUtf8(file, file.name),
    };
  }

  async readTextFile(reference: FileReference): Promise<string> {
    const origin = reference.origin as WebOrigin | null;

    if (origin?.handle !== undefined) {
      try {
        return await decodeUtf8(await origin.handle.getFile(), reference.name);
      } catch (cause) {
        throw toDomainError(cause, reference.name);
      }
    }

    if (origin?.file !== undefined) return decodeUtf8(origin.file, reference.name);

    throw new FileNotFoundError(reference.name);
  }

  async writeTextFile(reference: FileReference, content: string): Promise<void> {
    if (this.capability !== 'full') {
      throw new CapabilityUnavailableError('write back to the original file');
    }

    const origin = reference.origin as WebOrigin | null;
    if (origin?.handle === undefined) throw new FileNotFoundError(reference.name);

    try {
      const writable = await origin.handle.createWritable();
      await writable.write(content);
      await writable.close();
    } catch (cause) {
      throw toDomainError(cause, reference.name);
    }
  }

  watch(_reference: FileReference, _onChange: () => void): Unsubscribe {
    // No browser API observes a file for changes. The contract permits a no-op,
    // and returning one honestly is better than polling behind the caller's back.
    return () => undefined;
  }
}

function detectFallbackCapability(): FileSystemCapability {
  const canReadFiles = typeof FileReader !== 'undefined' && typeof File !== 'undefined';
  return canReadFiles ? 'readOnly' : 'unsupported';
}

async function decodeUtf8(file: Blob, name: string): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    return text.startsWith('﻿') ? text.slice(1) : text;
  } catch (cause) {
    throw new UnsupportedEncodingError(name, { cause });
  }
}

function isAbortError(cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === 'AbortError';
}

function toDomainError(cause: unknown, name: string): Error {
  if (cause instanceof DOMException) {
    if (cause.name === 'NotAllowedError' || cause.name === 'SecurityError') {
      return new PermissionDeniedError(name, { cause });
    }
    if (cause.name === 'NotFoundError') return new FileNotFoundError(name, { cause });
  }
  return new FileNotFoundError(name, { cause });
}
