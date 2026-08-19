/** @vitest-environment jsdom */
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import App from '@/ui/App.vue';
import { InMemoryFileSystemAdapter } from '@/adapters/in-memory/in-memory-file-system.adapter';
import { FILE_SYSTEM_PORT } from '@/ui/injection-keys';
import type { FileSystemCapability } from '@/domain/ports/file-system.port';

function mountApp(adapter: InMemoryFileSystemAdapter) {
  return mount(App, { global: { provide: { [FILE_SYSTEM_PORT as symbol]: adapter } } });
}

function adapterWith(name: string, content: string, capability: FileSystemCapability = 'full') {
  const adapter = new InMemoryFileSystemAdapter(capability);
  adapter.seed(name, content);
  adapter.queuePick(name);
  return adapter;
}

describe('App — states', () => {
  it('starts empty, offering all three ways in', () => {
    const wrapper = mountApp(new InMemoryFileSystemAdapter());
    const text = wrapper.text();

    expect(text).toContain('Choose a file');
    expect(text).toContain('Drop it here');
    expect(text).toContain('Paste it');
  });

  it('renders a picked document', async () => {
    const wrapper = mountApp(adapterWith('notes.md', '# Notes\n\nBody text.'));

    await wrapper.find('.app-header__action').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.find('.markdown-body').html()).toContain('<h1>Notes</h1>');
  });

  it('sets the window title from the document name', async () => {
    const wrapper = mountApp(adapterWith('report.md', '# Report'));

    await wrapper.find('.app-header__action').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));
    await wrapper.vm.$nextTick();

    expect(document.title).toBe('report.md — markdown-lens');
  });

  it('shows a readable error instead of an exception message', async () => {
    const adapter = new InMemoryFileSystemAdapter();
    adapter.queuePick('absent.md'); // seeded nowhere
    const wrapper = mountApp(adapter);

    await wrapper.find('.app-header__action').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));

    const alert = wrapper.find('[role="alert"]');
    expect(alert.text()).toContain('That document could not be opened');
    expect(alert.text()).not.toContain('Error:');
  });

  it('warns before rendering a document with too many table rows', async () => {
    const tableHeavy = '| a | b |\n|---|---|\n' + '| 1 | 2 |\n'.repeat(1000);
    const wrapper = mountApp(adapterWith('big.md', tableHeavy));

    await wrapper.find('.app-header__action').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.text()).toContain('This document may take a moment');
    expect(wrapper.text()).toContain('table rows');
    expect(wrapper.find('.markdown-body').exists()).toBe(false);
  });

  it('renders the large document once the reader confirms', async () => {
    const tableHeavy = '| a | b |\n|---|---|\n' + '| 1 | 2 |\n'.repeat(1000);
    const wrapper = mountApp(adapterWith('big.md', tableHeavy));

    await wrapper.find('.app-header__action').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));
    await wrapper.find('.large-document-notice__action--primary').trigger('click');

    expect(wrapper.find('.markdown-body').exists()).toBe(true);
  });

  it('states plainly when the browser is read-only (ADR-0006)', () => {
    const wrapper = mountApp(new InMemoryFileSystemAdapter('readOnly'));
    expect(wrapper.text()).toContain('Read-only in this browser');
  });

  it('never labels a control "Save" at readOnly capability', () => {
    const wrapper = mountApp(new InMemoryFileSystemAdapter('readOnly'));
    expect(wrapper.text()).not.toContain('Save');
  });
});
