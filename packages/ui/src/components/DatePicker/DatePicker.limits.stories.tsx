import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { closedCalendar, field, openCalendar, sent, type } from './date-picker.testing';
import { DatePicker, type DatePickerProps } from './DatePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const TOO_LATE = '2027/01/20以前の日付を入力してください。', TOO_EARLY = '2027/01/10以降の日付を入力してください。';

/** A day from the app is checked against the limits too, though nobody has typed it. */
const meta = {
  title: 'Components/DatePicker/Limits',
  component: DatePicker,
  args: { label: '公開日', name: 'date', today: '2027-01-06', min: '2027-01-10', max: '2027-01-20', onValueChange },
  beforeEach: () => { [onValueChange, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 440 }}><Story /></div>],
  render: (args: DatePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DatePicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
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
  args: { defaultValue: '2027-01-21' },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await expect([told(canvasElement), input.form!.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input).toHaveFocus();
    await expect(input.validationMessage).toBe(TOO_LATE); // what the browser shows
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TOO_LATE);
    await expect([values(), sent(input.form!)]).toEqual([[], { date: '2027-01-21' }]); // not taken away
    await type(input, '2027/1/21');
    await expect(told(canvasElement)).toBe(TOO_LATE);
    await type(input, '2027/1/20');
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ date: '2027-01-20' }]]);
  },
};

export const SuppliedThenEnter: Story = {
  args: { defaultValue: '2027-01-09', max: undefined },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await userEvent.type(input, '{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(told(canvasElement)).toBe(TOO_EARLY);
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect(input.form!.checkValidity()).toBe(false);
    // While another day is being typed, the old one is still the value.
    await userEvent.type(input, '{Backspace}');
    await expect([told(canvasElement), input.form!.checkValidity()]).toEqual([null, false]);
  },
};

/** To open the calendar is not to leave. To close it and go on is. */
export const SuppliedThenCalendar: Story = {
  args: { defaultValue: '2027-01-21' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(canvasElement.querySelector('[aria-invalid]')).toBeNull();
    await userEvent.keyboard('{Escape}');
    await closedCalendar();
    await expect(told(canvasElement)).toBeNull();
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TOO_LATE);
    await expect(values()).toEqual([]);
  },
};

/** The first and the last day are within the limits, and a limit may be alone. */
export const Within: Story = {
  render: (args) => (
    <form>
      {[{ value: '2027-01-10' }, { value: '2027-01-20' }, { value: '' }, { value: '2000-01-01', min: undefined }, { value: '2090-01-01', max: undefined }].map(({ value, ...limits }) => (
        <DatePicker key={value} {...args} {...limits} label={`値${value}`} defaultValue={value} />
      ))}
    </form>
  ),
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByRole<HTMLInputElement>('textbox')) {
      await userEvent.click(input);
      await userEvent.tab();
      await expect([input.validity.valid, input.ariaInvalid]).toEqual([true, null]);
    }
    await expect(values()).toEqual([]);
  },
};

/** Nobody can correct it here, so it is sent as it is and no error is shown. */
export const SuppliedReadOnly: Story = {
  args: { defaultValue: '2027-01-21', readOnly: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(field(canvasElement));
    await userEvent.tab();
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ date: '2027-01-21' }]]);
  },
};
export const SuppliedDisabled: Story = {
  args: { defaultValue: '2027-01-21', disabled: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect([onSubmit.mock.calls, told(canvasElement)]).toEqual([[[{}]], null]);
  },
};

function WithParent(args: DatePickerProps) {
  const [value, setValue] = useState(args.value ?? '');
  const [max, setMax] = useState(args.max);
  return (
    <form>
      <DatePicker {...args} {...{ value, max }} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setValue('2027-01-15')}>15日にする</Button>
      {['2027-01-12', '2027-01-20', '2027-01-31'].map((day) => <Button key={day} onClick={() => setMax(day)}>{day}</Button>)}
    </form>
  );
}
/** The app corrects it: nothing is wrong any more. */
export const AppCorrects: Story = {
  args: { value: '2027-01-21' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await userEvent.click(input);
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TOO_LATE);
    await press(canvasElement, '15日にする');
    await expect([told(canvasElement), input.form!.checkValidity(), values()]).toEqual([null, true, []]);
  },
};

/** A limit may depend on another field. A value stays, and a typed day that was wrong is read again. */
export const LimitChanges: Story = {
  args: { value: '2027-01-15' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement), form = input.form!;
    await press(canvasElement, '2027-01-12');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, { date: '2027-01-15' }, []]);
    await press(canvasElement, '2027-01-20');
    await expect([form.checkValidity(), values()]).toEqual([true, []]);
    await type(input, '2027/1/25');
    await press(canvasElement, '2027-01-12');
    await expect([told(canvasElement), form.checkValidity(), values()]).toEqual(['2027/01/12以前の日付を入力してください。', false, ['']]);
    await press(canvasElement, '2027-01-31');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form), values()]).toEqual([true, { date: '2027-01-25' }, ['', '2027-01-25']]);
  },
};
