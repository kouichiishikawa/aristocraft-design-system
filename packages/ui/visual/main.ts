import { defineMain } from '@storybook/react-vite/node';
import base from '../.storybook/main.ts';

/**
 * The published Storybook with the preview beside this file. This folder has to stay next to `.storybook`:
 * the paths to the stories are the same from both, and Vite's config is looked up one level above.
 */
export default defineMain(base);
