<script setup lang="ts">
defineProps<{ html: string }>();
</script>

<template>
  <!--
    v-html is safe here and only here: the string comes from the pipeline,
    which sanitises on the tree before stringifying (ADR-0003, ADR-0007).
    Never pass unsanitised content to this component.
  -->
  <article class="document-preview markdown-body" v-html="html" />
</template>

<style scoped lang="scss">
@use '@/ui/styles/breakpoints' as *;
@use '@/ui/styles/mixins' as *;

.document-preview {
  @include reading-column;

  padding: var(--ml-space-6) var(--ml-space-gutter) var(--ml-space-16);

  @include from('md') {
    padding-top: var(--ml-space-8);
  }
}
</style>
