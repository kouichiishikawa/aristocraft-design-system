import { defineConfig } from 'vitest/config';

// Catalog checks that need no browser. The rendering tests are stories (src/*.stories.tsx): they run with the
// other stories in packages/ui, whose Storybook also publishes them.
export default defineConfig({
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
