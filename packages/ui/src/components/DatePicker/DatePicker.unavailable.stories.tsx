import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { closedCalendar, day, field, openCalendar, sent, type } from './date-picker.testing';
import { DatePicker, type DatePickerProps } from './DatePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const TAKEN = '1月15日は選べません。ほかの日付を入力してください。';

/** A day from the app that cannot be chosen is treated like the same day typed. See also Limits. */
const meta = {
  title: 'Components/DatePicker/Unavailable',
  component: DatePicker,
  args: { label: '公開日', name: 'date', today: '2027-01-06', isDateUnavailable: (date) => date === '2027-01-15', onValueChange },
  beforeEach: () => { [onValueChange, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 440 }}><Story /></div>],
  render: (args: DatePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DatePicker {...args} />
      <Button type="submit">送信</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const press = (canvas: HTMLElement, name: string) => userEvent.click(within(canvas).getByRole('button', { name }));
/** The error on the screen. */
const told = (canvas: HTMLElement) => (field(canvas).ariaInvalid ? descriptionOf(field(canvas)) : null);

/** It stops the form. The error waits until the user leaves, and is the one for the same day typed. */
export const Supplied: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await expect([told(canvasElement), input.form!.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input.validationMessage).toBe(TAKEN); // what the browser shows
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TAKEN);
    await expect([values(), sent(input.form!)]).toEqual([[], { date: '2027-01-15' }]); // not taken away
    await type(input, '2027/1/15');
    await expect(told(canvasElement)).toBe(TAKEN);
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月16日/));
    await closedCalendar();
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ date: '2027-01-16' }]]);
  },
};

/** The limits come first, as when typed. */
export const SuppliedOutside: Story = {
  args: { defaultValue: '2027-01-15', max: '2027-01-14' },
  play: async ({ canvasElement }) => {
    await userEvent.type(field(canvasElement), '{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(told(canvasElement)).toBe('2027/01/14以前の日付を入力してください。');
  },
};

/** A day that can be chosen, none, and a field that nobody can correct: as before. */
export const Untouched: Story = {
  render: (args) => (
    <form>
      {[{ value: '2027-01-14' }, { value: '' }, { value: '2027-01-15', readOnly: true }, { value: '2027-01-15', disabled: true }].map(({ value, ...state }, index) => (
        <DatePicker key={index} {...args} {...state} label={`値${index}`} defaultValue={value} />
      ))}
    </form>
  ),
  play: async ({ canvasElement }) => {
    const inputs = within(canvasElement).getAllByRole<HTMLInputElement>('textbox');
    for (const input of inputs) {
      await userEvent.click(input);
      await userEvent.tab();
      await expect([input.checkValidity(), input.ariaInvalid]).toEqual([true, null]);
    }
    await expect([inputs.length, values()]).toEqual([4, []]);
  },
};

const onRender = fn();
/** Gives a new function on every render, as most apps do. */
function WithParent(args: DatePickerProps) {
  const [value, setValue] = useState(args.value ?? '');
  const [taken, setTaken] = useState<string[]>([]);
  const [, again] = useState(0);
  onRender();
  return (
    <form>
      <DatePicker {...args} value={value} isDateUnavailable={(date) => taken.includes(date)} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setTaken(['2027-01-15'])}>15日が埋まる</Button>
      <Button onClick={() => setTaken([])}>全部空く</Button>
      <Button onClick={() => again((n) => n + 1)}>描き直す</Button>
    </form>
  );
}
/** What can be chosen changes later. A value stays, and a typed day that was wrong is read again. */
export const Changes: Story = {
  args: { value: '2027-01-15' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement), form = input.form!;
    await expect(form.checkValidity()).toBe(true);
    await press(canvasElement, '15日が埋まる');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, { date: '2027-01-15' }, []]);
    await userEvent.click(input);
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TAKEN);
    await press(canvasElement, '全部空く');
    await expect([form.checkValidity(), told(canvasElement), values()]).toEqual([true, null, []]);

    await press(canvasElement, '15日が埋まる');
    await type(input, '2027/1/15');
    await expect([told(canvasElement), values()]).toEqual([TAKEN, ['']]);
    onRender.mockClear();
    await press(canvasElement, '描き直す');
    await expect([told(canvasElement), input.value, values(), onRender.mock.calls.length]).toEqual([TAKEN, '2027/01/15', [''], 1]);
    await press(canvasElement, '全部空く');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form), values()]).toEqual([true, { date: '2027-01-15' }, ['', '2027-01-15']]);
  },
};
