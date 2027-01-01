import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { button, closedCalendar, day, field, focused, isClosed, news, openCalendar, StoryPicker, summary, time, TIMES, timesOf, works } from './appointment-picker.testing';
import type { AppointmentTime } from './AppointmentPicker';
import { Button } from '../Button/Button';
import { canPress } from '../Button/press.testing';
import { keys } from '../Dialog/overlay.testing';

const onValueChange = fn(), onBlur = fn(), onDateShown = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const VISIT = '2027-01-15T13:00';

const meta = {
  title: 'Components/AppointmentPicker/Behavior',
  component: StoryPicker,
  args: { label: '来店の日時', today: '2027-01-06', times: timesOf, isDateUnavailable: isClosed, onValueChange, onDateShown },
  beforeEach: () => { [onValueChange, onBlur, onDateShown].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 660 }}><Story /></div>],
  tags: ['!autodocs'],
} satisfies Meta<typeof StoryPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value changes with the button, and not before. Another day has no time yet. */
export const Choosing: Story = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect([works('消す'), works('決定')]).toEqual([false, false]);
    await userEvent.click(day(/1月15日/));
    await expect(day(/1月15日/)).toHaveFocus();
    await expect(summary()).toHaveTextContent('1月15日（金）');
    await expect(news()).toHaveTextContent('1月15日（金）の時間 空いている時間は4個です。');
    await expect([works('消す'), works('決定')]).toEqual([true, false]);
    await userEvent.click(time('13:00'));
    await expect([works('決定'), summary().textContent]).toEqual([true, '1月15日（金）13:00']);
    await userEvent.click(day(/1月15日/)); // the same day again keeps the time
    await expect(time('13:00')).toBeChecked();
    await userEvent.click(day(/1月19日/));
    await expect(time('13:00')).not.toBeChecked();
    await expect(works('決定')).toBe(false);
    await userEvent.click(time('10:30'));
    await expect(values()).toEqual([]);
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-19T10:30']);
    await expect(field(canvasElement)).toHaveTextContent('1月19日（火）10:30');
    await waitFor(() => expect(field(canvasElement)).toHaveFocus());
    await expect(onDateShown.mock.calls).toEqual([['2027-01-15'], ['2027-01-19']]);
  },
};

/** What cannot be chosen takes no press, and a screen reader is told. */
export const Unavailable: Story = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月17日/)); // a Sunday
    await expect(summary()).toHaveTextContent('日時を選んでください');
    await expect(day(/1月17日/)).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(day(/1月15日/));
    await userEvent.click(time('10:00'), { pointerEventsCheck: 0 });
    await expect(time('10:00')).not.toBeChecked();
    await expect(time('10:00')).toBeDisabled();
    await expect(works('決定')).toBe(false);
  },
};

/** Closing in another way leaves everything as it was, also after clearing. */
export const Leaving: Story = {
  args: { defaultValue: VISIT, onBlur },
  render: (args) => <><StoryPicker {...args} /><Button>次</Button></>,
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(button('消す'));
    await expect(button('消す')).toHaveFocus();
    await expect([works('消す'), works('決定')]).toEqual([false, true]);
    await userEvent.keyboard('{Escape}');
    await closedCalendar();
    await expect(field(canvasElement)).toHaveTextContent('1月15日（金）13:00');
    await expect(values()).toEqual([]);
    await expect(onBlur).not.toHaveBeenCalled();
    await waitFor(() => expect(field(canvasElement)).toHaveFocus());
    await userEvent.tab();
    await expect(onBlur).toHaveBeenCalledTimes(1);
  },
};

export const Clearing: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(button('消す'));
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(values()).toEqual(['']);
    await expect(field(canvasElement)).toHaveTextContent('日時を選ぶ');
  },
};

/** Only with real keys: open, a day, on to the times, past the ones that are taken, and the button. */
export const Keyboard: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    field(canvasElement).focus();
    await keys('{Enter}');
    await waitFor(() => expect(focused()).toBe('2027年1月15日'));
    await keys('{ArrowUp}{Enter}{Tab}');
    await expect(time('10:30')).toHaveFocus(); // 10:00 is taken
    await keys('{ArrowRight}');
    await expect([document.activeElement, summary().textContent]).toEqual([time('11:00'), '1月8日（金）11:00']);
    await keys('{Tab}');
    await expect(button('消す')).toHaveFocus();
    await keys('{Tab}{Enter}');
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-08T11:00']);
  },
};

/** On the page each press counts. What is sent is what is seen: another day without a time is no value. */
export const InlineChoosing: Story = {
  args: { inline: true, onBlur },
  play: async () => {
    await userEvent.click(day(/1月15日/));
    await expect(day(/1月15日/)).toHaveAttribute('aria-selected', 'true');
    await expect(values()).toEqual([]);
    await userEvent.click(time('13:00'));
    await userEvent.click(time('13:30'));
    await userEvent.click(day(/1月19日/));
    await expect(day(/1月19日/)).toHaveAttribute('aria-selected', 'true');
    await expect(screen.queryByRole('radio', { checked: true })).toBeNull();
    await expect(values()).toEqual(['2027-01-15T13:00', '2027-01-15T13:30', '']);
    await expect(onBlur).not.toHaveBeenCalled();
    time('10:30').focus();
    await userEvent.tab();
    await expect(onBlur).toHaveBeenCalledTimes(1);
  },
};

let answer: (times: AppointmentTime[] | null) => void;
/** The times come later, and one is taken while the calendar is open. What was already the value can stay. */
export const TakenMeanwhile: Story = {
  render: function Booking(args) {
    const [times, setTimes] = useState<AppointmentTime[] | null>(null);
    answer = setTimes;
    return <StoryPicker {...args} times={() => times} />;
  },
  play: async ({ canvasElement }) => {
    const taken = TIMES.map((slot) => (slot.time === '13:00' ? { ...slot, disabled: true } : slot));
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月15日/));
    await expect(news()).toHaveTextContent('空いている時間を確認しています。');
    answer(TIMES);
    await userEvent.click(await screen.findByRole('radio', { name: '13:00' }));
    await expect(works('決定')).toBe(true);
    answer(taken);
    await waitFor(() => expect(works('決定')).toBe(false));
    await expect(time('13:00')).toBeChecked(); // it still tells what was chosen
    await userEvent.click(button('決定'));
    await expect(values()).toEqual([]);
    answer(TIMES);
    await waitFor(() => expect(works('決定')).toBe(true));
    await userEvent.click(button('決定'));
    await closedCalendar();
    answer(taken);
    await openCalendar(canvasElement);
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(values()).toEqual([VISIT]);
  },
};

/** What is no day and time is no value, and is not sent. */
export const WrongValue: Story = {
  render: (args) => <>{['2027-02-30T10:00', '2027-01-15', '2027-01-15T24:00', '2027-01-15T13:00Z'].map((value) => <StoryPicker key={value} {...args} label={value} defaultValue={value} name="at" />)}</>,
  play: async ({ canvasElement }) => {
    for (const input of canvasElement.querySelectorAll<HTMLInputElement>('[name=at]')) await expect(input.value).toBe('');
  },
};
