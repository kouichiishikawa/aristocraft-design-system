/* For the stories of DatePicker. The calendar is in a portal, outside the canvas. While it is open, the page behind it is
   hidden from screen readers: look up the field before. */
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

export const field = (canvas: HTMLElement, name: string | RegExp = /./) => within(canvas).getByRole<HTMLInputElement>('textbox', { name });
export const opener = (canvas: HTMLElement) => within(canvas).getByRole('button', { name: /カレンダーを開く|日付を変更|Open calendar|Change date/ });
/** The calendar button, the day and the month are native buttons, so a press is a click. */
export const day = (name: string | RegExp) => screen.getByRole('gridcell', { name });
export const heading = () => screen.getByRole('button', { name: /を選ぶ$|choose a (month|day)$/ });

/** Opens the calendar, and waits until a day has the focus and the surface is where it stays. */
export async function openCalendar(canvas: HTMLElement) {
  await userEvent.click(opener(canvas));
  const dialog = await screen.findByRole('dialog');
  await waitFor(() => expect(dialog.contains(document.activeElement) && document.activeElement!.getAttribute('role') === 'gridcell').toBe(true));
  await waitFor(() => expect(dialog.hasAttribute('data-starting-style')).toBe(false));
  return dialog;
}
export const closedCalendar = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

/** The date of the day with the focus, without the name of the weekday. */
export const focused = () => document.activeElement!.querySelector('[class*=visuallyHidden]')?.textContent?.match(/\d+年\d+月\d+日/)?.[0] ?? null;
export const sent = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));

export async function type(input: HTMLInputElement, text: string) {
  await userEvent.clear(input);
  if (text) await userEvent.type(input, text);
  await userEvent.tab(); // leaves the field
}
