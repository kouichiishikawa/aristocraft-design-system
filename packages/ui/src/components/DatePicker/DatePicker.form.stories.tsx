import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { day, field, sent, type } from './date-picker.testing';
import { DatePicker, type DatePickerProps } from './DatePicker';

const onSubmit = fn();

const meta = {
  title: 'Components/DatePicker/Form',
  component: DatePicker,
  args: { label: '公開日', today: '2027-01-06' },
  beforeEach: () => { onSubmit.mockClear(); },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 440 }}><Story /></div>],
  tags: ['!autodocs'],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

function InForm(args: DatePickerProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <DatePicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
    </form>
  );
}

/** The form gets `2027-01-15`, also with Enter in the text. A required field stops it, and a reset brings the first day back. */
export const Form: Story = {
  args: { name: 'date', required: true },
  render: InForm,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement), form = input.form!, press = (name: string) => userEvent.click(within(canvasElement).getByRole('button', { name }));
    await press('送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(input.validity.valueMissing).toBe(true);
    await userEvent.type(input, '2027/1/15{Enter}');
    await expect(onSubmit).toHaveBeenLastCalledWith({ date: '2027-01-15' });
    await type(input, '2027/2/30');
    await press('送信');
    await expect(onSubmit).toHaveBeenCalledTimes(1);
    await expect(sent(form)).toEqual({ date: '' });
    await press('元に戻す');
    await waitFor(() => expect(input).toHaveValue(''));
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
};

export const FormReset: Story = {
  args: { name: 'date', defaultValue: '2027-01-15' },
  render: InForm,
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await type(input, '2027/3/1');
    await expect(sent(input.form!)).toEqual({ date: '2027-03-01' });
    await userEvent.click(within(canvasElement).getByRole('button', { name: '元に戻す' }));
    await waitFor(() => expect(input).toHaveValue('2027/01/15'));
    await expect(sent(input.form!)).toEqual({ date: '2027-01-15' });
  },
};

export const FormDisabled: Story = {
  args: { name: 'date', defaultValue: '2027-01-15', disabled: true },
  render: InForm,
  play: async ({ canvasElement }) => { await expect(sent(field(canvasElement).form!)).toEqual({}); },
};
export const FormReadOnly: Story = {
  args: { name: 'date', defaultValue: '2027-01-15', readOnly: true },
  render: InForm,
  play: async ({ canvasElement }) => { await expect(sent(field(canvasElement).form!)).toEqual({ date: '2027-01-15' }); },
};
