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
  title: 'Components/DateField/Behavior',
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

/** With the keys alone. Nothing moves the focus by itself, and there is no error on the way. */
export const Typing: Story = {
  play: async ({ canvasElement }) => {
    const [year, month, day] = boxes(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('1990');
    await expect(year).toHaveFocus();
    await userEvent.tab();
    await expect(month).toHaveFocus();
    await userEvent.keyboard('04');
    await userEvent.tab();
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await expect(help(canvasElement)).toBe('');
    await expect(onBlur).not.toHaveBeenCalled();
    await userEvent.keyboard('12');
    await expect(day).toHaveFocus();
    await expect(values()).toEqual(['1990-04-01', BIRTHDAY]); // as with a date input of the browser
    await leave();
    await expect(texts(canvasElement)).toEqual(['1990', '04', '12']);
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ birthday: BIRTHDAY }]]);
  },
};

/** One error at a time, and only the boxes to correct are red. What was typed stays. */
export const Errors: Story = {
  args: { min: '1900-06-15', max: '2027-01-10' },
  play: async ({ canvasElement }) => {
    const cases: [[string, string, string], string, string][] = [
      [['1990', '', ''], '月と日を入力してください。', '月日'],
      [['', '13', '40'], '年を入力してください。', '年'],
      [['90', '4', '12'], '年は4桁で入力してください。', '年'],
      [['19905', '4', '12'], '年は4桁で入力してください。', '年'],
      [['1990', '13', '40'], '月は1から12の数字で入力してください。', '月'],
      [['1990', 'Apr', '12'], '月は1から12の数字で入力してください。', '月'],
      [['1990', '4', '0'], '日は1から31の数字で入力してください。', '日'],
      [['1990', '2', '30'], '2月30日はありません。日付を確認してください。', '日'],
      [['1900', '2', '29'], '2月29日はありません。日付を確認してください。', '日'],
      [['1899', '12', '1'], '1900年6月15日以降の日付を入力してください。', '年'],
      [['1900', '5', '20'], '1900年6月15日以降の日付を入力してください。', '月'],
      [['1900', '6', '14'], '1900年6月15日以降の日付を入力してください。', '日'],
      [['2090', '4', '12'], '2027年1月10日以前の日付を入力してください。', '年'],
      [['2027', '1', '11'], '2027年1月10日以前の日付を入力してください。', '日'],
    ];
    for (const [typed, message, at] of cases) {
      await write(canvasElement, ...typed);
      await leave();
      await expect([typed, help(canvasElement), red(canvasElement)]).toEqual([typed, message, ['年', '月', '日'].map((part) => at.includes(part))]);
      await expect(texts(canvasElement)).toEqual(typed);
      await expect(sent(canvasElement.querySelector('form')!)).toEqual({ birthday: '' });
      await write(canvasElement, '', '', '');
    }
    for (const typed of [['2000', '2', '29'], ['1900', '6', '15'], ['2027', '1', '10']] as [string, string, string][]) {
      await write(canvasElement, ...typed);
      await leave();
      await expect([typed, help(canvasElement)]).toEqual([typed, '']);
      await expect(values().at(-1)).toBe(typed.map((text) => text.padStart(2, '0')).join('-'));
    }
  },
};

/** An error stays while its box is being corrected, and another one waits until the user leaves. */
export const Correcting: Story = {
  play: async ({ canvasElement }) => {
    const [year, month, day] = boxes(canvasElement);
    await write(canvasElement, '', '', '30');
    await leave();
    await expect(help(canvasElement)).toBe('年と月を入力してください。');
    await userEvent.type(year!, '19');
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await userEvent.type(year!, '90');
    await userEvent.type(month!, '2');
    await expect(red(canvasElement)).toEqual([false, false, false]);
    await leave();
    await expect(red(canvasElement)).toEqual([false, false, true]);
    await userEvent.type(day!, '{Backspace}');
    await expect(help(canvasElement)).toBe('');
    await expect(values()).toEqual(['1990-02-03']);
    await userEvent.clear(year!);
    await leave();
    await userEvent.type(year!, '19');
    await expect([help(canvasElement), red(canvasElement)]).toEqual(['年を入力してください。', [true, false, false]]);
    await userEvent.type(year!, '90');
    await expect(help(canvasElement)).toBe('');
    // Emptied again: no error, since nothing is asked for.
    await write(canvasElement, '', '', '');
    await leave();
    await expect(help(canvasElement)).toBe('');
  },
};

/** Full-width digits are read at once, and become narrow after leaving the box. */
export const FullWidth: Story = {
  play: async ({ canvasElement }) => {
    await write(canvasElement, '１９９０', '４', '１２');
    await expect(values().at(-1)).toBe(BIRTHDAY);
    await expect(texts(canvasElement)).toEqual(['1990', '4', '１２']);
    await leave();
    await expect(texts(canvasElement)).toEqual(['1990', '4', '12']);
    const [year] = boxes(canvasElement);
    await userEvent.clear(year!);
    await userEvent.type(year!, '２０００'); // the last of the three, and still in the box
    await expect(values().at(-1)).toBe('2000-04-12');
    await write(canvasElement, '１９９０', '四', '12');
    await leave();
    await expect(texts(canvasElement)).toEqual(['1990', '四', '12']);
  },
};

/** A whole date goes to the three boxes, whichever it is pasted into. */
export const Pasting: Story = {
  play: async ({ canvasElement }) => {
    const [year, month] = boxes(canvasElement);
    for (const [text, seen] of [['1990/4/12', ['1990', '4', '12']], ['２０００年２月２９日', ['2000', '2', '29']], ['19851103', ['1985', '11', '03']], ['1990-02-30', ['1990', '02', '30']]] as const) {
      await userEvent.click(month!);
      await userEvent.paste(text);
      await expect(texts(canvasElement)).toEqual(seen);
    }
    await expect(values()).toEqual([BIRTHDAY, '2000-02-29', '1985-11-03', '']);
    await userEvent.clear(year!);
    await userEvent.paste('1990'); // only a part
    await expect(texts(canvasElement)).toEqual(['1990', '02', '30']);
  },
};
export const PastingReadOnly: Story = {
  args: { readOnly: true, defaultValue: BIRTHDAY },
  play: async ({ canvasElement }) => {
    await userEvent.click(boxes(canvasElement)[0]!);
    await userEvent.paste('2000/1/1');
    await expect([texts(canvasElement), values()]).toEqual([['1990', '4', '12'], []]);
  },
};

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

/** Its own error comes before the one of the form. */
export const OwnErrorFirst: Story = {
  args: { error: '18歳以上の方だけが登録できます。', defaultValue: '2020-04-12' },
  play: async ({ canvasElement }) => {
    await expect(red(canvasElement)).toEqual([true, true, true]);
    await write(canvasElement, '20', '4', '12');
    await leave();
    await expect([help(canvasElement), red(canvasElement)]).toEqual(['年は4桁で入力してください。', [true, false, false]]);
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

export const Autofill: Story = {
  args: { autoComplete: 'bday', locale: 'en-US' },
  play: async ({ canvasElement }) => { await expect(boxes(canvasElement).map((input) => input.autocomplete)).toEqual(['bday-month', 'bday-day', 'bday-year']); },
};

function WithFilling(args: DateFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const fill = () => root.current!.querySelectorAll<HTMLInputElement>('input:not([type=hidden])').forEach((input, i) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, ['1990', '4', '12'][i]);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return <div ref={root}><DateField {...args} /><Button onClick={fill}>まとめて入れる</Button></div>;
}
/** A script may fill in the three before anything is drawn again. */
export const FilledAtOnce: Story = {
  args: { defaultValue: '2000-02-29' },
  render: WithFilling,
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'まとめて入れる');
    await waitFor(() => expect(texts(canvasElement)).toEqual(['1990', '4', '12']));
    await expect(values().at(-1)).toBe(BIRTHDAY);
  },
};

/** The names and the errors can be replaced. The names go above as soon as one of them is a word. */
export const OwnWords: Story = {
  args: { words: { year: '西暦', missing: (names) => `${names.join('・')}が空です。` } },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '', '4', '');
    await leave();
    await expect(help(canvasElement)).toBe('西暦・日が空です。');
    await expect(canvasElement.querySelectorAll('label')).toHaveLength(3);
  },
};
export const EnglishErrors: Story = {
  args: { label: 'Date of birth', locale: 'en-GB', max: '2027-01-01' },
  play: async ({ canvasElement }) => {
    await write(canvasElement, '', '', '1990');
    await leave();
    await expect(help(canvasElement)).toBe('Enter the day and month.');
    await write(canvasElement, '30', '2', '1990');
    await leave();
    await expect([help(canvasElement), red(canvasElement)]).toEqual(['30 February does not exist. Check the date.', [true, false, false]]);
    await write(canvasElement, '12', '4', '2090');
    await leave();
    await expect([help(canvasElement), red(canvasElement)]).toEqual(['Enter 1 January 2027 or an earlier date.', [false, false, true]]);
  },
};

function WithParent(args: DateFieldProps) {
  const [value, setValue] = useState(BIRTHDAY);
  return <><DateField {...args} value={value} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} /><Button onClick={() => setValue('2000-02-29')}>うるう日にする</Button></>;
}
/** The parent keeps the value. Another one from the parent replaces the three, also half a date. */
export const Controlled: Story = {
  render: WithParent,
  play: async ({ canvasElement }) => {
    await userEvent.clear(boxes(canvasElement)[1]!);
    await expect([texts(canvasElement), values()]).toEqual([['1990', '', '12'], ['']]);
    await press(canvasElement, 'うるう日にする');
    await expect(texts(canvasElement)).toEqual(['2000', '2', '29']);
  },
};
