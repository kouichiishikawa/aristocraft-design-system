import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { button, bands, day, end, focused, openCalendar, opener, start, summary, works } from './date-range-picker.testing';
import { DateRangePicker, type DateRange, type DateRangePickerProps } from './DateRangePicker';
import { Button } from '../Button/Button';
import { closedCalendar } from '../DatePicker/date-picker.testing';
import { descriptionOf } from '../TextField/field.testing';

const onValueChange = fn(), onBlur = fn();
const values = () => onValueChange.mock.calls.map(([{ start, end }]) => `${start}/${end}`);
const STAY = { start: '2027-01-13', end: '2027-01-21' };

const meta = {
  title: 'Components/DateRangePicker/Behavior',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', countLabel: ({ nights }) => `${nights}泊`, onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 540 }}><Story /></div>],
  tags: ['!autodocs'],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

async function press(...names: (RegExp | string)[]) {
  for (const name of names) await userEvent.click(typeof name === 'string' ? button(name) : day(name));
}
/** Writes both, and goes on to the calendar button. */
async function write(canvas: HTMLElement, first: string, last: string) {
  for (const [input, text] of [[start(canvas), first], [end(canvas), last]] as const) {
    await userEvent.clear(input);
    if (text) await userEvent.type(input, text);
  }
  await userEvent.click(document.body);
}

/** The value changes with the button, and not with the days. */
export const Choosing: Story = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(summary()).toBeEmptyDOMElement();
    await expect([works('消す'), works('決定')]).toEqual([false, false]);
    await press(/1月29日/);
    await expect(summary()).toHaveTextContent('1月29日〜終わりの日を選んでください。');
    await expect([works('消す'), works('決定')]).toEqual([true, false]);
    await press('次の月', /2月2日/);
    await expect(summary()).toHaveTextContent('1月29日〜2月2日（4泊）');
    await expect(values()).toEqual([]);
    await press('決定');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-29/2027-02-02']);
    await expect([start(canvasElement).value, end(canvasElement).value]).toEqual(['2027/01/29', '2027/02/02']);
    await waitFor(() => expect(opener(canvasElement)).toHaveFocus());
    await expect(opener(canvasElement)).toHaveAccessibleName('日付を変更、2027年1月29日金曜日から2027年2月2日火曜日まで');
  },
};

/** The earlier day first, one day twice, and a third press. */
export const Order: Story = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await press(/1月20日/, /1月12日/);
    await expect(summary()).toHaveTextContent('1月12日〜20日（8泊）');
    await press(/1月15日/);
    await expect(summary()).toHaveTextContent('1月15日〜');
    await press(/1月15日/);
    await expect(summary()).toHaveTextContent('1月15日（0泊）');
    await expect(day(/1月15日/)).toHaveAccessibleName('2027年1月15日金曜日、始まりと終わりの日');
    await expect(bands()).toEqual([]);
    await press('決定');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-15/2027-01-15']);
  },
};

/** Closing in another way leaves everything as it was, also after clearing. */
export const Leaving: Story = {
  args: { defaultValue: STAY },
  render: (args) => <><DateRangePicker {...args} /><Button>次</Button></>,
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await press(/1月5日/, /1月8日/);
    await userEvent.keyboard('{Escape}');
    await closedCalendar();
    await expect(start(canvasElement)).toHaveValue('2027/01/13');
    await openCalendar(canvasElement);
    await expect(summary()).toHaveTextContent('1月13日〜21日（8泊）');
    await press('消す');
    await expect(button('消す')).toHaveFocus(); // it does not work any more, but the focus is not lost
    await expect([works('消す'), works('決定')]).toEqual([false, true]);
    await userEvent.keyboard('{Escape}');
    await closedCalendar();
    await expect(values()).toEqual([]);
    await expect(onBlur).not.toHaveBeenCalled();
    await waitFor(() => expect(opener(canvasElement)).toHaveFocus());
    await userEvent.tab();
    await expect(onBlur).toHaveBeenCalledTimes(1);
  },
};

export const Clearing: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await press('消す', '決定');
    await closedCalendar();
    await expect(values()).toEqual(['/']);
    await expect([start(canvasElement).value, end(canvasElement).value]).toEqual(['', '']);
  },
};

/** Only with the keyboard. The line of the preview goes along. */
export const Keyboard: Story = {
  args: { defaultValue: { start: '2027-01-30', end: '2027-01-30' } },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(focused()).toBe('2027年1月30日');
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await expect(bands()).toEqual([]);
    await userEvent.keyboard('{ArrowDown}');
    await expect(focused()).toBe('2027年2月5日');
    await expect(bands().map(({ ends }) => ends)).toEqual(['cut day']);
    await userEvent.keyboard(' ');
    await expect(focused()).toBe('2027年2月5日');
    for (const name of ['消す', '決定']) {
      await userEvent.tab();
      await expect(button(name)).toHaveFocus();
    }
    await userEvent.keyboard('{Enter}');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-29/2027-02-05']);
  },
};

/** What a screen reader gets: the ends, what is inside, and what cannot be chosen. */
export const Names: Story = {
  args: { defaultValue: STAY, allowUnavailableInside: true, isDateUnavailable: (date) => date === '2027-01-15' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
    const seen = [12, 13, 14, 15, 21, 22].map((n) => { const cell = day(new RegExp(`1月${n}日`)); return [cell.textContent!.replace(/^\d+2027年1月/, ''), cell.getAttribute('aria-selected'), cell.getAttribute('aria-disabled')]; });
    await expect(seen).toEqual([
      ['12日火曜日', 'false', null], ['13日水曜日、始まりの日', 'true', null], ['14日木曜日、期間の中', 'true', null],
      ['15日金曜日、期間の中', 'true', 'true'], ['21日木曜日、終わりの日', 'true', null], ['22日金曜日', 'false', null],
    ]);
  },
};

const taken = (date: string) => ['2027-01-10', '2027-01-20'].includes(date);
/** A range stops at the first day that is taken, on both sides. Before the first press, the days behind it can be chosen. */
export const OverUnavailable: Story = {
  args: { isDateUnavailable: taken },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    const off = () => screen.getAllByRole('gridcell').filter((cell) => cell.ariaDisabled === 'true').map((cell) => Number(cell.querySelector('[class*=number]')!.textContent));
    await expect(off()).toEqual([10, 20]);
    await press(/1月15日/);
    const all = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    await expect(off()).toEqual([...all(1, 10), ...all(20, 31)]);
    await press(/1月22日/); // nothing
    await expect(summary()).toHaveTextContent('1月15日〜');
    await press('次の月');
    await expect(day(/2月1日/)).toHaveAttribute('aria-disabled', 'true');
    await press('消す');
    await expect(day(/2月1日/)).not.toHaveAttribute('aria-disabled');
    await press('前の月', /1月21日/, /1月23日/, '決定');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-21/2027-01-23']);
    await write(canvasElement, '2027/1/19', '2027/1/21');
    await expect(descriptionOf(end(canvasElement))).toBe('間の1月20日が選べません。ほかの期間を入力してください。');
  },
};

export const OverUnavailableAllowed: Story = {
  args: { isDateUnavailable: taken, allowUnavailableInside: true },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await press(/1月15日/, /1月22日/, '決定');
    await closedCalendar();
    await write(canvasElement, '2027/1/19', '2027/1/21');
    await expect(values()).toEqual(['2027-01-15/2027-01-22', '2027-01-19/2027-01-21']);
  },
};

/** Both become a value when the user leaves the field. On the way from one to the other, nothing happens yet. */
export const Typing: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    const [first, last] = [start(canvasElement), end(canvasElement)];
    await userEvent.clear(first);
    await userEvent.type(first, '２０２７-2-1');
    await userEvent.tab();
    await expect(last).toHaveFocus();
    await expect(first).not.toHaveAttribute('aria-invalid'); // it is behind the old end
    await expect(values()).toEqual([]);
    await userEvent.clear(last);
    await userEvent.type(last, '20270203{Enter}');
    await expect(values()).toEqual(['2027-02-01/2027-02-03']);
    await expect([first.value, last.value]).toEqual(['2027/02/01', '2027/02/03']);
  },
};

/** One error for the two, at the input that is wrong. The texts stay, and the value is empty. */
export const Errors: Story = {
  args: { defaultValue: STAY, min: '2027-01-10', error: undefined },
  play: async ({ canvasElement }) => {
    const inputs = { start: start(canvasElement), end: end(canvasElement) };
    const cases = [
      ['2027/2/2', '2027/1/29', 'end', '終わりは、始まりの日以降にしてください。'],
      ['2027/1/29', '', 'end', '終わりの日も入力してください。'],
      ['', '2027/1/29', 'start', '始まりの日も入力してください。'],
      ['2027/2/30', 'あした', 'start', '2月30日はありません。日付を確認してください。'],
      ['2027/1/29', 'あした', 'end', '日付を「2027/01/15」の形で入力してください。'],
      ['2027/1/9', '2027/1/12', 'start', '2027/01/10以降の日付を入力してください。'],
    ] as const;
    for (const [first, last, at, message] of cases) {
      await write(canvasElement, first, last);
      await expect([inputs.start.ariaInvalid, inputs.end.ariaInvalid]).toEqual(at === 'start' ? ['true', null] : [null, 'true']);
      await expect([descriptionOf(inputs.start), descriptionOf(inputs.end)]).toEqual([message, message]);
      await expect([inputs.start.validity.customError, inputs.end.validity.customError]).toEqual([at === 'start', at === 'end']);
    }
    await expect(values()).toEqual(['/']); // once: it stays empty
    await write(canvasElement, '2027/1/29', '2027/1/29');
    await expect(values()).toEqual(['/', '2027-01-29/2027-01-29']);
    await expect(inputs.start.validity.valid && inputs.end.validity.valid).toBe(true);
  },
};

/** The calendar takes over what is typed, also only the first day, and a choice replaces an error. */
export const FromTheTextToTheCalendar: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.type(start(canvasElement), '2028/2/28');
    await openCalendar(canvasElement);
    await expect(focused()).toBe('2028年2月28日');
    await expect(summary()).toHaveTextContent('2月28日〜');
    await press(/2月29日/, '決定');
    await closedCalendar();
    await expect(values()).toEqual(['2028-02-28/2028-02-29']);
    await write(canvasElement, '2028/2/29', '2028/2/28');
    await expect(end(canvasElement)).toHaveAttribute('aria-invalid', 'true');
    await openCalendar(canvasElement);
    await press('消す', '決定'); // an empty field is a choice too
    await closedCalendar();
    await expect(end(canvasElement)).not.toHaveAttribute('aria-invalid');
    await expect([start(canvasElement).value, end(canvasElement).value]).toEqual(['', '']);
  },
};

/** Over the turn of the year, over a leap day, and a whole year, where the years are needed. */
export const LongRanges: Story = {
  args: { countLabel: ({ days }) => `${days}日間` },
  play: async ({ canvasElement }) => {
    for (const [first, last, text] of [
      ['2027/12/31', '2028/1/1', '12月31日〜1月1日（2日間）'], ['2028/2/28', '2028/3/1', '2月28日〜3月1日（3日間）'], ['2027/1/5', '2028/1/5', '2027年1月5日〜2028年1月5日（366日間）'],
    ]) {
      await write(canvasElement, first!, last!);
      await openCalendar(canvasElement);
      await expect(summary()).toHaveTextContent(text!);
      await userEvent.keyboard('{Escape}');
      await closedCalendar();
    }
  },
};

function WithParent(args: DateRangePickerProps) {
  const [value, setValue] = useState<DateRange>(STAY);
  return <><DateRangePicker {...args} value={value} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} /><Button onClick={() => setValue({ start: '2027-05-01', end: '2027-05-03' })}>5月にする</Button></>;
}
/** The parent keeps the value. Another one from the parent replaces the texts, also wrong ones. */
export const Controlled: Story = {
  render: WithParent,
  play: async ({ canvasElement }) => {
    await write(canvasElement, '2027/2/30', '2027/3/1');
    await expect(values()).toEqual(['/']);
    await userEvent.click(within(canvasElement).getByRole('button', { name: '5月にする' }));
    await expect([start(canvasElement).value, end(canvasElement).value]).toEqual(['2027/05/01', '2027/05/03']);
    await expect(start(canvasElement)).not.toHaveAttribute('aria-invalid');
  },
};
