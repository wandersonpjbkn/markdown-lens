import { describe, expect, it } from 'vitest';

import type { FileSystemPort } from '../file-system.port';
import { createFileReference } from '../../document/file-reference';
import { CapabilityUnavailableError, FileNotFoundError } from '../../errors';

export interface ContractHarness {
  /** A freshly constructed adapter. */
  readonly adapter: FileSystemPort;
  /** Puts content where `reference` will find it. */
  seed(
    name: string,
    content: string,
  ): Promise<{ reference: ReturnType<typeof createFileReference> }>;
}

/**
 * The FileSystemPort contract, executed against every implementation.
 *
 * This is what makes the Liskov guarantee in CLAUDE.md §4 enforceable rather
 * than merely stated: a divergence between adapters fails the build.
 */
export function describeFileSystemContract(
  name: string,
  createHarness: () => Promise<ContractHarness>,
): void {
  describe(`FileSystemPort contract: ${name}`, () => {
    it('declares a capability that does not change', async () => {
      const { adapter } = await createHarness();
      const first = adapter.capability;
      await Promise.resolve();
      expect(adapter.capability).toBe(first);
      expect(['full', 'readOnly', 'unsupported']).toContain(first);
    });

    it('rejects with FileNotFoundError for a reference that does not resolve', async () => {
      const { adapter } = await createHarness();
      const missing = createFileReference('missing.md', 'missing', { kind: 'absent' });
      await expect(adapter.readTextFile(missing)).rejects.toBeInstanceOf(FileNotFoundError);
    });

    it('round-trips UTF-8 content including multi-byte characters', async () => {
      const harness = await createHarness();
      const content = '# Título\n\nAcentuação, 中文, emoji 🚀, and math ∑.';
      const { reference } = await harness.seed('utf8.md', content);
      await expect(harness.adapter.readTextFile(reference)).resolves.toBe(content);
    });

    it('strips a leading byte order mark', async () => {
      const harness = await createHarness();
      const { reference } = await harness.seed('bom.md', '﻿# Heading');
      await expect(harness.adapter.readTextFile(reference)).resolves.toBe('# Heading');
    });

    it('preserves an empty document as an empty string', async () => {
      const harness = await createHarness();
      const { reference } = await harness.seed('empty.md', '');
      await expect(harness.adapter.readTextFile(reference)).resolves.toBe('');
    });

    it('rejects a write with CapabilityUnavailableError unless capability is full', async () => {
      const harness = await createHarness();
      const { reference } = await harness.seed('doc.md', 'original');

      if (harness.adapter.capability === 'full') {
        await harness.adapter.writeTextFile(reference, 'updated');
        await expect(harness.adapter.readTextFile(reference)).resolves.toBe('updated');
      } else {
        await expect(harness.adapter.writeTextFile(reference, 'updated')).rejects.toBeInstanceOf(
          CapabilityUnavailableError,
        );
        // The contract says a refused write leaves the previous content intact.
        await expect(harness.adapter.readTextFile(reference)).resolves.toBe('original');
      }
    });

    it('adopts content handed over directly, decoding it as UTF-8', async () => {
      const { adapter } = await createHarness();
      const bytes = new TextEncoder().encode('# Adopted\n\nAcentuação.').buffer;

      const opened = await adapter.adoptContent('adopted.md', bytes);

      expect(opened.reference.name).toBe('adopted.md');
      expect(opened.content).toBe('# Adopted\n\nAcentuação.');
    });

    it('strips a byte order mark from adopted content too', async () => {
      const { adapter } = await createHarness();
      const bytes = new TextEncoder().encode('\ufeff# Heading').buffer;

      await expect(adapter.adoptContent('bom.md', bytes)).resolves.toMatchObject({
        content: '# Heading',
      });
    });

    it('returns an unsubscribe that is safe to call twice', async () => {
      const harness = await createHarness();
      const { reference } = await harness.seed('watched.md', 'body');
      const unsubscribe = harness.adapter.watch(reference, () => undefined);
      expect(() => {
        unsubscribe();
        unsubscribe();
      }).not.toThrow();
    });
  });
}
