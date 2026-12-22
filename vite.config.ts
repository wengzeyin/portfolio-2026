import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const singleFile = process.env.SINGLE_FILE === '1';

export default defineConfig({
  base: './',
  publicDir: 'public',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: singleFile ? { output: { inlineDynamicImports: true } } : undefined
  }
});
