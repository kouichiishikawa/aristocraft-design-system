import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { closedCalendar, closedList, date, day, openCalendar, openList, option, sent, time, write } from './date-time-picker.testing';
import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const OPENING = '2027-01-15T13:00';

const meta = {
  title: 'Components/DateTimePicker/Behavior',
  component: DateTimePicker,
  args: { label: '公開する日時', today: '2027-01-06', name: 'at', onValueChange, onBlur },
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
async function choose(canvas: HTMLElement, name: string) {
  await openList(time(canvas));
  await userEvent.click(option(name));
  await closedList();
}

/** Half of it is no value, and an error only once the user has left both. */
export const Halves: Story = {
  play: async ({ canvasElement }) => {
    const [a, b] = [date(canvasElement), time(canvasElement)];
    await userEvent.type(a, '2027/1/15');
    await userEvent.tab();
    await userEvent.tab();
    await expect(b).toHaveFocus();
    await expect(b).not.toHaveAttribute('aria-invalid');
    await expect(onBlur).not.toHaveBeenCalled();
    await userEvent.click(document.body);
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(1));
    await expect([a.ariaInvalid, b.ariaInvalid]).toEqual([null, 'true']);
    await expect(descriptionOf(b)).toBe('時刻も選んでください。');
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(values()).toEqual([]);
    await choose(canvasElement, '13:00');
    await expect(b).not.toHaveAttribute('aria-invalid');
    await expect(values()).toEqual([OPENING]);
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: OPENING }]]);
  },
};

/** Enter in the date sends the form without leaving the field. Half a value stops it, and is told. So does a script that sends it. */
export const HalfThenEnter: Story = {
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form')!;
    await userEvent.type(date(canvasElement), '2027/1/15{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(descriptionOf(time(canvasElement))).toBe('時刻も選んでください。');
    await choose(canvasElement, '13:00');
    await userEvent.type(date(canvasElement), '{Enter}');
    await expect(onSubmit.mock.calls).toEqual([[{ at: OPENING }]]);
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(date(canvasElement)).toHaveValue(''));
    await choose(canvasElement, '9:00');
    await expect(date(canvasElement)).not.toHaveAttribute('aria-invalid'); // not told yet
    await expect(form.checkValidity()).toBe(false);
  },
};

export const TimeFirst: Story = {
  play: async ({ canvasElement }) => {
    await choose(canvasElement, '9:00');
    await userEvent.click(document.body);
    await waitFor(() => expect(descriptionOf(date(canvasElement))).toBe('日付も入力してください。'));
    await expect([date(canvasElement).ariaInvalid, time(canvasElement).ariaInvalid]).toEqual(['true', null]);
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月15日/));
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-15T09:00']);
  },
};

/** An emptied date takes the time with it. A date that is wrong keeps it for the next try. */
export const Emptying: Story = {
  args: { defaultValue: OPENING },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '2027/2/30');
    await expect(descriptionOf(date(canvasElement))).toBe('2月30日はありません。日付を確認してください。');
    await expect(time(canvasElement)).toHaveTextContent('13:00');
    await write(canvasElement, '2027/2/3');
    await expect(values()).toEqual(['', '2027-02-03T13:00']);
    await write(canvasElement, '');
    await expect(time(canvasElement)).toHaveTextContent('時刻');
    await expect(values().at(-1)).toBe('');
    await userEvent.click(document.body);
    await waitFor(() => expect(onBlur).toHaveBeenCalled());
    await expect(date(canvasElement)).not.toHaveAttribute('aria-invalid');
  },
};

/** The value is already empty after a wrong date. Emptying the text then still takes the time with it. */
export const EmptyingWrong: Story = {
  args: { defaultValue: OPENING },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '2027/2/30');
    await write(canvasElement, '');
    await expect(time(canvasElement)).toHaveTextContent('時刻');
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: '' }]]);
    // A time chosen first stays while the date is only passed through.
    await choose(canvasElement, '9:00');
    date(canvasElement).focus();
    await userEvent.tab();
    await expect(time(canvasElement)).toHaveTextContent('9:00');
    await expect(values()).toEqual(['']);
  },
};

/** The limits have a time too: it counts on their own day. */
export const Limits: Story = {
  args: { min: '2027-01-15T09:30', max: '2027-01-20T18:00' },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '2027/1/15');
    await openList(time(canvasElement));
    await expect(['9:00', '9:30', '18:30'].map((name) => option(name).ariaDisabled)).toEqual(['true', null, null]);
    await userEvent.click(option('9:30'));
    await closedList();
    await write(canvasElement, '2027/1/16');
    await choose(canvasElement, '8:00');
    await write(canvasElement, '2027/1/15');
    await expect(descriptionOf(time(canvasElement))).toBe('この日は、9:30以降の時刻を選んでください。');
    await choose(canvasElement, '18:30');
    await write(canvasElement, '2027/1/20');
    await expect(descriptionOf(time(canvasElement))).toBe('この日は、18:00以前の時刻を選んでください。');
    await write(canvasElement, '2027/1/21');
    await expect(descriptionOf(date(canvasElement))).toBe('2027/01/20以前の日付を入力してください。');
    await expect(values()).toEqual(['2027-01-15T09:30', '2027-01-16T09:30', '2027-01-16T08:00', '', '2027-01-15T18:30', '']);
  },
};

export const Form: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(date(canvasElement).validity.valueMissing).toBe(true);
    await userEvent.type(date(canvasElement), '2027/1/15');
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(date(canvasElement)).toHaveValue(''));
    await expect(time(canvasElement)).not.toHaveAttribute('aria-invalid');
  },
};

export const FormReset: Story = {
  args: { defaultValue: OPENING },
  play: async ({ canvasElement }) => {
    await choose(canvasElement, '18:30');
    await choose(canvasElement, '時刻を消す');
    await expect(values()).toEqual(['2027-01-15T18:30', '']);
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(time(canvasElement)).toHaveTextContent('13:00'));
    await expect(sent(canvasElement.querySelector('form')!)).toEqual({ at: OPENING });
  },
};
export const FormDisabled: Story = {
  args: { defaultValue: OPENING, disabled: true },
  play: async ({ canvasElement }) => { await expect(sent(canvasElement.querySelector('form')!)).toEqual({}); },
};
/** Nobody can fill it in, so it does not stop the form. */
export const FormReadOnlyEmpty: Story = {
  args: { required: true, readOnly: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ at: '' }]]);
  },
};
export const FormReadOnly: Story = {
  args: { defaultValue: OPENING, readOnly: true },
  play: async ({ canvasElement }) => { await expect(sent(canvasElement.querySelector('form')!)).toEqual({ at: OPENING }); },
};

/** 02:30 does not exist in New York on this day, and 01:30 comes twice on the other. Both stay as they are. */
export const ClockChanges: Story = {
  render: (args) => <>{['2027-03-14T02:30', '2027-11-07T01:30', '2027-12-31T23:30'].map((value) => <DateTimePicker key={value} {...args} label={value} defaultValue={value} />)}</>,
  play: async ({ canvasElement }) => {
    const seen = ['2027-03-14T02:30', '2027-11-07T01:30', '2027-12-31T23:30'].map((name) => [date(canvasElement, name).value, time(canvasElement, name).textContent]);
    await expect(seen).toEqual([['2027/03/14', '2:30'], ['2027/11/07', '1:30'], ['2027/12/31', '23:30']]);
    await expect([...canvasElement.querySelectorAll<HTMLInputElement>('[name=at]')].map((input) => input.value)).toEqual(['2027-03-14T02:30', '2027-11-07T01:30', '2027-12-31T23:30']);
  },
};

function WithParent(args: DateTimePickerProps) {
  const [value, setValue] = useState(OPENING);
  return <><DateTimePicker {...args} value={value} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} /><Button onClick={() => setValue('2027-05-01T10:00')}>5月にする</Button></>;
}
/** The parent keeps the value. Another one from the parent replaces both parts, also half ones. */
export const Controlled: Story = {
  render: WithParent,
  play: async ({ canvasElement }) => {
    await choose(canvasElement, '時刻を消す');
    await expect(date(canvasElement)).toHaveValue('2027/01/15');
    await press(canvasElement, '5月にする');
    await expect([date(canvasElement).value, time(canvasElement).textContent]).toEqual(['2027/05/01', '10:00']);
  },
};
