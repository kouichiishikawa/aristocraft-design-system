import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { date, sent, time, write } from './date-time-picker.testing';
import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const TAKEN = '1月15日は選べません。ほかの日付を入力してください。';

/** A day from the app that cannot be chosen is treated like the same day typed. See also Limits. */
const meta = {
  title: 'Components/DateTimePicker/Unavailable',
  component: DateTimePicker,
  args: { label: '公開する日時', today: '2027-01-06', name: 'at', isDateUnavailable: (day) => day === '2027-01-15', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args: DateTimePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DateTimePicker {...args} />
      <Button type="submit">送信</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const press = (canvas: HTMLElement, name: string) => userEvent.click(within(canvas).getByRole('button', { name }));
/** The error on the screen, and which of the two is red. */
function told(canvas: HTMLElement) {
  const [a, b] = [date(canvas), time(canvas)];
  return a.ariaInvalid || b.ariaInvalid ? [descriptionOf(a), a.ariaInvalid, b.ariaInvalid] : null;
}
async function leave(canvas: HTMLElement) {
  const before = onBlur.mock.calls.length;
  date(canvas).focus();
  await userEvent.click(document.body);
  await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
}

/** It stops the form. The error waits until the user leaves, and is the one for the same day typed. */
export const Supplied: Story = {
  args: { defaultValue: '2027-01-15T10:00' },
  play: async ({ canvasElement }) => {
    const input = date(canvasElement), form = input.form!;
    await expect([told(canvasElement), form.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input.validationMessage).toBe(TAKEN); // what the browser shows
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TAKEN, 'true', null]);
    await expect([values(), sent(form)]).toEqual([[], { at: '2027-01-15T10:00' }]); // not taken away
    await write(canvasElement, '2027/1/15');
    await expect(told(canvasElement)).toEqual([TAKEN, 'true', null]);
    await write(canvasElement, '2027/1/16');
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: '2027-01-16T10:00' }]]);
  },
};

/** A day that can be chosen, and a field that nobody can correct: as before. */
export const Untouched: Story = {
  render: (args) => (
    <>
      {[{ value: '2027-01-14T10:00' }, { value: '' }, { value: '2027-01-15T10:00', readOnly: true }].map(({ value, ...state }, index) => (
        <div key={index} data-testid={index}>{meta.render({ ...args, ...state, defaultValue: value })}</div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const [index, value] of ['2027-01-14T10:00', '', '2027-01-15T10:00'].entries()) {
      const one = within(canvasElement).getByTestId(String(index));
      await leave(one);
      await expect(told(one)).toBeNull();
      await press(one, '送信');
      await expect(onSubmit).toHaveBeenLastCalledWith({ at: value });
    }
    await expect(values()).toEqual([]);
  },
};
export const SuppliedDisabled: Story = {
  args: { defaultValue: '2027-01-15T10:00', disabled: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect([onSubmit.mock.calls, told(canvasElement)]).toEqual([[[{}]], null]);
  },
};

function WithParent(args: DateTimePickerProps) {
  const [value, setValue] = useState(args.value ?? '');
  const [taken, setTaken] = useState<string[]>([]);
  return (
    <form>
      <DateTimePicker {...args} value={value} isDateUnavailable={(day) => taken.includes(day)} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setTaken(['2027-01-15'])}>15日が埋まる</Button>
      <Button onClick={() => setTaken([])}>全部空く</Button>
    </form>
  );
}
/** What can be chosen changes later. A value stays, and a typed day that was wrong is read again, with its time. */
export const Changes: Story = {
  args: { value: '2027-01-15T10:00' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const form = date(canvasElement).form!;
    await press(canvasElement, '15日が埋まる');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, { at: '2027-01-15T10:00' }, []]);
    await write(canvasElement, '2027/1/15');
    await expect([told(canvasElement), sent(form), values()]).toEqual([[TAKEN, 'true', null], { at: '' }, ['']]);
    await press(canvasElement, '全部空く');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form), values()]).toEqual([true, { at: '2027-01-15T10:00' }, ['', '2027-01-15T10:00']]);
  },
};
