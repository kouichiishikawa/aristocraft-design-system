import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  framework: '@storybook/react-vite',
  // One published Storybook for both packages. This config is the only place where ui points at a2ui (ADR 0005 §1).
  stories: ['../src/**/*.stories.@(ts|tsx)', '../../a2ui/src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest', '@storybook/addon-themes'],
});
