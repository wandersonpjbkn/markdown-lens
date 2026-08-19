<script setup lang="ts">
defineProps<{
  title: string;
  detail: string;
}>();

defineEmits<{ retry: [] }>();
</script>

<template>
  <div class="error-panel" role="alert">
    <h2 class="error-panel__title">{{ title }}</h2>
    <p class="error-panel__detail">{{ detail }}</p>
    <button type="button" class="error-panel__action" @click="$emit('retry')">
      Choose another file
    </button>
  </div>
</template>

<style scoped lang="scss">
@use '@/ui/styles/mixins' as *;

.error-panel {
  @include reading-column;

  margin-top: var(--ml-space-12);
  padding: var(--ml-space-6);
  border: 1px solid var(--ml-color-danger-border);
  border-radius: var(--ml-radius-panel);
  background: var(--ml-color-danger-surface);
}

.error-panel__title {
  margin: 0 0 var(--ml-space-2);
  color: var(--ml-color-danger-text);
  font-size: var(--ml-size-text-lg);
}

.error-panel__detail {
  margin: 0 0 var(--ml-space-4);
  color: var(--ml-color-text-primary);
}

.error-panel__action {
  padding: var(--ml-space-2) var(--ml-space-4);
  border: 1px solid var(--ml-color-danger-border);
  border-radius: var(--ml-radius-control);
  background: transparent;
  color: var(--ml-color-danger-text);
  font: inherit;
  cursor: pointer;
}
</style>
