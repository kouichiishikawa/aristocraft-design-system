/* For the stories of Menu. The menu is in a portal, outside the canvas. */
import { expect, screen, userEvent, waitFor } from 'storybook/test';

export const menus = () => screen.queryAllByRole('menu');
export const items = (menu = menus()[0]!) => [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
export function item(name: string) {
  const found = menus().flatMap((menu) => items(menu)).find((each) => nameOf(each) === name);
  if (!found) throw new Error(`no item called ${name}`);
  return found;
}
export const closed = () => waitFor(() => expect(menus()).toHaveLength(0));
/** The name of the item with the focus. Only its name: the description and the keys are not a part of it. */
export const current = () => nameOf(document.activeElement);
export const nameOf = (element: Element | null) => document.getElementById(element?.getAttribute('aria-labelledby') ?? '')?.textContent ?? null;

/** Opens the menu with a press, and waits until it takes the keys. */
export async function open(trigger: HTMLElement) {
  await userEvent.click(trigger);
  const menu = await screen.findByRole('menu');
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  return menu;
}

/** Presses the keys, and waits until the item with this name has the focus. */
export async function go(keys: string, name: string) {
  await userEvent.keyboard(keys);
  await waitFor(() => expect(current()).toBe(name));
}

export const boxOf = (element: Element) => element.getBoundingClientRect();
export const ground = (element: Element) => getComputedStyle(element).backgroundColor;
