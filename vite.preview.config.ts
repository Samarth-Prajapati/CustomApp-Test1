import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  css: {
    postcss: './postcss.config.cjs',
  },
  build: {
    outDir: '.polaira/preview',
    emptyOutDir: true,
  },
});
