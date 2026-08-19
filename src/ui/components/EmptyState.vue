<script setup lang="ts">
import type { FileSystemCapability } from '@/domain/ports/file-system.port';

const props = defineProps<{ capability: FileSystemCapability }>();

defineEmits<{
  open: [];
  files: [files: FileList];
}>();

const canUsePicker = props.capability === 'full';
</script>

<template>
  <div class="empty-state">
    <h1 class="empty-state__heading">Open a Markdown document</h1>
    <p class="empty-state__lede">Three ways in. All of them land on the same rendered page.</p>

    <ul class="empty-state__ways">
      <li class="empty-state__way">
        <strong>Choose a file</strong>
        <span>Pick a <code>.md</code> file from your computer.</span>
        <button
          v-if="canUsePicker"
          type="button"
          class="empty-state__action"
          @click="$emit('open')"
        >
          Choose a file
        </button>
        <label v-else class="empty-state__action">
          Choose a file
          <input
            class="empty-state__input"
            type="file"
            accept=".md,.markdown,.mdown,.mkd,text/markdown"
            @change="
              (event) => {
                const input = event.target as HTMLInputElement;
                if (input.files && input.files.length > 0) $emit('files', input.files);
              }
            "
          />
        </label>
      </li>

      <li class="empty-state__way">
        <strong>Drop it here</strong>
        <span>Drag a file anywhere onto this window.</span>
      </li>

      <li class="empty-state__way">
        <strong>Paste it</strong>
        <span>Paste Markdown text to read it as an untitled document.</span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
@use '@/ui/styles/breakpoints' as *;
@use '@/ui/styles/mixins' as *;

.empty-state {
  @include reading-column;

  padding: var(--ml-space-12) var(--ml-space-gutter);
  text-align: center;
}

.empty-state__heading {
  margin: 0 0 var(--ml-space-2);
  font-size: var(--ml-size-text-xl);

  @include from('md') {
    font-size: var(--ml-size-text-2xl);
  }
}

.empty-state__lede {
  margin: 0 0 var(--ml-space-8);
  color: var(--ml-color-text-secondary);
}

.empty-state__ways {
  display: grid;
  gap: var(--ml-space-4);
  margin: 0;
  padding: 0;
  list-style: none;

  @include from('md') {
    grid-template-columns: repeat(3, 1fr);
  }
}

.empty-state__way {
  display: flex;
  flex-direction: column;
  gap: var(--ml-space-2);
  padding: var(--ml-space-6) var(--ml-space-4);
  border: 1px solid var(--ml-color-border);
  border-radius: var(--ml-radius-panel);
  background: var(--ml-color-surface-raised);
  color: var(--ml-color-text-secondary);
  font-size: var(--ml-size-text-sm);
}

.empty-state__action {
  align-self: center;
  margin-top: var(--ml-space-2);
  padding: var(--ml-space-2) var(--ml-space-4);
  border: 0;
  border-radius: var(--ml-radius-control);
  background: var(--ml-color-interactive);
  color: var(--ml-color-text-on-accent);
  font: inherit;
  font-size: var(--ml-size-text-sm);
  cursor: pointer;

  &:hover {
    background: var(--ml-color-interactive-hover);
  }

  &:focus-within {
    @include focus-ring;
  }
}

.empty-state__input {
  @include visually-hidden;
}
</style>
