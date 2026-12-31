import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { end, sent, start } from './date-range-picker.testing';
import { DateRangePicker, type DateRangePickerProps } from './DateRangePicker';
import { Button } from '../Button/Button';

const onSubmit = fn();
const STAY = { start: '2027-01-13', end: '2027-01-21' }, SENT = { from: '2027-01-13', to: '2027-01-21' };

const meta = {
  title: 'Components/DateRangePicker/Form',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', startName: 'from', endName: 'to' },
  beforeEach: () => { onSubmit.mockClear(); },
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

/** The form gets the two days under their names. A required field stops it, and so does half a range. */
export const Form: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const [first, last] = [start(canvasElement), end(canvasElement)], press = (name: string) => userEvent.click(within(canvasElement).getByRole('button', { name }));
    await press('送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect([first.validity.valueMissing, last.validity.valueMissing]).toEqual([true, true]);
    await userEvent.type(first, '2027/1/13');
    await userEvent.type(last, '2027/1/21{Enter}');
    await expect(onSubmit.mock.calls).toEqual([[SENT]]);
    await userEvent.clear(last);
    await userEvent.type(last, '2027/1/1');
    await press('送信');
    await expect(onSubmit).toHaveBeenCalledTimes(1);
    await expect(sent(first.form!)).toEqual({ from: '', to: '' });
    await press('元に戻す');
    await waitFor(() => expect([first.value, last.value]).toEqual(['', '']));
    await expect(last).not.toHaveAttribute('aria-invalid');
  },
};

export const FormReset: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    const last = end(canvasElement);
    await userEvent.clear(last);
    await userEvent.type(last, '2027/1/14{Enter}');
    await expect(sent(last.form!)).toEqual({ from: '2027-01-13', to: '2027-01-14' });
    await userEvent.click(within(canvasElement).getByRole('button', { name: '元に戻す' }));
    await waitFor(() => expect(last).toHaveValue('2027/01/21'));
    await expect(sent(last.form!)).toEqual(SENT);
  },
};

export const FormDisabled: Story = {
  args: { defaultValue: STAY, disabled: true },
  play: async ({ canvasElement }) => { await expect(sent(start(canvasElement).form!)).toEqual({}); },
};
export const FormReadOnly: Story = {
  args: { defaultValue: STAY, readOnly: true },
  play: async ({ canvasElement }) => { await expect(sent(start(canvasElement).form!)).toEqual(SENT); },
};
