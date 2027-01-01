/* For the stories of AppointmentPicker. The calendar is the one of DatePicker: see ../DatePicker/date-picker.testing.ts. */
import type { ComponentType } from 'react';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { AppointmentPicker, type AppointmentPickerProps, type AppointmentTime } from './AppointmentPicker';

export { closedCalendar, day, focused, sent } from '../DatePicker/date-picker.testing';
export { button, summary, works } from '../DateRangePicker/date-range-picker.testing';

type Args = Omit<AppointmentPickerProps, 'inline' | 'readOnly' | 'size' | 'onBlur'> & { inline?: boolean; readOnly?: boolean; size?: 'sm' | 'md' | 'lg'; onBlur?: () => void };
/** AppointmentPicker with both of its forms in one type: Storybook cannot infer the args of a union. */
export const StoryPicker = AppointmentPicker as ComponentType<Args>;

export const TIMES: AppointmentTime[] = [
  { time: '10:00', disabled: true }, { time: '10:30' }, { time: '11:00' }, { time: '13:00' }, { time: '13:30' }, { time: '14:00', disabled: true },
];
/** As in Figma: nothing is free on the 16th, and the 18th is being looked up. */
export const timesOf = (date: string) => (date === '2027-01-16' ? [] : date === '2027-01-18' ? null : TIMES);
/** Closed on Sundays, and before the 6th of January. */
export const isClosed = (date: string) => date < '2027-01-06' || new Date(`${date}T00:00Z`).getUTCDay() === 0;

export const field = (canvas: HTMLElement, name: string | RegExp = /./) => within(canvas).getByRole<HTMLButtonElement>('combobox', { name });
export const time = (name: string) => screen.getByRole('radio', { name });
/** What is read aloud below the calendar when the times of a day appear. */
export const news = () => screen.getByRole('grid').closest('fieldset')!.querySelector(':scope > :last-child > [aria-live]')!;

/** Opens the calendar, and waits until a day has the focus and the surface is where it stays. */
export async function openCalendar(canvas: HTMLElement, name?: string) {
  await userEvent.click(field(canvas, name));
  const dialog = await screen.findByRole('dialog');
  await waitFor(() => expect(dialog.contains(document.activeElement) && document.activeElement!.getAttribute('role') === 'gridcell').toBe(true));
  await waitFor(() => expect(dialog.hasAttribute('data-starting-style')).toBe(false));
  return dialog;
}
