import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  // GitHub Pages serves from a repository subpath; local and preview builds
  // serve from the root. Set by the deploy workflow.
  base: process.env['BASE_PATH'] ?? '/',
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    // Reported in the bundle budget check; see scripts/check-bundle-budget.mjs.
    reportCompressedSize: true,
  },
});
