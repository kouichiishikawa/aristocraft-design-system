import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { closedList, date, openList, option, sent, time, write } from './date-time-picker.testing';
import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const TOO_LATE = '2027/01/20以前の日付を入力してください。';
const TIME_TOO_EARLY = 'この日は、9:30以降の時刻を選んでください。', TIME_TOO_LATE = 'この日は、18:00以前の時刻を選んでください。';

/** A day and time from the app are checked against the limits too, though nobody has chosen them. */
const meta = {
  title: 'Components/DateTimePicker/Limits',
  component: DateTimePicker,
  args: { label: '公開する日時', today: '2027-01-06', name: 'at', min: '2027-01-10T09:30', max: '2027-01-20T18:00', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 460 }}><Story /></div>],
  render: (args: DateTimePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DateTimePicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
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
async function choose(canvas: HTMLElement, name: string) {
  await openList(time(canvas));
  await userEvent.click(option(name));
  await closedList();
}
async function leave(canvas: HTMLElement) {
  const before = onBlur.mock.calls.length;
  date(canvas).focus();
  await userEvent.click(document.body);
  await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
}

/** It stops the form. The error waits until the user leaves, and is the one for the same day typed. */
export const SuppliedDate: Story = {
  args: { defaultValue: '2027-01-21T10:00' },
  play: async ({ canvasElement }) => {
    const input = date(canvasElement), form = input.form!;
    await expect([told(canvasElement), form.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input).toHaveFocus();
    await expect(input.validationMessage).toBe(TOO_LATE); // what the browser shows
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, 'true', null]);
    await expect([values(), sent(form)]).toEqual([[], { at: '2027-01-21T10:00' }]); // not taken away
    await write(canvasElement, '2027/1/21');
    await expect(told(canvasElement)).toEqual([TOO_LATE, 'true', null]);
    await write(canvasElement, '2027/1/20');
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: '2027-01-20T10:00' }]]);
  },
};

/** The day is right, and only its time is not. */
export const SuppliedTime: Story = {
  args: { defaultValue: '2027-01-20T18:30' },
  play: async ({ canvasElement }) => {
    const input = date(canvasElement), form = input.form!;
    await expect([told(canvasElement), form.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input.validationMessage).toBe(TIME_TOO_LATE);
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TIME_TOO_LATE, null, 'true']);
    await expect(values()).toEqual([]);
    await choose(canvasElement, '18:00');
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: '2027-01-20T18:00' }]]);
  },
};

export const SuppliedThenEnter: Story = {
  args: { defaultValue: '2027-01-10T09:00' },
  play: async ({ canvasElement }) => {
    await userEvent.type(date(canvasElement), '{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(told(canvasElement)).toEqual([TIME_TOO_EARLY, null, 'true']);
    await leave(canvasElement);
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect(date(canvasElement).form!.checkValidity()).toBe(false);
  },
};

/** Another time does not make the day right. The user sees why once both are left. */
export const SuppliedDateThenTime: Story = {
  args: { defaultValue: '2027-01-21T10:00' },
  play: async ({ canvasElement }) => {
    await choose(canvasElement, '9:00');
    await userEvent.click(document.body);
    await waitFor(() => expect(told(canvasElement)).toEqual([TOO_LATE, 'true', null]));
    await expect(date(canvasElement).form!.checkValidity()).toBe(false);
  },
};

/** The first and the last moment are within the limits, and a limit may be alone or only a day. */
export const Within: Story = {
  render: (args) => (
    <form>
      {[
        { value: '2027-01-10T09:30' }, { value: '2027-01-20T18:00' }, { value: '' }, { value: '2000-01-01T00:00', min: undefined },
        { value: '2090-01-01T00:00', max: undefined }, { value: '2027-01-20T23:30', max: '2027-01-20' },
      ].map(({ value, ...limits }) => <DateTimePicker key={value} {...args} {...limits} label={`値${value}`} defaultValue={value} />)}
    </form>
  ),
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByRole<HTMLInputElement>('textbox')) {
      const before = onBlur.mock.calls.length;
      input.focus();
      await userEvent.click(document.body);
      await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
      await expect([input.validity.valid, input.ariaInvalid]).toEqual([true, null]);
    }
    await expect(canvasElement.querySelector('[aria-invalid]')).toBeNull();
    await expect(values()).toEqual([]);
  },
};

/** Nobody can correct it here, so it is sent as it is and no error is shown. */
export const SuppliedReadOnly: Story = {
  args: { readOnly: true },
  render: (args) => <>{['2027-01-21T10:00', '2027-01-20T18:30'].map((value) => <div key={value} data-testid={value}>{meta.render({ ...args, defaultValue: value })}</div>)}</>,
  play: async ({ canvasElement }) => {
    for (const value of ['2027-01-21T10:00', '2027-01-20T18:30']) {
      const one = within(canvasElement).getByTestId(value);
      await leave(one);
      await expect(told(one)).toBeNull();
      await press(one, '送信');
      await expect(onSubmit).toHaveBeenLastCalledWith({ at: value });
    }
  },
};
export const SuppliedDisabled: Story = {
  args: { defaultValue: '2027-01-21T10:00', disabled: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect([onSubmit.mock.calls, told(canvasElement)]).toEqual([[[{}]], null]);
  },
};

function WithParent(args: DateTimePickerProps) {
  const [value, setValue] = useState(args.value ?? '');
  const [max, setMax] = useState(args.max);
  return (
    <form>
      <DateTimePicker {...args} {...{ value, max }} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setValue('2027-01-15T10:00')}>15日にする</Button>
      {['2027-01-20T09:00', '2027-01-20T18:00', '2027-01-31'].map((day) => <Button key={day} onClick={() => setMax(day)}>{day}</Button>)}
    </form>
  );
}
/** The app corrects it: nothing is wrong any more. */
export const AppCorrects: Story = {
  args: { value: '2027-01-21T10:00' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, 'true', null]);
    await press(canvasElement, '15日にする');
    await expect([told(canvasElement), date(canvasElement).form!.checkValidity(), values()]).toEqual([null, true, []]);
  },
};

/** A limit may depend on another field. A value stays, and what was typed or chosen and was wrong is read again. */
export const LimitChanges: Story = {
  args: { value: '2027-01-20T10:00' },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const form = date(canvasElement).form!;
    await press(canvasElement, '2027-01-20T09:00');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, { at: '2027-01-20T10:00' }, []]);
    await press(canvasElement, '2027-01-20T18:00');
    await expect([form.checkValidity(), values()]).toEqual([true, []]);
    // Only the time was wrong.
    await write(canvasElement, '2027/1/19');
    await choose(canvasElement, '18:30');
    await write(canvasElement, '2027/1/20');
    await expect(told(canvasElement)).toEqual([TIME_TOO_LATE, null, 'true']);
    await press(canvasElement, '2027-01-31');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form)]).toEqual([true, { at: '2027-01-20T18:30' }]);
    // The day was wrong.
    await press(canvasElement, '2027-01-20T18:00');
    await write(canvasElement, '2027/1/25');
    await expect(sent(form)).toEqual({ at: '' });
    await press(canvasElement, '2027-01-31');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form)]).toEqual([true, { at: '2027-01-25T18:30' }]);
    await expect(values().slice(-3)).toEqual(['2027-01-20T18:30', '', '2027-01-25T18:30']);
  },
};
