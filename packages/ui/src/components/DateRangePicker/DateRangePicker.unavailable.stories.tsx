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
const TAKEN = '1月15日は選べません。ほかの日付を入力してください。', INSIDE = '間の1月15日が選べません。ほかの期間を入力してください。';

/** A range from the app with a day that cannot be chosen is treated like the same range typed. See also Limits. */
const meta = {
  title: 'Components/DateRangePicker/Unavailable',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', startName: 'start', endName: 'end', isDateUnavailable: (date) => date === '2027-01-15', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args: DateRangePickerProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DateRangePicker {...args} />
      <Button type="submit">送信</Button>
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

/** It stops the form. The error waits until the user leaves, and is the one for the same range typed. */
const stops = (from: string, to: string, error: [string, string | null, string | null]): Story => ({
  args: { defaultValue: range(from, to) },
  play: async ({ canvasElement }) => {
    const form = start(canvasElement).form!;
    await expect([told(canvasElement), form.checkValidity(), told(canvasElement)]).toEqual([null, false, null]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect((error[1] ? start : end)(canvasElement).validationMessage).toBe(error[0]); // what the browser shows
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual(error);
    await expect([values(), sent(form)]).toEqual([[], range(from, to)]); // not taken away
    await write(end(canvasElement), `2027/1/${to}`);
    await leave(canvasElement);
    await expect(told(canvasElement)).toEqual(error);
    await write(start(canvasElement), '2027/1/16');
    await write(end(canvasElement), '2027/1/18{Enter}');
    await expect(told(canvasElement)).toBeNull();
    await expect(onSubmit.mock.calls).toEqual([[range('16', '18')]]);
  },
});
export const SuppliedStart = stops('15', '17', [TAKEN, 'true', null]);
export const SuppliedEnd = stops('13', '15', [TAKEN, null, 'true']);
export const SuppliedInside = stops('13', '17', [INSIDE, null, 'true']);

/** The days between may be taken here; the first and the last still may not. */
export const InsideAllowed: Story = {
  args: { allowUnavailableInside: true },
  render: (args) => <>{[['13', '17'], ['15', '17']].map(([from, to]) => <div key={from} data-testid={from}>{meta.render({ ...args, defaultValue: range(from!, to!) })}</div>)}</>,
  play: async ({ canvasElement }) => {
    const [free, taken] = ['13', '15'].map((id) => within(canvasElement).getByTestId(id)) as [HTMLElement, HTMLElement];
    await leave(free);
    await expect(told(free)).toBeNull();
    await press(free, '送信');
    await expect(onSubmit.mock.calls).toEqual([[range('13', '17')]]);
    await leave(taken);
    await expect([told(taken), start(taken).form!.checkValidity()]).toEqual([[TAKEN, 'true', null], false]);
  },
};

/** A range that can be chosen, none, and a field that nobody can correct: as before. */
export const Untouched: Story = {
  render: (args) => (
    <form>
      {[{ value: range('16', '18') }, { value: range('', '') }, { value: range('13', '17'), readOnly: true }, { value: range('15', '17'), disabled: true }].map(({ value, ...state }, index) => (
        <DateRangePicker key={index} {...args} {...state} defaultValue={value} />
      ))}
    </form>
  ),
  play: async ({ canvasElement }) => {
    for (const input of within(canvasElement).getAllByRole<HTMLInputElement>('textbox')) {
      await userEvent.click(input);
      await userEvent.click(document.body);
      await expect([input.checkValidity(), input.ariaInvalid]).toEqual([true, null]);
    }
    await expect(values()).toEqual([]);
  },
};

function WithParent(args: DateRangePickerProps) {
  const [value, setValue] = useState(args.value!);
  const [taken, setTaken] = useState<string[]>([]);
  return (
    <form>
      <DateRangePicker {...args} value={value} isDateUnavailable={(date) => taken.includes(date)} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} />
      <Button onClick={() => setTaken(['2027-01-15'])}>15日が埋まる</Button>
      <Button onClick={() => setTaken([])}>全部空く</Button>
    </form>
  );
}
/** What can be chosen changes later. A value stays, and a typed range that was wrong is read again. */
export const Changes: Story = {
  args: { value: range('13', '17') },
  render: WithParent,
  play: async ({ canvasElement }) => {
    const last = end(canvasElement), form = last.form!;
    await press(canvasElement, '15日が埋まる');
    await expect([form.checkValidity(), told(canvasElement), sent(form), values()]).toEqual([false, null, range('13', '17'), []]);
    await write(last, '2027/1/18');
    await leave(canvasElement);
    await expect([told(canvasElement), values()]).toEqual([[INSIDE, null, 'true'], [' ']]);
    await press(canvasElement, '全部空く');
    await waitFor(() => expect(told(canvasElement)).toBeNull());
    await expect([form.checkValidity(), sent(form), values()]).toEqual([true, range('13', '18'), [' ', '2027-01-13 2027-01-18']]);
  },
};
