/* For the stories of SegmentedControl. */
import { expect, waitFor, within } from 'storybook/test';

export const radiosOf = (element: HTMLElement) => within(element).getAllByRole('radio');
export const surfaceOf = (radio: HTMLElement) => radio.querySelector<HTMLElement>('[data-surface]')!;

/** The names of the options that are chosen for screen readers, for the browser, and for the eye. All three must agree. */
export async function expectChosen(group: HTMLElement, name: string) {
  const radios = radiosOf(group);
  const nameOf = (radio: HTMLElement) => radio.getAttribute('aria-label') ?? radio.textContent;
  const names = (test: (radio: HTMLElement) => boolean) => radios.filter(test).map(nameOf);
  await expect(names((radio) => radio.getAttribute('aria-checked') === 'true')).toEqual([name]);
  await expect(names((radio) => (radio.nextElementSibling as HTMLInputElement).checked)).toEqual([name]);
  await expect(names((radio) => getComputedStyle(surfaceOf(radio)).visibility === 'visible')).toEqual([name]);
}

/** The surface lies exactly on its option once it has stopped. */
export const expectAtRest = (radio: HTMLElement) =>
  waitFor(async () => {
    await expect(surfaceOf(radio).getAnimations()).toEqual([]);
    await expect(surfaceOf(radio).getBoundingClientRect().toJSON()).toEqual(radio.getBoundingClientRect().toJSON());
  });

/** Stops the slide at its start (0) to its end (1), and says where the surface is. */
export function slideAt(radio: HTMLElement, progress: number) {
  const [animation] = surfaceOf(radio).getAnimations();
  if (!animation) throw new Error('The surface does not slide');
  animation.pause();
  animation.currentTime = Number(animation.effect!.getComputedTiming().duration) * progress;
  return surfaceOf(radio).getBoundingClientRect();
}
