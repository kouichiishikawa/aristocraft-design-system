/* For the stories of Toast. The toasts are in a portal, outside the canvas. */
import { expect, screen, waitFor, within } from 'storybook/test';
import { settled } from '../Button/press.testing';

export const region = () => screen.getByRole('region', { name: '通知' });
/** From the newest to the oldest, without the ones on their way out. */
export const boxes = () => [...region().querySelectorAll<HTMLElement>('[data-toast]:not([data-ending-style])')];
/** The box around a text. */
export const box = (text: string) => within(region()).getByText(text).closest<HTMLElement>('[data-toast]')!;
/** Shown, and where it stays. */
export async function shown(text: string) {
  const element = await waitFor(() => {
    const found = box(text);
    if (found.hasAttribute('data-starting-style')) throw new Error('It is still on its way in');
    return found;
  });
  await settled(region());
  return element;
}
export const gone = (text: string) => waitFor(() => expect(within(region()).queryByText(text)).toBeNull());
export const buttonIn = (element: HTMLElement, name: string) => within(element).getByRole('button', { name });

export const rect = (element: Element) => element.getBoundingClientRect();
/** What someone sees and presses at the middle of an element. */
export function isOnTop(element: Element) {
  const { left, top, width, height } = rect(element);
  return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
}

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
/** Two frames: React has drawn what the state says. */
export const drawn = async () => { await frame(); await frame(); };

/** Stops the clock while `run` runs. `pass` moves it on. Nothing in `run` may wait for a real timer, as `waitFor` and userEvent do. */
export async function withClock(run: (pass: (ms: number) => Promise<void>) => Promise<void>) {
  const { vi } = await import('vitest');
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  try {
    await run(async (ms) => {
      await drawn();
      vi.advanceTimersByTime(ms);
      await drawn();
    });
  } finally {
    vi.useRealTimers();
  }
}

/** What a screen reader is told: [politely, at once]. */
export const announced = () =>
  ['polite', 'assertive'].map((kind) => [...document.querySelectorAll(`[aria-live=${kind}] > div`)].map((line) => line.textContent!.trim()));
