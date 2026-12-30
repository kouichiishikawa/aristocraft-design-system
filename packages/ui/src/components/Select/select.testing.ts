/* For the stories of Select. The list is in a portal, outside the canvas. */
import type { ComponentType } from 'react';
import { expect, fireEvent, screen, userEvent, waitFor } from 'storybook/test';
import { Select, type SelectProps } from './Select';

type Args = Omit<SelectProps, 'multiple' | 'value' | 'defaultValue' | 'onValueChange'> & {
  multiple?: boolean;
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
};
/** Select with both forms of the value in one type: Storybook cannot infer the args of a union. */
export const StorySelect = Select as ComponentType<Args>;

export const list = () => screen.findByRole('listbox');
export const options = () => screen.getAllByRole('option');
export const option = (name: string) => screen.getByRole('option', { name });
export const closed = () => waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());

/** Opens the list with a press, and waits until it takes the keys. */
export async function open(field: HTMLElement) {
  await userEvent.click(field);
  const opened = await list();
  await waitFor(() => expect(opened.closest('[data-side]')!.contains(document.activeElement)).toBe(true));
  return opened;
}

/** Moves the mouse onto an option. The move needs a distance: without one it is a list that scrolls under a mouse at rest. */
export async function moveOnto(item: HTMLElement) {
  await userEvent.hover(item);
  fireEvent.pointerMove(item, { movementX: 4 });
}

/** The width and the color of the ring of an option, or null. */
export function ringOf(item: HTMLElement) {
  const { content, borderTopWidth, borderTopColor } = getComputedStyle(item, '::before');
  return content === 'none' ? null : [borderTopWidth, borderTopColor];
}

/** Windows contrast themes. Works only in the tests, like `withReducedMotion`. */
export async function withForcedColors(run: () => Promise<void>) {
  const { cdp } = await import('vitest/browser');
  const emulate = (features: object[]) => cdp().send('Emulation.setEmulatedMedia' as never, { features } as never);
  await emulate([{ name: 'forced-colors', value: 'active' }]);
  try {
    await run();
  } finally {
    await emulate([]);
  }
}

export const highlighted = () => options().find((item) => item.hasAttribute('data-highlighted'))?.textContent ?? null;
export const chosen = () => options().filter((item) => item.getAttribute('aria-selected') === 'true').map((item) => item.textContent);

/** The size of an option, and where its name is in it. Must not change with the choice or the highlight (AC-3 of DEV-1334). */
export function placeOf(item: HTMLElement) {
  const row = item.getBoundingClientRect();
  const { left, top, width, height } = document.getElementById(item.getAttribute('aria-labelledby')!)!.parentElement!.getBoundingClientRect();
  return [row.width, row.height, left - row.left, top - row.top, width, height];
}
