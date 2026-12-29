/* For the stories of TextField and TextArea. */
import type { CSSProperties } from 'react';
import { expect } from 'storybook/test';

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
export function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

export const boxOf = (control: HTMLElement) => control.closest<HTMLElement>('[data-shape]')!;

/** The line of the box: width, color. */
export function lineOf(control: HTMLElement) {
  const { borderTopWidth, borderTopColor } = getComputedStyle(boxOf(control), '::before');
  return [borderTopWidth, borderTopColor];
}

/** Where the box and the text are. Must not change with the state (AC-3 of DEV-1214). */
export function placeOf(control: HTMLElement) {
  const numbers = (element: HTMLElement) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return [left, top, width, height];
  };
  const { paddingLeft, paddingTop, borderTopWidth } = getComputedStyle(control);
  return { box: numbers(boxOf(control)), text: numbers(control), inset: [paddingLeft, paddingTop, borderTopWidth] };
}

/** The accessible description, read the way a browser does: the texts of the ids in aria-describedby. */
export function descriptionOf(control: HTMLElement) {
  const ids = control.getAttribute('aria-describedby')?.split(' ') ?? [];
  return ids.map((id) => document.getElementById(id)!.textContent).join(' ');
}

/** The look of each state in the table of docs/components/text-field.md: line, background and text. */
export async function expectStates(canvasElement: HTMLElement, controls: Record<string, HTMLElement>) {
  const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
  const transparent = 'rgba(0, 0, 0, 0)';
  const looks = {
    Default: ['1px', color('border-default'), transparent, color('text-default')],
    Invalid: ['1px', color('border-status-error'), transparent, color('text-default')],
    Disabled: ['1px', color('border-disabled'), color('background-disabled'), color('text-disabled')],
    'Read only': ['1px', transparent, color('background-neutral-subtlest'), color('text-default')],
  };
  for (const [state, look] of Object.entries(looks)) {
    const control = controls[state]!;
    const seen = [...lineOf(control), getComputedStyle(boxOf(control)).backgroundColor, getComputedStyle(control).color];
    await expect([state, ...seen]).toEqual([state, ...look]);
  }
  // Focus: only the line changes, and nothing moves. An error keeps its text below.
  for (const state of ['Default', 'Invalid', 'Read only']) {
    const control = controls[state]!;
    const before = placeOf(control);
    control.focus();
    await expect(control).toHaveFocus();
    await expect(lineOf(control)).toEqual(['2px', color('border-focused')]);
    await expect(getComputedStyle(control).outlineStyle).toBe('none');
    await expect(placeOf(control)).toEqual(before);
    control.blur();
  }
}

/** Text-only zoom to 200%: the font size and the line height double, and nothing else (WCAG 1.4.4). */
export const doubledText = {
  '--ac-font-body-md-font-size': '32px',
  '--ac-font-body-md-line-height': '56px',
} as CSSProperties;
