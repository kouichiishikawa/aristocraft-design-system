import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { button, day, openCalendar, works } from './date-range-picker.testing';
import { DateRangePicker } from './DateRangePicker';
import { closedCalendar } from '../DatePicker/date-picker.testing';

const onValueChange = fn();
const values = () => onValueChange.mock.calls.map(([{ start, end }]) => `${start}/${end}`);
let book: (day: string) => void;

const meta = {
  title: 'Components/DateRangePicker/Booked',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', onValueChange },
  beforeEach: () => { onValueChange.mockClear(); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 540 }}><Story /></div>],
  render: function Booking(args) {
    const [booked, setBooked] = useState('');
    book = setBooked;
    return <DateRangePicker {...args} isDateUnavailable={(date) => date === booked} />;
  },
  tags: ['!autodocs'],
} satisfies Meta<typeof DateRangePicker>;

export default meta;

/** A day is taken while the calendar is open. What was already the value can stay. */
export const TakenMeanwhile: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月15日/));
    await userEvent.click(day(/1月18日/));
    await expect(works('決定')).toBe(true);
    book('2027-01-16');
    await waitFor(() => expect(day(/1月16日/)).toHaveAttribute('aria-disabled', 'true'));
    await expect(works('決定')).toBe(false);
    await userEvent.click(button('決定'));
    await expect(values()).toEqual([]);
    await userEvent.click(day(/1月17日/));
    await userEvent.click(day(/1月18日/));
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(values()).toEqual(['2027-01-17/2027-01-18']);
    book('2027-01-18');
    await openCalendar(canvasElement);
    await waitFor(() => expect(day(/1月18日/)).toHaveAttribute('aria-disabled', 'true'));
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(values()).toHaveLength(1);
  },
};
