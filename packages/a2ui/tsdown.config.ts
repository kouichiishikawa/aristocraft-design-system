import { defineConfig } from 'tsdown';

// Same library build as packages/ui: ESM + .d.ts, plain CSS merged into dist/styles.css.
// React, A2UI, zod and @aristocraft/ui stay external (dependencies / peerDependencies).
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'browser',
  dts: true,
  clean: true,
  deps: { neverBundle: ['react', 'react-dom', /^react\//] },
  css: { fileName: 'styles.css', modules: { generateScopedName: 'ac-[local]-[hash]' } },
  banner: { js: "'use client';" },
});
