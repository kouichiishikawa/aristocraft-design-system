/* Tests only (see vitest.config.ts): keeps the real pointer out of the page. In Chromium on Linux it starts at (0, 0),
   and the element there matches :hover a moment after it is painted, although nobody moved the mouse
   (docs/flaky-tests.md, DEV-1297). Storybook 11 does the same by itself, so remove this file after that upgrade. */
import { beforeEach } from 'vitest';
import { commands } from 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    movePointerOut: () => Promise<void>;
  }
}

// The pointer belongs to the outer page, which lives longer than the iframe of one test file. So does this flag.
const page = window.parent as Window & { pointerIsOut?: boolean };

// Only the real mouse sends trusted events (press.testing.ts). The next story then moves the pointer out again.
for (const type of ['pointerover', 'pointermove']) {
  window.addEventListener(type, (event) => { if (event.isTrusted) page.pointerIsOut = false; }, { capture: true });
}

beforeEach(async () => {
  if (page.pointerIsOut) return;
  await commands.movePointerOut();
  page.pointerIsOut = true;
});
