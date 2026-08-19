import { computed, inject, ref, type ComputedRef, type Ref } from 'vue';

import { assessRenderCost, type RenderCost } from '@/domain/document/render-cost';
import { isDomainError } from '@/domain/errors';
import type { FileSystemCapability, OpenedDocument } from '@/domain/ports/file-system.port';
import { FILE_SYSTEM_PORT } from '@/ui/injection-keys';
import {
  openPastedDocument,
  renderOpenedDocument,
  type RenderedDocument,
} from '@/application/use-cases/open-document';

/** Below this, a spinner reads as a flicker rather than as feedback (SPEC-001). */
const LOADING_INDICATOR_DELAY_MS = 150;

export interface SessionError {
  readonly title: string;
  readonly detail: string;
}

export type SessionState =
  | { readonly status: 'empty' }
  | { readonly status: 'loading' }
  | { readonly status: 'confirming'; readonly opened: OpenedDocument; readonly cost: RenderCost }
  | { readonly status: 'ready'; readonly rendered: RenderedDocument }
  | { readonly status: 'failed'; readonly error: SessionError };

export interface DocumentSession {
  readonly state: Ref<SessionState>;
  readonly capability: FileSystemCapability;
  readonly title: ComputedRef<string>;
  openFromPicker: () => Promise<void>;
  openFile: (file: File) => Promise<void>;
  openPastedText: (source: string) => void;
  confirmPending: () => void;
  dismiss: () => void;
}

/**
 * The one container concern in Phase 1: it holds session state and talks to the
 * port. Every component below it is presentational.
 */
export function useDocumentSession(): DocumentSession {
  const fileSystem = inject(FILE_SYSTEM_PORT);
  if (fileSystem === undefined) {
    throw new Error('FileSystemPort was not provided. Check the composition root.');
  }

  const state = ref<SessionState>({ status: 'empty' });
  let loadingTimer: ReturnType<typeof setTimeout> | undefined;
  let pasteCounter = 0;

  const beginLoading = (): void => {
    loadingTimer = setTimeout(() => {
      state.value = { status: 'loading' };
    }, LOADING_INDICATOR_DELAY_MS);
  };

  const endLoading = (): void => {
    if (loadingTimer !== undefined) clearTimeout(loadingTimer);
    loadingTimer = undefined;
  };

  const present = (opened: OpenedDocument): void => {
    const cost = assessRenderCost(opened.content);
    state.value =
      cost.level === 'slow'
        ? { status: 'confirming', opened, cost }
        : { status: 'ready', rendered: renderOpenedDocument(opened) };
  };

  const fail = (cause: unknown): void => {
    state.value = { status: 'failed', error: describe(cause) };
  };

  const openFromPicker = async (): Promise<void> => {
    beginLoading();
    try {
      const opened = await fileSystem.openDocument();
      if (opened === undefined) {
        // Dismissing the picker is a decision, not a failure. Leave the view be.
        if (state.value.status === 'loading') state.value = { status: 'empty' };
        return;
      }
      present(opened);
    } catch (cause) {
      fail(cause);
    } finally {
      endLoading();
    }
  };

  const openFile = async (file: File): Promise<void> => {
    beginLoading();
    try {
      // Reading the File into bytes happens here, in ui/, because the port is
      // deliberately free of DOM types.
      present(await fileSystem.adoptContent(file.name, await file.arrayBuffer()));
    } catch (cause) {
      fail(cause);
    } finally {
      endLoading();
    }
  };

  const openPastedText = (source: string): void => {
    const cost = assessRenderCost(source);
    pasteCounter += 1;
    const id = `paste-${String(pasteCounter)}`;

    state.value =
      cost.level === 'slow'
        ? {
            status: 'confirming',
            opened: { reference: pastedReference(id), content: source },
            cost,
          }
        : { status: 'ready', rendered: openPastedDocument(source, id) };
  };

  const confirmPending = (): void => {
    const current = state.value;
    if (current.status !== 'confirming') return;
    state.value = { status: 'ready', rendered: renderOpenedDocument(current.opened) };
  };

  const dismiss = (): void => {
    endLoading();
    state.value = { status: 'empty' };
  };

  const title = computed(() => {
    const current = state.value;
    if (current.status === 'ready') return current.rendered.document.reference.name;
    if (current.status === 'confirming') return current.opened.reference.name;
    return 'markdown-lens';
  });

  return {
    state,
    capability: fileSystem.capability,
    title,
    openFromPicker,
    openFile,
    openPastedText,
    confirmPending,
    dismiss,
  };
}

function pastedReference(id: string): OpenedDocument['reference'] {
  return { name: 'Untitled', id, origin: null };
}

/**
 * Turns any thrown value into something a reader can act on.
 * A raw exception message is never shown (code-standards.md, Errors).
 */
function describe(cause: unknown): SessionError {
  if (isDomainError(cause)) {
    switch (cause.code) {
      case 'FILE_NOT_FOUND':
        return {
          title: 'That document could not be opened',
          detail: 'It may have been moved, renamed, or deleted. Try choosing it again.',
        };
      case 'PERMISSION_DENIED':
        return {
          title: 'Access was denied',
          detail:
            'The browser refused access to that file. Try opening it again and granting access.',
        };
      case 'UNSUPPORTED_ENCODING':
        return {
          title: 'That file is not a text document',
          detail:
            'markdown-lens reads UTF-8 text. This file appears to be binary or in another encoding.',
        };
      case 'CAPABILITY_UNAVAILABLE':
        return {
          title: 'This browser cannot do that',
          detail: 'Your browser does not support this action. Reading a document still works.',
        };
      default:
        break;
    }
  }

  return {
    title: 'Something went wrong',
    detail: 'The document could not be opened. Try again, or choose a different file.',
  };
}
