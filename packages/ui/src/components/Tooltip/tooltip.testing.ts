/* For the `play` functions of Tooltip and IconButton. The mouse and the finger are real ones, sent through Vitest, so
   they work only in the tests: check `canPress` (Button/press.testing.ts) first. */
import { screen, userEvent, waitFor } from 'storybook/test';
import { canPress } from '../Button/press.testing';

/** Longer than the 0.6s of the hover, also on a slow machine. A tooltip that comes sooner does not wait for this. */
const timeout = 4000;
const box = (text: string) => screen.queryByText(text, { ignore: '[hidden]' });

export const shown = (text: string) =>
  waitFor(() => {
    const element = box(text);
    // Not on its way in: it is measured where it stays.
    if (!element?.hasAttribute('data-open') || element.hasAttribute('data-starting-style')) throw new Error(`The tooltip "${text}" is not shown`);
    return element;
  }, { timeout });

export const gone = (text: string) =>
  waitFor(() => {
    if (box(text)) throw new Error(`The tooltip "${text}" is still there`);
  }, { timeout });

/** Watches for longer than the delay of the hover. It can only fail when the tooltip really was there. */
export async function neverShown(text: string) {
  for (const end = performance.now() + 900; performance.now() < end; ) {
    if (box(text)) throw new Error(`The tooltip "${text}" appeared`);
    await new Promise(requestAnimationFrame);
  }
}

/** The next element, by the keyboard. After a real mouse, the browser shows the focus only once a real key was pressed. */
export async function tab() {
  if (canPress) {
    const { userEvent: real } = await import('vitest/browser');
    await real.keyboard('{Shift}');
  }
  await userEvent.tab();
}

export async function hover(element: Element) {
  const { userEvent } = await import('vitest/browser');
  await userEvent.hover(element);
}

/** Moves the pointer to a point of the story in small steps, as a hand does. */
export async function moveTo(from: DOMRect, to: DOMRect) {
  const center = (rect: DOMRect) => [rect.left + rect.width / 2, rect.top + rect.height / 2] as const;
  const [[x0, y0], [x1, y1]] = [center(from), center(to)];
  for (let i = 1; i <= 10; i++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', button: 'none', ...outer(x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10) });
}

export async function tap(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [outer(left + width / 2, top + height / 2)] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

/** Vitest shows the story in an iframe, and the browser counts from the outer page. */
function outer(x: number, y: number) {
  const frame = window.frameElement?.getBoundingClientRect();
  const ratio = frame ? frame.width / window.innerWidth : 1;
  return { x: (frame?.left ?? 0) + x * ratio, y: (frame?.top ?? 0) + y * ratio };
}

async function send(method: string, params: object) {
  const { cdp } = await import('vitest/browser');
  await cdp().send(method as 'Input.dispatchMouseEvent', params as never);
}
