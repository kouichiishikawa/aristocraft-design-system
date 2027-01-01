import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { boxes, red, sent, texts, write } from './date-field.testing';
import { DateField, type DateFieldProps } from './DateField';
import { Button } from '../Button/Button';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const BIRTHDAY = '1990-04-12';

const meta = {
  title: 'Components/DateField/Form',
  component: DateField,
  args: { label: '生年月日', name: 'birthday', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args: DateFieldProps) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DateField {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;
const press = (canvas: HTMLElement, name: string) => userEvent.click(within(canvas).getByRole('button', { name }));
const help = (canvas: HTMLElement) => descriptionOf(boxes(canvas)[0]!);
async function leave() {
  const before = onBlur.mock.calls.length;
  await userEvent.click(document.body);
  await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
}

/** The form stops and goes to the box to correct, also when it is sent with Enter before the user has left. */
export const Stopping: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const [year, month, day] = boxes(canvasElement);
    await press(canvasElement, '送信');
    await expect(year).toHaveFocus();
    await expect(year!.validity.valueMissing).toBe(true);
    await write(canvasElement, '1990', '2', '30');
    await expect(canvasElement.querySelector('form')!.checkValidity()).toBe(false); // not told yet
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await press(canvasElement, '送信');
    await expect(day).toHaveFocus();
    await write(canvasElement, '1990', '', '12');
    await userEvent.keyboard('{Enter}');
    await expect(help(canvasElement)).toBe('月を入力してください。');
    await expect(month).toHaveFocus();
    await expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.keyboard('4{Enter}');
    await expect(onSubmit.mock.calls).toEqual([[{ birthday: BIRTHDAY }]]);
  },
};

/** A day from the app is checked too, though nobody has typed: it stops the form, and the error waits until the user leaves. */
export const SuppliedOutOfRange: Story = {
  args: { defaultValue: '2090-04-12', max: '2027-01-01' },
  play: async ({ canvasElement }) => {
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await press(canvasElement, '送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(boxes(canvasElement)[0]).toHaveFocus();
    await leave();
    await expect([help(canvasElement), red(canvasElement)]).toEqual(['2027年1月1日以前の日付を入力してください。', [true, false, false]]);
    await write(canvasElement, '1990', '4', '12');
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ birthday: BIRTHDAY }]]);
  },
};
/** Nobody can correct it here, so it is sent as it is and no error is shown. */
export const SuppliedReadOnly: Story = {
  args: { ...SuppliedOutOfRange.args, readOnly: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(boxes(canvasElement)[0]!);
    await leave();
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ birthday: '2090-04-12' }]]);
  },
};

function WithLimit(args: DateFieldProps) {
  const [max, setMax] = useState('2000-01-01');
  return <form><DateField {...args} max={max} />{['1980-01-01', '2000-01-01'].map((day) => <Button key={day} onClick={() => setMax(day)}>{day}</Button>)}</form>;
}
/** The limit may depend on another field. What was typed stays, and the value follows. */
export const LimitChanges: Story = {
  render: WithLimit,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form')!;
    await write(canvasElement, '1990', '4', '12');
    for (const [max, value] of [['1980-01-01', ''], ['2000-01-01', BIRTHDAY]] as const) {
      await press(canvasElement, max);
      await waitFor(() => expect(sent(form)).toEqual({ birthday: value }));
      await expect([values().at(-1), form.checkValidity(), texts(canvasElement)]).toEqual([value, Boolean(value), ['1990', '4', '12']]);
    }
  },
};

function WithRef(args: DateFieldProps) {
  const ref = useRef<HTMLInputElement>(null);
  return <><DateField {...args} ref={ref} /><Button onClick={() => ref.current!.focus()}>直す欄へ</Button></>;
}
/** A form that checks by itself moves the focus with `ref`. */
export const Ref: Story = {
  render: WithRef,
  play: async ({ canvasElement }) => {
    const [year, , day] = boxes(canvasElement);
    await press(canvasElement, '直す欄へ');
    await expect(year).toHaveFocus();
    await write(canvasElement, '1990', '2', '30');
    await press(canvasElement, '直す欄へ');
    await expect(day).toHaveFocus();
  },
};

export const FormReset: Story = {
  args: { defaultValue: BIRTHDAY },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '1990', '', 'x');
    await leave();
    await press(canvasElement, '元に戻す');
    await waitFor(() => expect(texts(canvasElement)).toEqual(['1990', '4', '12']));
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await expect(sent(canvasElement.querySelector('form')!)).toEqual({ birthday: BIRTHDAY });
  },
};
export const FormDisabled: Story = {
  args: { defaultValue: BIRTHDAY, disabled: true },
  play: async ({ canvasElement }) => { await expect(sent(canvasElement.querySelector('form')!)).toEqual({}); },
};
/** Nobody can fill it in, so it does not stop the form. */
export const FormReadOnlyEmpty: Story = {
  args: { required: true, readOnly: true },
  play: async ({ canvasElement }) => {
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ birthday: '' }]]);
  },
};
