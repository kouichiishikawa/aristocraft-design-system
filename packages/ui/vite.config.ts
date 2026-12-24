import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Used by Storybook (react-vite) and Vitest browser mode. The library itself is built with tsdown.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // The stories in packages/a2ui import @aristocraft/ui. Point it at the source, so Storybook builds without
    // packages/ui/dist (storybook.yml does not build it).
    alias: [{ find: /^@aristocraft\/ui$/, replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)) }],
  },
});
