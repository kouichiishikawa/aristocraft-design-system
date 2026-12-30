/* For the stories of Tabs. The slide itself is measured with SegmentedControl/segmented.testing.ts: it is the same one. */
import { expect, waitFor, within } from 'storybook/test';
import { surfaceOf } from '../SegmentedControl/segmented.testing';

export const tab = (element: HTMLElement, name: string) => within(element).getByRole('tab', { name });
export const tabsOf = (element: HTMLElement) => within(element).getAllByRole('tab');
export const scrollerOf = (element: HTMLElement) => within(element).getByRole('tablist').parentElement!;

/** The tab that is chosen for screen readers and for the eye, and the content that is shown. They must agree. */
export async function expectShown(element: HTMLElement, name: string, content: string) {
  const names = (test: (one: HTMLElement) => boolean) => tabsOf(element).filter(test).map((one) => one.getAttribute('aria-label') ?? one.textContent);
  await expect(names((one) => one.getAttribute('aria-selected') === 'true')).toEqual([name]);
  await expect(names((one) => getComputedStyle(surfaceOf(one)).visibility === 'visible')).toEqual([name]);
  const panel = within(element).getByRole('tabpanel'); // throws when two are shown
  await expect(panel).toHaveTextContent(content);
  await expect(panel).toHaveAccessibleName(name);
}

/** Whether each end of the row is faded: [left, right]. Read from the mask, which is what is seen. */
export function fades(element: HTMLElement) {
  const mask = getComputedStyle(scrollerOf(element)).maskImage;
  if (mask === 'none') return [false, false];
  const colors = mask.match(/rgba?\([^)]*\)/g)!;
  return [colors[0]!, colors.at(-1)!].map((color) => color === 'rgba(0, 0, 0, 0)');
}

/** The whole tab, with its focus ring, is in the part of the row that is not faded. Positions of a scroll are whole pixels. */
export const expectClear = (element: HTMLElement, one: HTMLElement) =>
  waitFor(async () => {
    const box = scrollerOf(element).getBoundingClientRect();
    const { left, right } = one.getBoundingClientRect();
    const [fadeLeft, fadeRight] = fades(element);
    await expect(left - box.left).toBeGreaterThanOrEqual(fadeLeft ? 31 : 3.5);
    await expect(box.right - right).toBeGreaterThanOrEqual(fadeRight ? 31 : 3.5);
  });
