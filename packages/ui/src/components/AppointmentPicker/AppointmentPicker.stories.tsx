import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { button, closedCalendar, day, field, isClosed, openCalendar, StoryPicker, summary, time, timesOf, works } from './appointment-picker.testing';
import { AppointmentPicker } from './AppointmentPicker';
import { canPress } from '../Button/press.testing';
import { keys, withMedia, withScreen } from '../Dialog/overlay.testing';
import { boxOf, descriptionOf, expectStates, tokenColor } from '../TextField/field.testing';

const onValueChange = fn();
const COMPUTER = [1024, 768] as const, PHONE = [375, 812] as const, VISIT = '2027-01-15T13:00';

const meta = {
  title: 'Components/AppointmentPicker',
  component: AppointmentPicker as typeof StoryPicker,
  args: { label: '来店の日時', today: '2027-01-06', times: timesOf, isDateUnavailable: isClosed, onValueChange },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] }, times: { control: false }, isDateUnavailable: { control: false }, words: { control: false } },
  beforeEach: () => { onValueChange.mockClear(); },
  parameters: {
    docs: {
      description: {
        component:
          '空いている日と時間から、予約の日時を選ぶ欄。値は `"2027-01-15T13:00"`。空いている時間は `times` で渡す。`inline` でページにそのまま置く。時刻を自由に決めるフォームなら、DateTimePickerを使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 660, padding: 8 }}><Story /></div>],
} satisfies Meta<typeof StoryPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const box = (element: Element) => element.getBoundingClientRect();

/** The sizes of the approved drawing in Figma. */
export const Default: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    const control = field(canvasElement);
    await expect(control).toHaveTextContent('1月15日（金）13:00');
    const look = async () => {
      const dialog = await openCalendar(canvasElement);
      await expect(dialog).toHaveAccessibleName('来店の日時を選ぶ');
      const at = box(control), popup = box(dialog), times = screen.getByRole('radiogroup');
      await expect([popup.width, popup.height, popup.left - at.left, popup.top - at.bottom]).toEqual([312, 556, 0, 4]);
      await expect(times).toHaveAccessibleName('1月15日（金）の時間');
      const [first, second, , fourth] = within(times).getAllByRole('radio').map(box);
      await expect([Math.round(first!.width), first!.height, Math.round(second!.left - first!.right), fourth!.top - first!.bottom]).toEqual([88, 40, 8, 8]);
      await expect(getComputedStyle(time('13:00')).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-brand-bold'));
      await expect(getComputedStyle(time('10:00')).textDecorationLine).toBe('line-through');
      await expect(summary()).toHaveTextContent('1月15日（金）13:00');
    };
    if (canPress) await withScreen(...COMPUTER, look); else await openCalendar(canvasElement);
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

/** Stands on the page. A press on a time is the choice. */
export const Inline: Story = {
  args: { inline: true, defaultValue: VISIT, description: '日曜はお休みです。' },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group');
    await expect(group).toHaveAccessibleName(/^来店の日時/);
    await expect(descriptionOf(group)).toBe('日曜はお休みです。');
    await expect(box(screen.getByRole('radiogroup')).width).toBe(280);
    await expect(screen.queryByRole('button', { name: '決定' })).toBeNull();
  },
};

/** Before a day is chosen, on a day without a free time, and while they are looked up. The height is always the same. */
export const NoTimes: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await openCalendar(canvasElement), heights = [dialog.offsetHeight];
    await expect(dialog).toHaveTextContent('日を選ぶと、空いている時間が出ます。');
    await expect(summary()).toHaveTextContent('日時を選んでください');
    for (const [name, text] of [[/1月16日/, 'この日に空いている時間はありません。'], [/1月18日/, '空いている時間を確認しています。'], [/1月19日/, '1月19日（火）の時間']] as const) {
      await userEvent.click(day(name));
      await expect(dialog).toHaveTextContent(text);
      await expect(works('決定')).toBe(false);
      heights.push(dialog.offsetHeight);
    }
    await expect(new Set(heights).size).toBe(1);
  },
};

export const Empty: Story = {
  args: { required: true, description: '日曜はお休みです。' },
  play: async ({ canvasElement }) => {
    const control = field(canvasElement);
    await expect(control).toHaveAccessibleName(/^来店の日時/);
    await expect(control).toHaveTextContent('日時を選ぶ');
    await expect(control).toHaveAttribute('aria-required', 'true');
    await expect(descriptionOf(control)).toBe('日曜はお休みです。');
    await userEvent.click(within(canvasElement).getByText('来店の日時')); // as a label does, without opening it
    await expect(control).toHaveFocus();
    await expect(screen.queryByRole('dialog')).toBeNull();
  },
};

export const Sizes: Story = {
  render: (args) => <div style={{ display: 'grid', gap: 24 }}>{(['sm', 'md', 'lg'] as const).map((size) => <StoryPicker key={size} {...args} label={size} size={size} defaultValue={VISIT} />)}</div>,
  play: async ({ canvasElement }) => {
    await expect(['sm', 'md', 'lg'].map((name) => { const control = field(canvasElement, name); return [box(control).height, box(control.querySelector('svg')!).width]; })).toEqual([[32, 16], [40, 16], [48, 16]]);
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <StoryPicker {...args} label="Default" defaultValue={VISIT} />
      <StoryPicker {...args} label="Invalid" defaultValue={VISIT} error="この時間は埋まりました。ほかの時間を選んでください。" required />
      <StoryPicker {...args} label="Disabled" defaultValue={VISIT} disabled />
      <StoryPicker {...args} label="Read only" defaultValue={VISIT} readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, field(canvasElement, name)])));
    await expect(field(canvasElement, 'Disabled')).toBeDisabled();
    await expect(field(canvasElement, 'Read only').querySelector('svg')).toBeNull();
    await userEvent.click(field(canvasElement, 'Read only'));
    await expect(screen.queryByRole('dialog')).toBeNull();
    const wrong = field(canvasElement, 'Invalid');
    await expect(wrong).toHaveAttribute('aria-invalid', 'true');
    await expect(descriptionOf(wrong)).toBe('この時間は埋まりました。ほかの時間を選んでください。');
  },
};

/** The whole calendar is grey and takes no press. Only what is taken has a line through it. */
export const InlineDisabled: Story = {
  args: { inline: true, defaultValue: VISIT, disabled: true },
  play: async () => {
    for (const element of [day(/1月14日/), time('13:30'), button('次の月')]) await expect(element).toBeDisabled();
    await expect(['10:00', '13:30'].map((name) => getComputedStyle(time(name)).textDecorationLine)).toEqual(['line-through', 'none']);
    await expect(getComputedStyle(day(/1月14日/)).color).toBe(tokenColor(document.body, '--ac-color-text-disabled'));
  },
};

export const English: Story = {
  args: { label: 'Visit', locale: 'en-US', firstDayOfWeek: 1, defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement)).toHaveTextContent('Fri, Jan 15, 1:00 PM');
    const dialog = await openCalendar(canvasElement);
    await expect(screen.getByRole('radiogroup')).toHaveAccessibleName('Times on Fri, Jan 15');
    for (const cell of screen.getAllByRole('radio')) await expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
    await expect(dialog.textContent).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
  },
};

/** On a phone the two buttons stay at the bottom of the sheet. */
export const Phone: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const sheet = await openCalendar(canvasElement);
      await new Promise((resolve) => setTimeout(resolve, 600)); // it has come up
      await expect([box(sheet).width, box(sheet).bottom, box(day(/1月15日/)).width]).toEqual([359, 804, 44]);
      await expect(box(summary()).bottom).toBeLessThanOrEqual(box(button('消す')).top);
      await userEvent.click(day(/1月20日/));
      await userEvent.click(time('10:30'));
      await userEvent.click(button('決定'));
      await closedCalendar();
      await expect(onValueChange.mock.calls).toEqual([['2027-01-20T10:30']]);
    });
  },
};

/** A small phone: after a press on a day its times are in view, and the buttons are always. */
export const SmallPhone: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(320, 480, async () => {
      const sheet = await openCalendar(canvasElement);
      await new Promise((resolve) => setTimeout(resolve, 600));
      await userEvent.click(day(/1月20日/));
      await expect(box(time('13:30')).bottom).toBeLessThanOrEqual(box(button('決定')).top);
      await expect(box(button('決定')).bottom).toBeLessThanOrEqual(480);
      await expect(sheet.scrollWidth).toBe(sheet.clientWidth);
    });
  },
};

/** A screen where the times do not quite fit: the ring of a time is not cut by the buttons below it. */
export const RingInView: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(390, 680, async () => {
      await openCalendar(canvasElement);
      await new Promise((resolve) => setTimeout(resolve, 600));
      await keys('{Tab}');
      await expect(time('13:00')).toHaveFocus();
      let scroller = time('13:00').parentElement!;
      while (!/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement!;
      await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
      await expect(box(scroller).bottom - box(time('13:00')).bottom).toBeGreaterThanOrEqual(4);
    });
  },
};

/** 400%: a window of 1280 × 1024 is then 320 × 256. Everything can be reached with the keys, and nothing sticks out. */
export const Zoomed: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(320, 256, async () => {
      const sheet = await openCalendar(canvasElement);
      await expect(sheet.scrollWidth).toBe(sheet.clientWidth);
      await keys('{Tab}');
      await expect(time('13:00')).toHaveFocus();
      const { top, bottom } = box(time('13:00'));
      await expect(top >= 4 && bottom <= 252).toBe(true); // with its ring
    });
  },
};

export const ForcedColors: Story = {
  args: { defaultValue: VISIT },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    if (!canPress) return;
    await withMedia('forced-colors', 'active', async () => {
      const look = (name: string) => { const { backgroundColor, color } = getComputedStyle(time(name)); return { backgroundColor, color }; };
      await expect(look('13:00').backgroundColor).not.toBe(look('13:30').backgroundColor);
      await expect(look('10:00').color).not.toBe(look('13:30').color);
    });
  },
};
