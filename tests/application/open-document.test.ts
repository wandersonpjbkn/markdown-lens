import { describe, expect, it } from 'vitest';

import { InMemoryFileSystemAdapter } from '@/adapters/in-memory/in-memory-file-system.adapter';
import {
  openDocumentFromPicker,
  openPastedDocument,
  renderOpenedDocument,
} from '@/application/use-cases/open-document';
import { FileNotFoundError } from '@/domain/errors';

function adapterWith(name: string, content: string): InMemoryFileSystemAdapter {
  const adapter = new InMemoryFileSystemAdapter('full');
  adapter.seed(name, content);
  return adapter;
}

describe('openDocumentFromPicker', () => {
  it('renders the picked document', async () => {
    const adapter = adapterWith('notes.md', '# Notes\n\nBody.');
    adapter.queuePick('notes.md');

    const result = await openDocumentFromPicker(adapter);

    expect(result?.document.reference.name).toBe('notes.md');
    expect(result?.rendered.html).toContain('<h1>Notes</h1>');
  });

  it('resolves to undefined when the picker is dismissed', async () => {
    const adapter = adapterWith('notes.md', '# Notes');
    adapter.queuePick(undefined);

    await expect(openDocumentFromPicker(adapter)).resolves.toBeUndefined();
  });

  it('propagates a read failure rather than swallowing it', async () => {
    const adapter = new InMemoryFileSystemAdapter('full');
    adapter.queuePick('absent.md');

    await expect(openDocumentFromPicker(adapter)).rejects.toBeInstanceOf(FileNotFoundError);
  });
});

describe('openPastedDocument', () => {
  it('renders pasted text as an untitled document', () => {
    const result = openPastedDocument('# Pasted', 'paste-1');

    expect(result.document.reference.name).toBe('Untitled');
    expect(result.rendered.html).toContain('<h1>Pasted</h1>');
  });
});

describe('renderOpenedDocument', () => {
  it('reports the byte length of multi-byte content, not the character count', () => {
    const result = renderOpenedDocument({
      reference: { name: 'a.md', id: 'a', origin: null },
      content: 'ação',
    });

    expect(result.document.source).toHaveLength(4);
    expect(result.document.byteLength).toBe(6);
  });

  it('measures how long the pipeline took', () => {
    const result = renderOpenedDocument({
      reference: { name: 'a.md', id: 'a', origin: null },
      content: '# Fast',
    });

    expect(result.renderDurationMs).toBeGreaterThanOrEqual(0);
  });
});
