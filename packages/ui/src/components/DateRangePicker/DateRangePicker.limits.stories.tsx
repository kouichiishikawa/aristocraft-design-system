import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { end, sent, start } from './date-range-picker.testing';
import { DateRangePicker, type DateRangePickerProps } from './DateRangePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([{ start, end }]) => `${start} ${end}`);
const range = (start: string, end: string) => ({ start: start && `2027-01-${start}`, end: end && `2027-01-${end}` });
const TOO_LATE = '2027/01/20以前の日付を入力してください。', TOO_EARLY = '2027/01/10以降の日付を入力してください。';

/** A range from the app is checked against the limits too, though nobody has typed it. */
const meta = {
  title: 'Components/DateRangePicker/Limits',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', startName: 'start', endName: 'end', min: '2027-01-10', max: '2027-01-20', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args: DateRangePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DateRangePicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const press = (canvas: HTMLElement, name: string) => userEvent.click(within(canvas).getByRole('button', { name }));
/** The error on the screen, and which of the two is red. */
function told(canvas: HTMLElement) {
  const [first, last] = [start(canvas), end(canvas)];
  return first.ariaInvalid || last.ariaInvalid ? [descriptionOf(first), first.ariaInvalid, last.ariaInvalid] : null;
}
async function leave(canvas: HTMLElement) {
  const before = onBlur.mock.calls.length;
  await userEvent.click(end(canvas));
  await userEvent.click(document.body);
  await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
}
async function write(input: HTMLInputElement, text: string) {
  await userEvent.clear(input);
  await userEvent.type(input, text);
}

/** It stops the form. The error waits until the user leaves, and is the one for the same day typed. */
export const SuppliedEnd: Story = {
  args: { defaultValue: range('13', '21') },
  play: async ({ canvasElement }) => {
    const [first, last] = [start(canvasElement), end(canvasElement)], form = first.form!;
    await expect([told(canvasElement), form.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(last).toHaveFocus();
    await expect(last.validationMessage).toBe(TOO_LATE); // what the browser shows
    await userEvent.click(first);
    await expect(told(canvasElement)).toBeNull(); // from one to the other is not leaving
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, null, 'true']);
    await expect([values(), sent(form)]).toEqual([[], range('13', '21')]); // not taken away
    await write(last, '2027/1/21');
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, null, 'true']);
    await write(last, '2027/1/20{Enter}');
    await expect(told(canvasElement)).toBeNull();
    await expect(onSubmit.mock.calls).toEqual([[range('13', '20')]]);
  },
};

/** With both days outside, the first one is told first, as when typed. */
export const SuppliedStart: Story = {
  args: { defaultValue: range('09', '21') },
  play: async ({ canvasElement }) => {
    const first = start(canvasElement);
    await userEvent.type(first, '{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(told(canvasElement)).toEqual([TOO_EARLY, 'true', null]);
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect(first.form!.checkValidity()).toBe(false);
    await write(first, '2027/1/10');
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, null, 'true']);
  },
};

/** The first and the last day are within the limits, and a limit may be alone. */
export const Within: Story = {
  render: (args) => (
    <form>
      {[{ value: range('10', '20') }, { value: range('', '') }, { value: range('01', '20'), min: undefined }, { value: range('10', '31'), max: undefined }].map(({ value, ...limits }, index) => (
        <DateRangePicker key={index} {...args} {...limits} defaultValue={value} />
      ))}
    </form>
  ),
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByRole<HTMLInputElement>('textbox')) {
      await userEvent.click(input);
      await userEvent.click(document.body);
      await expect([input.validity.valid, input.ariaInvalid]).toEqual([true, null]);
    }
    await expect(values()).toEqual([]);
  },
};

/** Nobody can correct it here, so it is sent as it is and no error is shown. */
export const SuppliedReadOnly: Story = {
  args: { defaultValue: range('13', '21'), readOnly: true },
  play: async ({ canvasElement }) => {
    await leave(canvasElement);
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[range('13', '21')]]);
  },
};
export const SuppliedDisabled: Story = {
  args: { defaultValue: range('13', '21'), disabled: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect([onSubmit.mock.calls, told(canvasElement)]).toEqual([[[{}]], null]);
  },
};

function WithParent(args: DateRangePickerProps) {
  const [value, setValue] = useState(args.value!);
  const [max, setMax] = useState(args.max);
  return (
    <form>
      <DateRangePicker {...args} {...{ value, max }} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setValue(range('13', '15'))}>15日までにする</Button>
      {['2027-01-14', '2027-01-20', '2027-01-31'].map((day) => <Button key={day} onClick={() => setMax(day)}>{day}</Button>)}
    </form>
  );
}
/** The app corrects it: nothing is wrong any more. */
export const AppCorrects: Story = {
  args: { value: range('13', '21') },
  render: WithParent,
  play: async ({ canvasElement }) => {
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual([TOO_LATE, null, 'true']);
    await press(canvasElement, '15日までにする');
    await expect([told(canvasElement), start(canvasElement).form!.checkValidity(), values()]).toEqual([null, true, []]);
  },
};

/** A limit may depend on another field. A value stays, and a typed range that was wrong is read again. */
export const LimitChanges: Story = {
  args: { value: range('13', '15') },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const last = end(canvasElement), form = last.form!;
    await press(canvasElement, '2027-01-14');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, range('13', '15'), []]);
    await press(canvasElement, '2027-01-20');
    await expect([form.checkValidity(), values()]).toEqual([true, []]);
    await write(last, '2027/1/25');
    await leave(canvasElement);
    await press(canvasElement, '2027-01-14');
    await expect([told(canvasElement), form.checkValidity(), values()]).toEqual([['2027/01/14以前の日付を入力してください。', null, 'true'], false, [' ']]);
    await press(canvasElement, '2027-01-31');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form), values()]).toEqual([true, range('13', '25'), [' ', '2027-01-13 2027-01-25']]);
  },
};
