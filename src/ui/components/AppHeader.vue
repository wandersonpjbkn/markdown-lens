<script setup lang="ts">
import type { FileSystemCapability } from '@/domain/ports/file-system.port';

defineProps<{
  documentTitle: string;
  capability: FileSystemCapability;
  canClose: boolean;
}>();

defineEmits<{
  open: [];
  close: [];
}>();
</script>

<template>
  <header class="app-header">
    <p class="app-header__title" :title="documentTitle">{{ documentTitle }}</p>

    <p v-if="capability === 'readOnly'" class="app-header__capability">Read-only in this browser</p>

    <div class="app-header__actions">
      <button type="button" class="app-header__action" @click="$emit('open')">Open</button>
      <button
        v-if="canClose"
        type="button"
        class="app-header__action app-header__action--quiet"
        @click="$emit('close')"
      >
        Close
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
@use '@/ui/styles/breakpoints' as *;

.app-header {
  display: flex;
  align-items: center;
  gap: var(--ml-space-3);
  padding: var(--ml-space-3) var(--ml-space-gutter);
  border-bottom: 1px solid var(--ml-color-border);
  background: var(--ml-color-surface-raised);
}

.app-header__title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  font-size: var(--ml-size-text-sm);
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-header__capability {
  display: none;
  margin: 0;
  padding: var(--ml-space-1) var(--ml-space-2);
  border-radius: var(--ml-radius-control);
  background: var(--ml-color-surface-inset);
  color: var(--ml-color-text-secondary);
  font-size: var(--ml-size-text-xs);

  @include from('sm') {
    display: block;
  }
}

.app-header__actions {
  display: flex;
  flex: 0 0 auto;
  gap: var(--ml-space-2);
}

.app-header__action {
  padding: var(--ml-space-2) var(--ml-space-3);
  border: 1px solid transparent;
  border-radius: var(--ml-radius-control);
  background: var(--ml-color-interactive);
  color: var(--ml-color-text-on-accent);
  font: inherit;
  font-size: var(--ml-size-text-sm);
  cursor: pointer;

  &:hover {
    background: var(--ml-color-interactive-hover);
  }
}

.app-header__action--quiet {
  border-color: var(--ml-color-border-strong);
  background: transparent;
  color: var(--ml-color-text-secondary);

  &:hover {
    background: var(--ml-color-surface-inset);
  }
}
</style>
