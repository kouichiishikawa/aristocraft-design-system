import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { closedCalendar, closedList, date, day, openCalendar, openList, option, options, time } from './date-time-picker.testing';
import { DateTimePicker } from './DateTimePicker';
import { canPress } from '../Button/press.testing';
import { withScreen } from '../Dialog/overlay.testing';
import { boxOf, descriptionOf, doubledText, expectStates } from '../TextField/field.testing';

const onValueChange = fn();
const OPENING = '2027-01-15T13:00';

const meta = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  args: { label: '公開する日時', today: '2027-01-06', onValueChange },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] }, isDateUnavailable: { control: false }, words: { control: false } },
  beforeEach: () => { onValueChange.mockClear(); },
  parameters: {
    docs: {
      description: {
        component:
          '公開の日時のように、日付と時刻を決めるフォームの欄。値は `"2027-01-15T13:00"`。時刻の間隔は `step`（初めは30分）。空いている時間から選ぶ予約なら、AppointmentPickerを使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ width: 312, maxWidth: '100%', minHeight: 460 }}><Story /></div>],
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const box = (element: Element) => element.getBoundingClientRect();

/** The sizes of the approved drawing in Figma: one label, two fields 8px apart, and one text below. */
export const Default: Story = {
  args: { defaultValue: OPENING, description: '日本時間で公開します。' },
  play: async ({ canvasElement }) => {
    const [a, b] = [date(canvasElement), time(canvasElement)];
    await expect([a.value, b.textContent]).toEqual(['2027/01/15', '13:00']);
    await expect([box(b).left - box(boxOf(a)).right, box(b).top - box(boxOf(a)).top, box(b).height, Math.round(box(b).width)]).toEqual([8, 0, 40, 127]);
    await expect([a, b].map(descriptionOf)).toEqual(['日本時間で公開します。', '日本時間で公開します。']);
    await expect(within(canvasElement).getByRole('group')).toHaveAccessibleName(/^公開する日時/);
    await expect(a).toHaveAccessibleName('公開する日時、日付');
    await expect(b).toHaveAccessibleName('公開する日時、時刻');
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月20日/));
    await closedCalendar();
    await openList(b);
    await userEvent.click(option('13:30'));
    await closedList();
    await expect(onValueChange.mock.calls).toEqual([['2027-01-20T13:00'], ['2027-01-20T13:30']]);
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    await expect(date(canvasElement)).toHaveAttribute('placeholder', '年/月/日');
    await expect(time(canvasElement)).toHaveTextContent('時刻');
    await expect(date(canvasElement)).toBeRequired();
    await expect(time(canvasElement)).toHaveAttribute('aria-required', 'true');
    await userEvent.click(within(canvasElement).getByText('公開する日時')); // as a label does
    await expect(date(canvasElement)).toHaveFocus();
  },
};

export const Sizes: Story = {
  render: (args) => <div style={{ display: 'grid', gap: 24 }}>{(['sm', 'md', 'lg'] as const).map((size) => <DateTimePicker key={size} {...args} label={size} size={size} defaultValue={OPENING} />)}</div>,
  play: async ({ canvasElement }) => {
    await expect(['sm', 'md', 'lg'].map((name) => [box(boxOf(date(canvasElement, name))).height, box(time(canvasElement, name)).height])).toEqual([[32, 32], [40, 40], [48, 48]]);
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <DateTimePicker {...args} label="Default" defaultValue={OPENING} />
      <DateTimePicker {...args} label="Invalid" defaultValue={OPENING} error="今より後の日時にしてください。" required />
      <DateTimePicker {...args} label="Disabled" defaultValue={OPENING} disabled />
      <DateTimePicker {...args} label="Read only" defaultValue={OPENING} readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    for (const part of [date, time]) await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, part(canvasElement, name)])));
    for (const part of [date, time]) {
      await expect(part(canvasElement, 'Invalid')).toHaveAttribute('aria-invalid', 'true');
      await expect(descriptionOf(part(canvasElement, 'Invalid'))).toBe('今より後の日時にしてください。');
      await expect(part(canvasElement, 'Disabled')).toBeDisabled();
    }
    await expect(within(canvasElement).getAllByText('今より後の日時にしてください。')).toHaveLength(1);
  },
};

/** Every 15 minutes. A time between the steps stays in the list. */
export const Steps: Story = {
  args: { defaultValue: '2027-01-15T13:05', step: 15, required: true },
  play: async ({ canvasElement }) => {
    await openList(time(canvasElement));
    const names = options().map((item) => item.textContent);
    await expect(names).toHaveLength(97);
    await expect(names.slice(0, 2)).toEqual(['0:00', '0:15']);
    await expect(names.slice(52, 55)).toEqual(['13:00', '13:05', '13:15']);
  },
};

export const English: Story = {
  args: { label: 'Publish at', locale: 'en-US', defaultValue: OPENING },
  play: async ({ canvasElement }) => {
    await expect([date(canvasElement).value, time(canvasElement).textContent]).toEqual(['01/15/2027', '1:00 PM']);
    await openList(time(canvasElement));
    await expect(options().slice(0, 3).map((item) => item.textContent)).toEqual(['Clear the time', '12:00 AM', '12:30 AM']);
    await expect(document.body.textContent).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
  },
};

/** On a phone only the date comes from the bottom. */
export const Phone: Story = {
  args: { defaultValue: OPENING },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(375, 667, async () => {
      const sheet = await openCalendar(canvasElement);
      await new Promise((resolve) => setTimeout(resolve, 600));
      await expect([box(sheet).width, box(sheet).bottom]).toEqual([359, 659]);
      await userEvent.click(day(/1月20日/));
      await closedCalendar();
      await expect(onValueChange.mock.calls).toEqual([['2027-01-20T13:00']]);
    });
  },
};

/** With text of 200%, or in little room, the time goes below the date, and nothing is cut. */
export const LargeText: Story = {
  args: { defaultValue: OPENING },
  decorators: [(Story) => <div style={doubledText}><Story /></div>],
  play: async ({ canvasElement }) => {
    const [a, b] = [date(canvasElement), time(canvasElement)];
    await expect(box(b).top).toBeGreaterThan(box(boxOf(a)).bottom);
    await expect(a.scrollWidth).toBeLessThanOrEqual(a.clientWidth);
    await expect(screen.queryByRole('dialog')).toBeNull();
  },
};
