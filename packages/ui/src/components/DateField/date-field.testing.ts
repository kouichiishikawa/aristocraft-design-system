/* For the stories of DateField. */
import { userEvent, within } from 'storybook/test';

export { sent } from '../DatePicker/date-picker.testing';

/** The three boxes, in the order of the screen. */
export const boxes = (canvas: HTMLElement, name?: string) =>
  within(within(canvas).getByRole('group', { name: name && new RegExp(`^${name}`) })).getAllByRole<HTMLInputElement>('textbox');
export const texts = (canvas: HTMLElement, name?: string) => boxes(canvas, name).map((input) => input.value);
/** Which of them are red. */
export const red = (canvas: HTMLElement, name?: string) => boxes(canvas, name).map((input) => input.ariaInvalid === 'true');

/** Types the three, from the first box on with Tab between them, and stays in the last. */
export async function write(canvas: HTMLElement, ...typed: [string, string, string]) {
  for (const [i, text] of typed.entries()) {
    const input = boxes(canvas)[i]!;
    await userEvent.clear(input);
    if (text) await userEvent.type(input, text);
  }
}
