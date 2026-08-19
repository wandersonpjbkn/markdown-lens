<script setup lang="ts">
defineProps<{
  documentName: string;
  reasons: readonly string[];
}>();

defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>

<template>
  <div class="large-document-notice" role="alert">
    <h2 class="large-document-notice__title">This document may take a moment</h2>

    <p class="large-document-notice__detail">
      <strong>{{ documentName }}</strong> is likely to be slow to render because
      <template v-for="(reason, index) in reasons" :key="reason">
        <template v-if="index > 0"> and </template>{{ reason }}</template
      >.
    </p>

    <p class="large-document-notice__detail">
      You can render it anyway — the page may freeze briefly while it works.
    </p>

    <div class="large-document-notice__actions">
      <button
        type="button"
        class="large-document-notice__action large-document-notice__action--primary"
        @click="$emit('confirm')"
      >
        Render it anyway
      </button>
      <button type="button" class="large-document-notice__action" @click="$emit('cancel')">
        Cancel
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/ui/styles/mixins' as *;

.large-document-notice {
  @include reading-column;

  margin-top: var(--ml-space-12);
  padding: var(--ml-space-6);
  border: 1px solid var(--ml-color-warning-border);
  border-radius: var(--ml-radius-panel);
  background: var(--ml-color-warning-surface);
}

.large-document-notice__title {
  margin: 0 0 var(--ml-space-3);
  color: var(--ml-color-warning-text);
  font-size: var(--ml-size-text-lg);
}

.large-document-notice__detail {
  margin: 0 0 var(--ml-space-3);
}

.large-document-notice__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ml-space-2);
  margin-top: var(--ml-space-4);
}

.large-document-notice__action {
  padding: var(--ml-space-2) var(--ml-space-4);
  border: 1px solid var(--ml-color-border-strong);
  border-radius: var(--ml-radius-control);
  background: transparent;
  color: var(--ml-color-text-primary);
  font: inherit;
  cursor: pointer;
}

.large-document-notice__action--primary {
  border-color: transparent;
  background: var(--ml-color-interactive);
  color: var(--ml-color-text-on-accent);
}
</style>
