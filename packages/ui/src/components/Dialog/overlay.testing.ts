/* For the stories of Dialog and Drawer. They are in a portal, outside the canvas. The mouse, the finger and the keys are real
   ones, sent through Vitest, so they work only in the tests: check `canPress` (Button/press.testing.ts) first. */
import { expect, screen, waitFor } from 'storybook/test';

export const surface = (role: 'dialog' | 'alertdialog' = 'dialog') => screen.getByRole(role);

/** Open, and where it stays. */
export const opened = (role: 'dialog' | 'alertdialog' = 'dialog') =>
  waitFor(() => {
    const element = surface(role);
    if (element.hasAttribute('data-starting-style')) throw new Error('It is still on its way in');
    return element;
  });
export const closed = () => waitFor(() => expect(document.querySelector('[role=dialog], [role=alertdialog]')).toBeNull());

/** Real keys, such as `{Tab}` or `{Shift>}{Tab}{/Shift}`. */
export async function keys(text: string) {
  const { userEvent } = await import('vitest/browser');
  await userEvent.keyboard(text);
}

/** Vitest shows the story in an iframe, and the browser counts from the outer page. */
function outer([x, y]: Point) {
  const frame = window.frameElement?.getBoundingClientRect();
  const ratio = frame ? frame.width / window.innerWidth : 1;
  return { x: (frame?.left ?? 0) + x * ratio, y: (frame?.top ?? 0) + y * ratio };
}
type Point = readonly [x: number, y: number];

async function send(method: string, params: object) {
  const { cdp } = await import('vitest/browser');
  await cdp().send(method as 'Input.dispatchTouchEvent', params as never);
}

/** A finger from one point to another. `ms` is the time between two moves: it is sent with them, so a slow machine does not
    make a fast swipe slow. `at` runs before the finger lets go. */
export async function swipe(from: Point, to: Point, { steps = 10, ms = 16, at }: { steps?: number; ms?: number; at?: () => Promise<void> } = {}) {
  let timestamp = Date.now() / 1000;
  const touch = (type: string, ...points: Point[]) => {
    timestamp += ms / 1000;
    return send('Input.dispatchTouchEvent', { type, timestamp, touchPoints: points.map(outer) });
  };
  await touch('touchStart', from);
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]);
  }
  await at?.();
  await touch('touchEnd');
}

/** The same with the left button of the mouse. */
export async function drag(from: Point, to: Point, { steps = 10, ms = 16 } = {}) {
  let timestamp = Date.now() / 1000;
  const mouse = (type: string, point: Point, buttons: number) => {
    timestamp += ms / 1000;
    return send('Input.dispatchMouseEvent', { type, timestamp, ...outer(point), button: 'left', buttons, clickCount: 1 });
  };
  await mouse('mousePressed', from, 1);
  for (let i = 1; i <= steps; i++) await mouse('mouseMoved', [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps], 1);
  await mouse('mouseReleased', to, 0);
}

/** Runs with the browser set to forced colors or to less motion. */
export async function withMedia(name: 'forced-colors' | 'prefers-reduced-motion', value: string, run: () => Promise<void>) {
  await send('Emulation.setEmulatedMedia', { features: [{ name, value }] });
  try {
    await run();
  } finally {
    await send('Emulation.setEmulatedMedia', { features: [] });
  }
}

/** Sets the size of the story, and gives the old one back. */
export async function withScreen(width: number, height: number, run: () => Promise<void>) {
  const { page } = await import('vitest/browser');
  const [oldWidth, oldHeight] = [window.innerWidth, window.innerHeight];
  await page.viewport(width, height);
  try {
    await run();
  } finally {
    await page.viewport(oldWidth, oldHeight);
  }
}

export const middle = (element: Element): Point => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
};
