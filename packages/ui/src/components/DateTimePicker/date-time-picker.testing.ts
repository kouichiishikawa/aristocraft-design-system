/* For the stories of DateTimePicker: the date is the field of DatePicker, the time is Select. */
import { userEvent, within } from 'storybook/test';

export { closedCalendar, day, openCalendar, sent } from '../DatePicker/date-picker.testing';
export { closed as closedList, open as openList, option, options } from '../Select/select.testing';

const inGroup = (canvas: HTMLElement, group?: string) => within(within(canvas).getByRole('group', { name: group && new RegExp(`^${group}`) }));
export const date = (canvas: HTMLElement, group?: string) => inGroup(canvas, group).getByRole<HTMLInputElement>('textbox');
export const time = (canvas: HTMLElement, group?: string) => inGroup(canvas, group).getByRole<HTMLButtonElement>('combobox');

export async function write(canvas: HTMLElement, text: string) {
  await userEvent.clear(date(canvas));
  if (text) await userEvent.type(date(canvas), text);
  await userEvent.tab();
}
