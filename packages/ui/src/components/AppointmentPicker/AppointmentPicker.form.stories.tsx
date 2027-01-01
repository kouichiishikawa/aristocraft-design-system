import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { button, closedCalendar, day, field, openCalendar, sent, StoryPicker, time, timesOf } from './appointment-picker.testing';
import { Button } from '../Button/Button';

const onSubmit = fn();
const VISIT = '2027-01-15T13:00';

const meta = {
  title: 'Components/AppointmentPicker/Form',
  component: StoryPicker,
  args: { label: '来店の日時', today: '2027-01-06', times: timesOf, name: 'visit' },
  beforeEach: () => { onSubmit.mockClear(); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <StoryPicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof StoryPicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const form = (canvas: HTMLElement) => canvas.querySelector('form')!;

/** A required field stops the form, and gets the focus. */
export const Form: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const press = (name: string) => userEvent.click(within(canvasElement).getByRole('button', { name }));
    await press('送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(field(canvasElement)).toHaveFocus());
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月15日/));
    await userEvent.click(time('13:00'));
    await expect(sent(form(canvasElement))).toEqual({ visit: '' }); // not yet
    await userEvent.click(button('決定'));
    await closedCalendar();
    await press('送信');
    await expect(onSubmit.mock.calls).toEqual([[{ visit: VISIT }]]);
    await press('元に戻す');
    await waitFor(() => expect(field(canvasElement)).toHaveTextContent('日時を選ぶ'));
    await expect(sent(form(canvasElement))).toEqual({ visit: '' });
  },
};

/** A day without a time does not go through, and a reset takes it back too. */
export const FormInline: Story = {
  args: { inline: true, required: true },
  play: async ({ canvasElement }) => {
    const press = (name: string) => userEvent.click(within(canvasElement).getByRole('button', { name }));
    await userEvent.click(day(/1月15日/));
    await press('送信');
    await expect(onSubmit).not.toHaveBeenCalled();
    await press('元に戻す');
    await waitFor(() => expect(day(/1月15日/)).toHaveAttribute('aria-selected', 'false'));
    await userEvent.click(day(/1月15日/));
    await userEvent.click(time('13:00'));
    await press('送信');
    await expect(onSubmit.mock.calls).toEqual([[{ visit: VISIT }]]); // and nothing of the radios
  },
};

/** Nobody can fill it in, so it does not stop the form. */
export const FormReadOnlyEmpty: Story = {
  args: { required: true, readOnly: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '送信' }));
    await expect(onSubmit.mock.calls).toEqual([[{ visit: '' }]]);
  },
};

export const FormDisabled: Story = {
  args: { defaultValue: VISIT, disabled: true },
  play: async ({ canvasElement }) => { await expect(sent(form(canvasElement))).toEqual({}); },
};
export const FormReadOnly: Story = {
  args: { defaultValue: VISIT, readOnly: true },
  play: async ({ canvasElement }) => { await expect(sent(form(canvasElement))).toEqual({ visit: VISIT }); },
};
