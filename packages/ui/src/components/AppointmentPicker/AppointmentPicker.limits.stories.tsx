import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { button, closedCalendar, day, field, openCalendar, sent, StoryPicker, time, TIMES } from './appointment-picker.testing';
import type { AppointmentTime } from './AppointmentPicker';
import { Button } from '../Button/Button';

type Args = ComponentProps<typeof StoryPicker>;
const onValueChange = fn(), onBlur = fn(), onSubmit = fn();
const values = () => onValueChange.mock.calls.map(([value]) => value);
const TAKEN = '10:00は空いていません。ほかの日時を選んでください。';

/** A time from the app that cannot be chosen stops the form, and its error is shown once the user has left. */
const meta = {
  title: 'Components/AppointmentPicker/Limits',
  component: StoryPicker,
  args: {
    label: '来店の日時', name: 'visit', today: '2027-01-06', min: '2027-01-10', max: '2027-01-20', times: () => TIMES,
    isDateUnavailable: (date) => date === '2027-01-17', onValueChange, onBlur,
  },
  beforeEach: () => { [onValueChange, onBlur, onSubmit].forEach((mock) => mock.mockClear()); },
  decorators: [(Story) => <div style={{ maxWidth: 312 }}><Story /></div>],
  render: (args: Args) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(sent(event.currentTarget)); }}>
      <StoryPicker {...args} />
      <Button type="submit">送信</Button><Button type="reset">元に戻す</Button>
    </form>
  ),
  tags: ['!autodocs'],
} satisfies Meta<typeof StoryPicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const press = (canvas: HTMLElement, name: string) => userEvent.click(within(canvas).getByRole('button', { name }));
const formOf = (canvas: HTMLElement) => canvas.querySelector('form')!;
/** The one that the browser checks. */
const checked = (canvas: HTMLElement) => canvas.querySelector<HTMLInputElement>('[name=visit]')!;
/** The error on the screen, and that the field, or on the page the group, is told to belong to it. */
function told(canvas: HTMLElement) {
  const owner = within(canvas).queryByRole('combobox') ?? within(canvas).getByRole('group', { name: '来店の日時' });
  const text = owner.getAttribute('aria-describedby') && document.getElementById(owner.getAttribute('aria-describedby')!)!.textContent;
  return owner.role === 'combobox' && !owner.ariaInvalid ? null : text || null;
}
/** Goes in and out again without choosing anything. */
async function leave(canvas: HTMLElement) {
  const before = onBlur.mock.calls.length;
  (within(canvas).queryByRole('combobox') ?? within(canvas).getAllByRole('gridcell').find((cell) => cell.tabIndex === 0)!).focus();
  await userEvent.click(document.body);
  await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(before + 1));
}

const WRONG = [
  ['2027-01-09T13:00', '2027/01/10以降の日を選んでください。'],
  ['2027-01-21T13:00', '2027/01/20以前の日を選んでください。'],
  ['2027-01-17T13:00', '1月17日は選べません。ほかの日を選んでください。'],
  ['2027-01-15T10:00', TAKEN],
  ['2027-01-15T12:00', '12:00は空いていません。ほかの日時を選んでください。'], // not one of the times
] as const;

const stops = (inline: boolean): Story => ({
  args: { inline },
  render: (args) => <>{WRONG.map(([value]) => <div key={value} data-testid={value}>{meta.render({ ...args, defaultValue: value })}</div>)}</>,
  play: async ({ canvasElement }) => {
    for (const [value, error] of WRONG) {
      const one = within(canvasElement).getByTestId(value);
      await expect([value, told(one), formOf(one).checkValidity(), told(one)]).toEqual([value, null, false, null]);
      await expect(checked(one).validationMessage).toBe(error); // what the browser shows
      await press(one, '送信');
      await expect(one.contains(document.activeElement)).toBe(true);
      await leave(one);
      await expect(told(one)).toBe(error);
      await expect(sent(formOf(one))).toEqual({ visit: value }); // not taken away
      await press(one, '元に戻す');
      await waitFor(() => expect(told(one)).toBeNull());
    }
    await expect([values(), onSubmit.mock.calls]).toEqual([[], []]);
  },
});
export const Supplied = stops(false);
export const SuppliedInline = stops(true);

/** To open the calendar is not to leave. The old time can be confirmed again, and is then still wrong; another one is right. */
export const Corrected: Story = {
  args: { defaultValue: '2027-01-15T10:00' },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(button('決定'));
    await closedCalendar();
    await waitFor(() => expect(field(canvasElement)).toHaveFocus());
    await expect(told(canvasElement)).toBeNull();
    await userEvent.tab();
    await expect(told(canvasElement)).toBe(TAKEN);
    await openCalendar(canvasElement);
    await userEvent.click(time('13:00'));
    await userEvent.click(button('決定'));
    await closedCalendar();
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect([values(), onSubmit.mock.calls]).toEqual([['2027-01-15T13:00'], [[{ visit: '2027-01-15T13:00' }]]]);
  },
};
export const CorrectedInline: Story = {
  args: { inline: true, defaultValue: '2027-01-15T10:00' },
  play: async ({ canvasElement }) => {
    await leave(canvasElement);
    await expect(told(canvasElement)).toBe(TAKEN);
    await userEvent.click(time('13:00'));
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ visit: '2027-01-15T13:00' }]]);
  },
};

/** The own error comes before the one of the app, which is still there afterwards. */
export const WithError: Story = {
  args: { defaultValue: '2027-01-15T10:00', error: 'この時間は埋まりました。ほかの時間を選んでください。' },
  play: async ({ canvasElement }) => {
    await expect(told(canvasElement)).toBe('この時間は埋まりました。ほかの時間を選んでください。');
    await leave(canvasElement);
    await expect(told(canvasElement)).toBe(TAKEN);
  },
};

export const English: Story = {
  args: { locale: 'en-US' },
  render: (args) => <>{WRONG.map(([value]) => <StoryPicker key={value} {...args} defaultValue={value} />)}</>,
  play: async ({ canvasElement }) => {
    await expect([...canvasElement.querySelectorAll<HTMLInputElement>('[name=visit]')].map((input) => input.validationMessage)).toEqual([
      'Choose 01/10/2027 or a later day.', 'Choose 01/20/2027 or an earlier day.', 'January 17 is not available. Choose another day.',
      '10:00 AM is not free. Choose another day or time.', '12:00 PM is not free. Choose another day or time.',
    ]);
  },
};

/** What can be chosen, none, and what nobody can correct: as before. */
export const Untouched: Story = {
  render: (args) => (
    <>
      {[
        { defaultValue: '2027-01-10T13:00' }, { defaultValue: '2027-01-20T13:00', inline: true }, { defaultValue: '' }, { defaultValue: '', inline: true },
        { defaultValue: '2027-01-15T10:00', readOnly: true }, { defaultValue: '2027-01-21T13:00', readOnly: true },
      ].map((own, index) => <div key={index} data-testid={index}>{meta.render({ ...args, ...own })}</div>)}
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const [index, value] of ['2027-01-10T13:00', '2027-01-20T13:00', '', '', '2027-01-15T10:00', '2027-01-21T13:00'].entries()) {
      const one = within(canvasElement).getByTestId(String(index));
      await leave(one);
      await expect([index, told(one), formOf(one).checkValidity()]).toEqual([index, null, true]);
      await press(one, '送信');
      await expect(onSubmit).toHaveBeenLastCalledWith({ visit: value });
    }
    await expect(values()).toEqual([]);
  },
};
export const SuppliedDisabled: Story = {
  args: { disabled: true, defaultValue: '2027-01-15T10:00' },
  render: (args) => <>{[false, true].map((inline) => <div key={String(inline)}>{meta.render({ ...args, inline })}</div>)}</>,
  play: async ({ canvasElement }) => {
    for (const form of canvasElement.querySelectorAll('form')) {
      await expect(form.checkValidity()).toBe(true);
      await press(form, '送信');
      await expect(onSubmit).toHaveBeenLastCalledWith({});
      await expect(told(form)).toBeNull();
    }
  },
};

let answer: (times: AppointmentTime[] | null) => void;
const onRender = fn();
/** Gives new functions on every render, as most apps do. */
function Booking(args: Args) {
  const [times, setTimes] = useState<AppointmentTime[] | null>(null);
  const [, again] = useState(0);
  answer = setTimes;
  onRender();
  return (
    <form>
      <StoryPicker {...args} times={() => times && [...times]} isDateUnavailable={(date) => date === '2027-01-17'} />
      <Button onClick={() => again((n) => n + 1)}>描き直す</Button>
    </form>
  );
}
const changes = (inline: boolean): Story => ({
  args: { inline, defaultValue: '2027-01-15T10:00' },
  render: Booking,
  play: async ({ canvasElement }) => {
    const state = () => [formOf(canvasElement).checkValidity(), told(canvasElement)];
    const free = TIMES.map(({ time }) => ({ time }));
    await leave(canvasElement);
    await expect(state()).toEqual([true, null]); // nobody knows yet
    answer(TIMES);
    await waitFor(() => expect(state()).toEqual([false, TAKEN])); // it has been left before
    onRender.mockClear();
    await press(canvasElement, '描き直す');
    await expect([...state(), onRender.mock.calls.length]).toEqual([false, TAKEN, 1]);
    answer(free);
    await waitFor(() => expect(state()).toEqual([true, null]));
    answer([]);
    await waitFor(() => expect(state()).toEqual([false, TAKEN]));
    answer(null);
    await waitFor(() => expect(state()).toEqual([true, null]));
    await expect([values(), sent(formOf(canvasElement))]).toEqual([[], { visit: '2027-01-15T10:00' }]);
  },
});
/** While the times are looked up, a time may be free. With each answer it is checked again. */
export const Answers = changes(false);
export const AnswersInline = changes(true);

/** To move a booking, the app gives its own time as free, though it is taken for everybody else. */
export const MovingABooking: Story = {
  args: { defaultValue: '2027-01-15T10:00' },
  render: ({ defaultValue, times, ...args }: Args) => {
    const [ownDay, ownTime] = defaultValue!.split('T');
    return meta.render({
      ...args, defaultValue,
      times: (date) => times(date)?.map((slot) => (date === ownDay && slot.time === ownTime ? { ...slot, disabled: false } : slot)) ?? null,
    });
  },
  play: async ({ canvasElement }) => {
    await leave(canvasElement);
    await expect(told(canvasElement)).toBeNull();
    await press(canvasElement, '送信');
    await expect(onSubmit.mock.calls).toEqual([[{ visit: '2027-01-15T10:00' }]]);
    await openCalendar(canvasElement);
    await expect(time('10:00')).toBeEnabled();
    await userEvent.click(day(/1月18日/));
    await expect(screen.getByRole('radio', { name: '10:00' })).toBeDisabled();
  },
};
