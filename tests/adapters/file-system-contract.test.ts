/**
 * @vitest-environment jsdom
 *
 * The contract suite, run against every implementation. jsdom is needed because
 * the web adapter reads Blobs; the in-memory adapter needs nothing.
 */
import { describeFileSystemContract } from '@/domain/ports/__contracts__/file-system.contract';
import { InMemoryFileSystemAdapter } from '@/adapters/in-memory/in-memory-file-system.adapter';
import { WebFileSystemAdapter } from '@/adapters/web/web-file-system.adapter';
import { createFileReference } from '@/domain/document/file-reference';

describeFileSystemContract('in-memory (full)', () => {
  const adapter = new InMemoryFileSystemAdapter('full');
  return Promise.resolve({
    adapter,
    seed: (name, content) => Promise.resolve({ reference: adapter.seed(name, content) }),
  });
});

describeFileSystemContract('in-memory (readOnly)', () => {
  const adapter = new InMemoryFileSystemAdapter('readOnly');
  return Promise.resolve({
    adapter,
    seed: (name, content) => Promise.resolve({ reference: adapter.seed(name, content) }),
  });
});

describeFileSystemContract('web (readOnly — no File System Access API)', () => {
  const adapter = new WebFileSystemAdapter({});
  return Promise.resolve({
    adapter,
    seed: (name, content) => {
      const file = new File([content], name, { type: 'text/markdown' });
      return Promise.resolve({
        reference: createFileReference(name, `web:${name}`, { file }),
      });
    },
  });
});
