import { readFileSync } from 'node:fs';
import projects from './src/data/projects.json';

// Pack the first visible rail items so they never wait behind full-size artwork.
const aboveFold = Object.fromEntries(projects.flatMap(project => project.slides.slice(0, 5)
  .map(({thumb}) => [thumb, 'data:image/webp;base64,' + readFileSync('public/' + thumb).toString('base64')])));
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const singleFile = process.env.SINGLE_FILE === '1';

export default defineConfig({
  base: './',
  define: { __RAIL_FIRST__: JSON.stringify(aboveFold) },
  publicDir: 'public',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: singleFile ? { output: { inlineDynamicImports: true } } : undefined
  }
});
