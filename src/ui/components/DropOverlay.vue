<script setup lang="ts">
defineProps<{ active: boolean }>();
</script>

<template>
  <div v-if="active" class="drop-overlay" aria-hidden="true">
    <p class="drop-overlay__message">Drop the document to open it</p>
  </div>
</template>

<style scoped lang="scss">
.drop-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--ml-layer-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--ml-space-gutter);
  background: var(--ml-color-surface-sunken);
  opacity: 0.96;
}

.drop-overlay__message {
  margin: 0;
  padding: var(--ml-space-8) var(--ml-space-12);
  border: 2px dashed var(--ml-color-interactive);
  border-radius: var(--ml-radius-lg);
  color: var(--ml-color-text-primary);
  font-size: var(--ml-size-text-lg);
  text-align: center;
}
</style>
