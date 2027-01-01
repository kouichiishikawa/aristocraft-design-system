import type { Preview } from '@storybook/react-vite';
import base from '../.storybook/preview';
import { endMotion } from '../src/motion.testing';

/**
 * As in the tests, motion ends at once and the theme is there before the story. Without it `play` reads values on their way,
 * stops in the middle, and the picture shows that. The rest of the test mode needs Vitest, so the mode itself stays off.
 */
const preview: Preview = {
  ...base,
  beforeEach: ({ globals }) => {
    document.documentElement.setAttribute('data-theme', globals.theme || 'light');
    endMotion();
  },
};
export default preview;
