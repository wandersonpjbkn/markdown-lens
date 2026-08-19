<script setup lang="ts">
import { watch } from 'vue';

import AppHeader from '@/ui/components/AppHeader.vue';
import DocumentPreview from '@/ui/components/DocumentPreview.vue';
import DropOverlay from '@/ui/components/DropOverlay.vue';
import EmptyState from '@/ui/components/EmptyState.vue';
import ErrorPanel from '@/ui/components/ErrorPanel.vue';
import LargeDocumentNotice from '@/ui/components/LargeDocumentNotice.vue';
import LoadingIndicator from '@/ui/components/LoadingIndicator.vue';
import { useDocumentSession } from '@/ui/composables/use-document-session';
import { useFileDrop } from '@/ui/composables/use-file-drop';
import { usePaste } from '@/ui/composables/use-paste';
import { useSystemTheme } from '@/ui/composables/use-theme';

const session = useDocumentSession();
const { isDragging } = useFileDrop((file) => void session.openFile(file));

usePaste(session.openPastedText);
useSystemTheme();

watch(session.title, (title) => {
  document.title = title === 'markdown-lens' ? title : `${title} — markdown-lens`;
});

function openFirst(files: FileList): void {
  const file = files.item(0);
  if (file !== null) void session.openFile(file);
}
</script>

<template>
  <div class="app">
    <AppHeader
      :document-title="session.title.value"
      :capability="session.capability"
      :can-close="session.state.value.status !== 'empty'"
      @open="void session.openFromPicker()"
      @close="session.dismiss()"
    />

    <main class="app__main">
      <EmptyState
        v-if="session.state.value.status === 'empty'"
        :capability="session.capability"
        @open="void session.openFromPicker()"
        @files="openFirst"
      />

      <LoadingIndicator
        v-else-if="session.state.value.status === 'loading'"
        label="Opening document"
      />

      <LargeDocumentNotice
        v-else-if="session.state.value.status === 'confirming'"
        :document-name="session.state.value.opened.reference.name"
        :reasons="session.state.value.cost.reasons"
        @confirm="session.confirmPending()"
        @cancel="session.dismiss()"
      />

      <ErrorPanel
        v-else-if="session.state.value.status === 'failed'"
        :title="session.state.value.error.title"
        :detail="session.state.value.error.detail"
        @retry="void session.openFromPicker()"
      />

      <DocumentPreview v-else :html="session.state.value.rendered.rendered.html" />
    </main>

    <DropOverlay :active="isDragging" />
  </div>
</template>

<style scoped lang="scss">
.app {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.app__main {
  flex: 1 1 auto;
  background: var(--ml-color-surface);
}
</style>
