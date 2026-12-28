/* For the stories of Checkbox and Radio. */
import { expect, userEvent } from 'storybook/test';
import { canPress, press } from '../Button/press.testing';
import { tokenColor } from '../TextField/field.testing';

export const TRANSPARENT = 'rgba(0, 0, 0, 0)';
export const rowOf = (control: HTMLElement) => control.closest<HTMLElement>('label')!.parentElement!;
export const textOf = (control: HTMLElement) => control.closest('label')!.lastElementChild as HTMLElement;
export const inputOf = (control: HTMLElement) => control.parentElement!.querySelector('input')!;

/** Ground, line and mark. The mark is `none` when none is shown. */
export function lookOf(control: HTMLElement) {
  const { backgroundColor, borderTopColor, color } = getComputedStyle(control);
  const mark = [...control.children].some((child) => getComputedStyle(child).display !== 'none');
  return [backgroundColor, borderTopColor, mark ? color : 'none'];
}

/** The red line around a chosen one, as [color, how far from the box, width]. */
export function ringOf(control: HTMLElement) {
  const { content, outlineColor, top, outlineWidth } = getComputedStyle(control, '::after');
  if (content === 'none') return null;
  return [outlineColor, -parseFloat(top) - parseFloat(getComputedStyle(control).borderTopWidth), outlineWidth];
}

/** Where the text is in the row, and how large both are. Must not change with the value or the state (AC-4 of DEV-1327). */
export function placeOf(control: HTMLElement) {
  const row = rowOf(control).getBoundingClientRect();
  const parts = [control, textOf(control)].map((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return [left - row.left, top - row.top, width, height];
  });
  return [...parts, [row.width, row.height]];
}

/** The table of states in docs/components/checkbox.md. `on` is false for the options that are not chosen. */
export async function expectStates(canvasElement: HTMLElement, controls: Record<string, HTMLElement>, on: boolean) {
  const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
  const blue = [color('background-brand-bold'), TRANSPARENT, color('icon-inverse')];
  const looks: Record<string, string[]> = {
    Default: on ? blue : [TRANSPARENT, color('border-default'), 'none'],
    Invalid: on ? blue : [TRANSPARENT, color('border-status-error'), 'none'],
    Disabled: [color('background-disabled'), color('border-disabled'), on ? color('icon-disabled') : 'none'],
    'Read only': [color('background-neutral-subtlest'), on ? TRANSPARENT : color('border-default'), on ? color('icon-default') : 'none'],
  };
  for (const [state, look] of Object.entries(looks)) {
    const control = controls[state]!;
    await expect([state, ...lookOf(control)]).toEqual([state, ...look]);
    await expect([state, ringOf(control)]).toEqual([state, on && state === 'Invalid' ? [color('border-status-error'), 0, '1px'] : null]);
    await expect([state, getComputedStyle(textOf(control)).color]).toEqual([state, color(state === 'Disabled' ? 'text-disabled' : 'text-default')]);
  }
}

/** A real mouse on the text, far from the box: hovered, pressed, and then the choice has changed. */
export async function expectPressOnText(canvasElement: HTMLElement, control: HTMLElement, ground: 'neutral-subtle' | 'brand-bold') {
  if (!canPress) return;
  const text = textOf(control).getBoundingClientRect(), before = control.getAttribute('aria-checked');
  const release = await press(text.right - 4, text.top + text.height / 2);
  await expect(getComputedStyle(control).backgroundColor).toBe(tokenColor(canvasElement, `--ac-color-background-${ground}-pressed`));
  await release();
  await expect(control.getAttribute('aria-checked')).not.toBe(before);
  // Pressed with the mouse: no Focus Ring.
  await expect(control).toHaveFocus();
  await expect(getComputedStyle(control).outlineStyle).toBe('none');
}

/** The option that a press at this point goes to. */
export const optionAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('label')?.textContent ?? null;

/** Rows share the gap between them: no dead space, and no row takes from its neighbor. */
export async function expectSharedGap(controls: HTMLElement[]) {
  for (const [i, control] of controls.slice(0, -1).entries()) {
    const label = control.closest('label')!, next = controls[i + 1]!.closest('label')!;
    const x = label.getBoundingClientRect().left + 4, bottom = label.getBoundingClientRect().bottom, top = next.getBoundingClientRect().top;
    const middle = (bottom + top) / 2;
    await expect(top - bottom).toBe(12);
    await expect([optionAt(x, middle - 1), optionAt(x, middle + 1)]).toEqual([label.textContent, next.textContent]);
  }
}

export const formValues = (form: HTMLFormElement) => [...new FormData(form)].map(([key, value]) => `${key}=${String(value)}`);

/** Presses a button with the real mouse. For a reset the order matters: only then does React render before the browser resets. */
export async function pressReally(button: HTMLElement) {
  if (!canPress) return userEvent.click(button);
  button.scrollIntoView({ block: 'nearest' });
  const { left, top, width, height } = button.getBoundingClientRect();
  await (await press(left + width / 2, top + height / 2))();
}
