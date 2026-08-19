import { onBeforeUnmount, onMounted } from 'vue';

/**
 * Opens pasted Markdown as an untitled document.
 *
 * Ignores pastes aimed at an editable element, so that Phase 2's editor does
 * not have to fight this listener for the same keystroke.
 */
export function usePaste(onText: (text: string) => void): void {
  const onPaste = (event: ClipboardEvent): void => {
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || isFormField(target))) return;

    const text = event.clipboardData?.getData('text/plain') ?? '';
    if (text.trim().length === 0) return;

    event.preventDefault();
    onText(text);
  };

  onMounted(() => {
    window.addEventListener('paste', onPaste);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('paste', onPaste);
  });
}

function isFormField(element: HTMLElement): boolean {
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName);
}
