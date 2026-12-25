import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';
import viteConfig from './vite.config.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** For src/pointer.testing.ts. */
const movePointerOut: BrowserCommand<[]> = ({ page }) => page.mouse.move(-1000, -1000);

// Every story is a test: it must render, its `play` must pass, and addon-a11y must report no violations.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
          test: {
            name: 'storybook',
            setupFiles: [path.join(dirname, 'src/pointer.testing.ts')],
            browser: {
              enabled: true,
              provider: playwright({}),
              headless: true,
              instances: [{ browser: 'chromium' }],
              commands: { movePointerOut },
            },
          },
        },
      ],
    },
  }),
);
