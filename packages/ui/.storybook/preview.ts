import type { Preview } from '@storybook/react-vite';
import { withThemeByDataAttribute } from '@storybook/addon-themes';
import '@aristocraft/fonts/inter-display.css';
import '@aristocraft/tokens/css';
import './preview.css';
import { endMotion } from '../src/motion.testing';

const defaultTheme = 'light';
const attributeName = 'data-theme';

const preview: Preview = {
  parameters: {
    // Fail a story's test on any axe violation (WCAG 2.2 AA is the project's bar).
    a11y: { test: 'error' },
    backgrounds: { disable: true },
    controls: { matchers: { color: /(background|color)$/i } },
  },
  // Tests only: set the theme before the story renders. The decorator below sets it after, so on a slow machine a
  // frame can fall in between: the component is painted in the previous theme, and `play` reads the first value of
  // its color transition. For the same reason, states changed by `play` do not animate (see endMotion). The published
  // Storybook keeps the decorator's timing and the motion.
  beforeEach: ({ globals }) => {
    // Vitest's default mode. `import.meta.env.VITEST` is undefined in the browser.
    if (import.meta.env.MODE !== 'test') return;
    document.documentElement.setAttribute(attributeName, globals.theme || defaultTheme);
    endMotion();
  },
  decorators: [
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme,
      attributeName,
    }),
  ],
};

export default preview;
