/* For the stories of Accordion. */
import { expect, waitFor, within } from 'storybook/test';

export const header = (element: HTMLElement, name: string | RegExp) => within(element).getByRole('button', { name });
export const headersOf = (element: HTMLElement) => within(element).getAllByRole('button').filter((one) => one.hasAttribute('aria-expanded'));
/** The content that belongs to a header, open or not. */
export const panelOf = (button: HTMLElement) => button.parentElement!.nextElementSibling as HTMLElement;
export const chevronOf = (button: HTMLElement) => button.lastElementChild as HTMLElement;

/** What is open for a screen reader and for the eye. They must agree. */
export async function expectOpen(element: HTMLElement, names: string[]) {
  await waitFor(async () => {
    const all = headersOf(element), title = (one: HTMLElement) => one.querySelector('[class*="title"]')!.textContent;
    await expect(all.filter((one) => one.getAttribute('aria-expanded') === 'true').map(title)).toEqual(names);
    await expect(all.filter((one) => panelOf(one).offsetHeight > 0).map(title)).toEqual(names);
    await expect(all.filter((one) => !panelOf(one).hidden).map(title)).toEqual(names);
    await expect(all.flatMap((one) => panelOf(one).getAnimations())).toEqual([]);
  });
}

/** Waits for the transition of `property` to start, and stops it at a part of its time (0 to 1). `after`: not this one, but the next. */
export async function holdAt(element: Element, property: string, part: number, after?: Animation) {
  const find = () => element.getAnimations().find((animation) => animation instanceof CSSTransition && animation.transitionProperty === property && animation !== after);
  for (let frames = 0; !find() && frames < 10; frames++) await new Promise(requestAnimationFrame);
  const one = find()!;
  one.pause();
  one.currentTime = Number(one.effect!.getComputedTiming().duration) * part;
  return one;
}

/** Prints to nowhere: the styles of paper while `run` is running. Only in the tests. */
export async function withPrint(run: () => Promise<void>) {
  const { cdp } = await import('vitest/browser');
  const emulate = (media: string) => cdp().send('Emulation.setEmulatedMedia' as never, { media } as never);
  await emulate('print');
  try {
    await run();
  } finally {
    await emulate('');
  }
}
