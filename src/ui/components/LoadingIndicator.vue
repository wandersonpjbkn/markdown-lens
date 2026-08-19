<script setup lang="ts">
defineProps<{ label: string }>();
</script>

<template>
  <div class="loading-indicator" role="status" aria-live="polite">
    <span class="loading-indicator__spinner" aria-hidden="true" />
    <span>{{ label }}</span>
  </div>
</template>

<style scoped lang="scss">
.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ml-space-3);
  padding: var(--ml-space-16) var(--ml-space-gutter);
  color: var(--ml-color-text-secondary);
}

.loading-indicator__spinner {
  width: var(--ml-space-4);
  height: var(--ml-space-4);
  border: 2px solid var(--ml-color-border-strong);
  border-top-color: var(--ml-color-interactive);
  border-radius: 50%;
  animation: loading-indicator-spin 0.8s linear infinite;
}

@keyframes loading-indicator-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
