import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/**
 * Window-wide drag-and-drop.
 *
 * Counts enter and leave events rather than tracking a single boolean: dragging
 * over a child element fires `dragleave` on the parent, so a naive flag flickers
 * as the pointer crosses element boundaries.
 */
export function useFileDrop(onFile: (file: File) => void): { isDragging: Ref<boolean> } {
  const isDragging = ref(false);
  let depth = 0;

  const onDragEnter = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    depth += 1;
    isDragging.value = true;
  };

  const onDragOver = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
  };

  const onDragLeave = (): void => {
    depth = Math.max(0, depth - 1);
    if (depth === 0) isDragging.value = false;
  };

  const onDrop = (event: DragEvent): void => {
    const file = event.dataTransfer?.files[0];
    depth = 0;
    isDragging.value = false;
    if (file === undefined) return;

    event.preventDefault();
    onFile(file);
  };

  onMounted(() => {
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('dragenter', onDragEnter);
    window.removeEventListener('dragover', onDragOver);
    window.removeEventListener('dragleave', onDragLeave);
    window.removeEventListener('drop', onDrop);
  });

  return { isDragging };
}
