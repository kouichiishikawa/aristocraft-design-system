/* Real mouse presses for `play` functions. userEvent of storybook/test only dispatches events, so `:active` never
   matches. This talks to Chromium through Vitest, so it works only in the tests: check `canPress` first. */

/** False in Storybook itself (dev and published). */
export const canPress = import.meta.env.MODE === 'test';

async function send(method: string, params: object) {
  const { cdp } = await import('vitest/browser');
  await cdp().send(method as 'Input.dispatchMouseEvent', params as never);
}

/** Vitest shows the story in an iframe, and the browser counts from the outer page. */
function mouse(type: 'mouseMoved' | 'mousePressed' | 'mouseReleased', x: number, y: number) {
  const frame = window.frameElement?.getBoundingClientRect();
  const ratio = frame ? frame.width / window.innerWidth : 1;
  const button = type === 'mouseMoved' ? 'none' : 'left';
  return send('Input.dispatchMouseEvent', {
    type, button, clickCount: 1, x: (frame?.left ?? 0) + x * ratio, y: (frame?.top ?? 0) + y * ratio,
  });
}

/** Holds the button of the mouse down at a point of the viewport. Returns the release, which also moves the pointer away. */
export async function press(x: number, y: number) {
  await mouse('mouseMoved', x, y);
  await mouse('mousePressed', x, y);
  return async () => {
    await mouse('mouseReleased', x, y);
    await mouse('mouseMoved', window.innerWidth - 1, window.innerHeight - 1);
  };
}

/** Waits until the transitions of the element and its pseudo-elements are over. The Spinner's animation never ends. */
export async function settled(element: HTMLElement) {
  const transitions = element.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSTransition);
  await Promise.allSettled(transitions.map((transition) => transition.finished));
}

export async function withReducedMotion(run: () => Promise<void>) {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  try {
    await run();
  } finally {
    await send('Emulation.setEmulatedMedia', { features: [] });
  }
}
