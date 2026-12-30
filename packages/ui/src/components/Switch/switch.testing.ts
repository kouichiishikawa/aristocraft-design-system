/* For the stories of Switch. */
import { expect } from 'storybook/test';

export const thumbOf = (control: HTMLElement) => control.firstElementChild as HTMLElement;
export const rowOf = (control: HTMLElement) => control.closest<HTMLElement>('label')!.parentElement!;
export const textOf = (control: HTMLElement) => control.closest('label')!.firstElementChild as HTMLElement;
export const inputOf = (control: HTMLElement) => control.parentElement!.querySelector('input')!;

/** Track, line and thumb, and whether the thumb has a shadow. */
export function lookOf(control: HTMLElement) {
  const thumb = getComputedStyle(thumbOf(control));
  return [getComputedStyle(control).backgroundColor, getComputedStyle(control, '::before').borderTopColor, thumb.backgroundColor, thumb.boxShadow !== 'none'];
}

/** How far the thumb is from the left, the right, the top and the bottom of the track. */
export function sidesOf(control: HTMLElement) {
  const track = control.getBoundingClientRect(), thumb = thumbOf(control).getBoundingClientRect();
  return [thumb.left - track.left, track.right - thumb.right, thumb.top - track.top, track.bottom - thumb.bottom];
}

/** On or off for screen readers, for the browser and for the eye. All three must agree. */
export async function expectOn(control: HTMLElement, on: boolean) {
  const [left, right] = sidesOf(control) as [number, number];
  const rtl = getComputedStyle(control).direction === 'rtl';
  await expect([control.getAttribute('aria-checked') === 'true', inputOf(control).checked, rtl ? left < right : left > right]).toEqual([on, on, on]);
}

/** Where the text and the switch are in the row, and how large they are. Must not change with the value or the state. */
export function placeOf(control: HTMLElement) {
  const row = rowOf(control).getBoundingClientRect();
  return [textOf(control), control].map((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return [left - row.left, top - row.top, width, height];
  });
}
