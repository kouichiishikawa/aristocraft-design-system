/* For the stories of DateRangePicker. The calendar is the one of DatePicker: see ../DatePicker/date-picker.testing.ts. */
import { screen, within } from 'storybook/test';

export { day, focused, heading, openCalendar, opener, sent } from '../DatePicker/date-picker.testing';

const input = (canvas: HTMLElement, group: string | undefined, name: RegExp) =>
  within(group ? within(canvas).getByRole('group', { name: new RegExp(`^${group}`) }) : canvas).getByRole<HTMLInputElement>('textbox', { name });
export const start = (canvas: HTMLElement, group?: string) => input(canvas, group, /始まり$|start$/);
export const end = (canvas: HTMLElement, group?: string) => input(canvas, group, /終わり$|end$/);

/** What is chosen, below the calendar. */
export const summary = () => screen.getByRole('dialog').querySelector<HTMLElement>('p[aria-live]')!;
export const button = (name: string) => screen.getByRole('button', { name });
/** `button` keeps the focus when it stops working, so it has no `disabled`. */
export const works = (name: string) => button(name).getAttribute('aria-disabled') !== 'true';

/** The bands on the screen, one for each week, with their two ends. */
export const bands = () =>
  [...screen.getByRole('grid').querySelectorAll<HTMLElement>('[style*="--from"]')].map((element) => {
    const { left, right, top, height } = element.getBoundingClientRect();
    return { element, left, right, top, height, ends: `${element.dataset.start} ${element.dataset.end}` };
  });
