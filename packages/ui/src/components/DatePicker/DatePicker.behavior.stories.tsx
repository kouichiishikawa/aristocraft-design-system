import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { canPress } from '../Button/press.testing';
import { withMedia, withScreen } from '../Dialog/overlay.testing';
import { descriptionOf } from '../TextField/field.testing';
import { closedCalendar, day, field, focused, heading, openCalendar, opener, type } from './date-picker.testing';
import { DatePicker, type DatePickerProps } from './DatePicker';

const onValueChange = fn(), onBlur = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);

const meta = {
  title: 'Components/DatePicker/Behavior',
  component: DatePicker,
  args: { label: '公開日', today: '2027-01-06', onValueChange, onBlur },
  beforeEach: () => { [onValueChange, onBlur].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 440 }}><Story /></div>],
  tags: ['!autodocs'],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What is typed gets one form when the user leaves the field, and not before. */
export const Typing: Story = {
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    for (const text of ['2027-1-5', '２０２７／１／５', '2027年1月5日', '20270105', '2027ー1ー5', ' 2027.01.05 ']) {
      await type(input, '');
      onValueChange.mockClear();
      await userEvent.type(input, text);
      await expect(values()).toEqual([]);
      await expect(input).toHaveValue(text);
      await userEvent.tab();
      await expect([text, input.value, ...values()]).toEqual([text, '2027/01/05', '2027-01-05']);
    }
    await type(input, '2028/2/29'); // a leap year
    await expect(values().at(-1)).toBe('2028-02-29');
  },
};

/** The text stays as it is, one error says what is wrong, and the form does not get the old day. */
export const Errors: Story = {
  args: { defaultValue: '2027-01-15', min: '2027-01-10', max: '2027-03-31', isDateUnavailable: (date) => date === '2027-01-17', error: undefined },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    const cases = [
      ['2027/2/30', '2027/2/30', '2月30日はありません。日付を確認してください。'],
      ['2027/2/29', '2027/2/29', '2月29日はありません。日付を確認してください。'],
      ['あした', 'あした', '日付を「2027/01/15」の形で入力してください。'],
      ['27/1/5', '27/1/5', '日付を「2027/01/15」の形で入力してください。'],
      ['2027/1/9', '2027/01/09', '2027/01/10以降の日付を入力してください。'],
      ['2027/4/1', '2027/04/01', '2027/03/31以前の日付を入力してください。'],
      ['2027/1/17', '2027/01/17', '1月17日は選べません。ほかの日付を入力してください。'],
    ];
    for (const [typed, shown, message] of cases) {
      await type(input, typed!);
      await expect([input.value, descriptionOf(input)]).toEqual([shown, message]);
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(input.validity.customError).toBe(true);
    }
    await expect(values()).toEqual(['']); // once: it stays empty
    await userEvent.type(input, '{Backspace}'); // on it again: the error goes
    await expect(input).not.toHaveAttribute('aria-invalid');
    await type(input, '2027/1/20');
    await expect(values()).toEqual(['', '2027-01-20']);
    await expect(input.validity.valid).toBe(true);
  },
};

/** A press chooses, closes and gives the focus back. */
export const Choosing: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(focused()).toBe('2027年1月15日');
    await userEvent.click(day(/1月20日/));
    await closedCalendar();
    await expect(field(canvasElement)).toHaveValue('2027/01/20');
    await expect(values()).toEqual(['2027-01-20']);
    await waitFor(() => expect(opener(canvasElement)).toHaveFocus());
    await expect(opener(canvasElement)).toHaveAccessibleName('日付を変更、2027年1月20日水曜日');
    await openCalendar(canvasElement);
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-20', '2027-01-21']);
    await openCalendar(canvasElement);
    await userEvent.keyboard('{ArrowRight}{Escape}');
    await closedCalendar();
    await waitFor(() => expect(opener(canvasElement)).toHaveFocus());
    await expect(values()).toHaveLength(2);
    await userEvent.click(opener(canvasElement)); // the button also closes it
    await screen.findByRole('dialog');
    await userEvent.click(opener(canvasElement));
    await closedCalendar();
  },
};

/** Text that is no date does not open the calendar on a wrong day, and a choice replaces it. */
export const ChoosingAfterError: Story = {
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await type(input, '2027/2/30');
    await openCalendar(canvasElement);
    await expect(focused()).toBe('2027年1月6日'); // today
    await userEvent.click(day(/1月8日/));
    await expect(input).toHaveValue('2027/01/08');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.clear(input);
    await userEvent.type(input, '2028/2/29');
    await openCalendar(canvasElement); // straight from the text
    await expect(focused()).toBe('2028年2月29日');
  },
};

/** The day where the user is, and no other: near midnight the one in UTC can be the day before or after. Run it with TZ set, too. */
export const Today: Story = {
  args: { today: undefined },
  play: async ({ canvasElement }) => {
    const now = new Date(), here = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
    await openCalendar(canvasElement);
    await expect(focused()).toBe(here);
    await expect(document.activeElement).toHaveAttribute('aria-current', 'date');
  },
};

export const Keyboard: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    const steps = [
      ['{ArrowRight}', '2027年1月16日'], ['{ArrowDown}', '2027年1月23日'], ['{ArrowLeft}', '2027年1月22日'], ['{ArrowUp}', '2027年1月15日'],
      ['{Home}', '2027年1月10日'], ['{End}', '2027年1月16日'],
      ['{PageUp}', '2026年12月16日'], ['{PageDown}{PageDown}', '2027年2月16日'],
      ['{Shift>}{PageDown}{/Shift}', '2028年2月16日'], ['{Shift>}{PageUp}{/Shift}', '2027年2月16日'],
    ];
    for (const [press, to] of steps) {
      await userEvent.keyboard(press!);
      await expect([press, focused()]).toEqual([press, to]);
    }
    await expect(screen.getByRole('grid')).toHaveAccessibleName('2027年2月');
    await expect(screen.getAllByRole('gridcell').filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
    const dialog = screen.getByRole('dialog'), stops: (string | null)[] = [];
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
      stops.push(document.activeElement!.getAttribute('aria-label') ?? focused());
    }
    await expect(stops).toEqual(['2027年2月、月を選ぶ', '前の月', '次の月', '2027年2月16日']);
  },
};

/** The end of a month, a leap day and the turn of the year. */
export const KeyboardAtTheEdges: Story = {
  args: { defaultValue: '2027-12-31' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    for (const [press, to] of [
      ['{ArrowRight}', '2028年1月1日'], ['{ArrowLeft}', '2027年12月31日'], ['{PageDown}{PageDown}', '2028年2月29日'], ['{Shift>}{PageDown}{/Shift}', '2029年2月28日'],
    ]) {
      await userEvent.keyboard(press!);
      await expect([press, focused()]).toEqual([press, to]);
    }
  },
};

/** The keyboard stops at the first and the last day, and the buttons at their months. It goes to a day that is taken. */
export const Limits: Story = {
  args: { defaultValue: '2027-01-15', min: '2027-01-14', max: '2027-02-10', isDateUnavailable: (date) => date === '2027-01-16' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(screen.getByRole('button', { name: '前の月' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await expect(focused()).toBe('2027年1月16日');
    await expect(values()).toEqual([]);
    await userEvent.keyboard('{PageUp}');
    await expect(focused()).toBe('2027年1月14日');
    const next = screen.getByRole('button', { name: '次の月' });
    await userEvent.click(next);
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(day(/2月11日/)).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(heading());
    await expect(day('2027年3月')).toHaveAttribute('aria-disabled', 'true');
    await expect(day('2027年1月')).not.toHaveAttribute('aria-disabled');
  },
};

/** A press on a day or a month that cannot be chosen moves the keyboard there too: the arrows go on from it. */
export const ArrowsAfterAPress: Story = {
  args: { defaultValue: '2027-03-15', min: '2027-03-04', isDateUnavailable: (date) => date === '2027-03-20' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    const stop = () => screen.getAllByRole('gridcell').filter((cell) => cell.tabIndex === 0);
    await userEvent.click(day(/3月20日/));
    await expect([focused(), ...stop()]).toEqual(['2027年3月20日', day(/3月20日/)]);
    await userEvent.keyboard('{ArrowRight}');
    await expect(focused()).toBe('2027年3月21日');
    await userEvent.click(day(/3月2日/)); // before the first one: to the nearest that can be reached
    await expect(focused()).toBe('2027年3月4日');
    await userEvent.click(heading());
    await userEvent.click(day('2027年1月'));
    await expect([document.activeElement, ...stop()]).toEqual([day('2027年3月'), day('2027年3月')]);
    await expect(values()).toEqual([]);
  },
};

export const ChoosingAMonth: Story = {
  args: { defaultValue: '2027-01-31' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(heading());
    await expect(heading()).toHaveAccessibleName('2027年、日を選ぶ');
    await userEvent.click(heading()); // back
    await expect(day(/1月31日/)).toBeVisible();
    await userEvent.click(heading());
    await userEvent.click(screen.getByRole('button', { name: '次の年' }));
    await userEvent.click(day('2028年2月'));
    await expect(focused()).toBe('2028年2月29日');
    await userEvent.click(heading());
    day('2028年2月').focus();
    for (const [press, name] of [['{ArrowDown}', '2028年5月'], ['{Home}', '2028年4月'], ['{End}', '2028年6月'], ['{PageUp}', '2027年6月'], ['{ArrowUp}{ArrowUp}', '2026年12月']]) {
      await userEvent.keyboard(press!);
      await expect(day(name!)).toHaveFocus();
    }
    await expect(values()).toEqual([]);
  },
};

function WithParent(args: DatePickerProps) {
  const [value, setValue] = useState('2027-01-15');
  return <><DatePicker {...args} value={value} onValueChange={(next) => { args.onValueChange?.(next); setValue(next); }} /><Button onClick={() => setValue('2027-05-01')}>5月1日にする</Button></>;
}
/** The parent keeps the value. Another one from the parent replaces the text, also a wrong one. */
export const Controlled: Story = {
  render: WithParent,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await type(input, '2027/2/30');
    await expect([input.value, ...values()]).toEqual(['2027/2/30', '']);
    await userEvent.click(within(canvasElement).getByRole('button', { name: '5月1日にする' }));
    await expect(input).toHaveValue('2027/05/01');
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
};

/** Going to the calendar is not leaving the field. */
export const Leaving: Story = {
  render: (args) => <><DatePicker {...args} /><Button>次</Button></>,
  play: async ({ canvasElement }) => {
    await userEvent.click(field(canvasElement));
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月8日/));
    await closedCalendar();
    await waitFor(() => expect(opener(canvasElement)).toHaveFocus());
    await expect(onBlur).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: '次' })).toHaveFocus();
    await expect(onBlur).toHaveBeenCalledTimes(1);
  },
};

export const LessMotion: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withMedia('prefers-reduced-motion', 'reduce', async () => {
      const dialog = await openCalendar(canvasElement);
      await expect([getComputedStyle(dialog).transitionDuration, getComputedStyle(day(/1月8日/)).transitionDuration]).toEqual(['0.1s', '0s']);
    });
  },
};

/** A slow phone: the timer of the press runs after the sheet has opened. It leaves the focus on the day. */
export const LatePress: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(375, 667, async () => {
      const button = opener(canvasElement), { setTimeout } = window;
      let late = () => {};
      window.setTimeout = ((run: () => void) => { late = run; return 0; }) as typeof window.setTimeout;
      fireEvent.mouseDown(button);
      window.setTimeout = setTimeout;
      fireEvent.click(button);
      await waitFor(() => expect(document.activeElement).toHaveAttribute('role', 'gridcell'));
      late();
      await expect(document.activeElement).toHaveAttribute('role', 'gridcell');
    });
  },
};
