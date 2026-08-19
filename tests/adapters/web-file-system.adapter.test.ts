/** @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';

import { WebFileSystemAdapter } from '@/adapters/web/web-file-system.adapter';
import { CapabilityUnavailableError, UnsupportedEncodingError } from '@/domain/errors';

describe('WebFileSystemAdapter — capability detection (ADR-0006)', () => {
  it('reports full when the File System Access API is present', () => {
    const adapter = new WebFileSystemAdapter({ showOpenFilePicker: () => Promise.resolve([]) });
    expect(adapter.capability).toBe('full');
  });

  it('reports readOnly when the API is absent but files can still be read', () => {
    expect(new WebFileSystemAdapter({}).capability).toBe('readOnly');
  });

  it('refuses to write at readOnly rather than silently downloading a copy', async () => {
    const adapter = new WebFileSystemAdapter({});
    const reference = { name: 'a.md', id: 'a', origin: { file: new File([''], 'a.md') } };
    await expect(adapter.writeTextFile(reference, 'x')).rejects.toBeInstanceOf(
      CapabilityUnavailableError,
    );
  });
});

describe('WebFileSystemAdapter — reading', () => {
  it('adopts a dropped file', async () => {
    const adapter = new WebFileSystemAdapter({});
    const bytes = new TextEncoder().encode('# Dropped').buffer;

    const opened = await adapter.adoptContent('dropped.md', bytes);

    expect(opened.content).toBe('# Dropped');
    expect(opened.reference.name).toBe('dropped.md');
  });

  it('rejects bytes that are not valid UTF-8 instead of returning replacement characters', async () => {
    const adapter = new WebFileSystemAdapter({});
    const invalid = new Uint8Array([0xff, 0xfe, 0x00, 0x9c]).buffer;

    await expect(adapter.adoptContent('binary.md', invalid)).rejects.toBeInstanceOf(
      UnsupportedEncodingError,
    );
  });

  it('treats a dismissed picker as no document, not as an error', async () => {
    const adapter = new WebFileSystemAdapter({
      showOpenFilePicker: () => Promise.reject(new DOMException('cancelled', 'AbortError')),
    });
    await expect(adapter.openDocument()).resolves.toBeUndefined();
  });
});
