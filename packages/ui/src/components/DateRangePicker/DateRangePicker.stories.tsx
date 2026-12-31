import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { bands, day, end, openCalendar, start, summary } from './date-range-picker.testing';
import { DateRangePicker, type DateRangeCount } from './DateRangePicker';
import { canPress } from '../Button/press.testing';
import { closedCalendar } from '../DatePicker/date-picker.testing';
import { keys, withMedia, withScreen } from '../Dialog/overlay.testing';
import { boxOf, descriptionOf, expectStates, tokenColor } from '../TextField/field.testing';

const onValueChange = fn();
const COMPUTER = [1024, 768] as const, PHONE = [375, 667] as const;
const STAY = { start: '2027-01-13', end: '2027-01-21' }, OVER = { start: '2027-01-29', end: '2027-02-02' };
const nights = ({ nights }: DateRangeCount) => `${nights}泊`;

const meta = {
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  args: { label: '宿泊する日', today: '2027-01-06', countLabel: nights, onValueChange },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] }, isDateUnavailable: { control: false }, countLabel: { control: false }, words: { control: false } },
  beforeEach: () => { onValueChange.mockClear(); },
  parameters: {
    docs: {
      description: {
        component:
          '始まりと終わりの日を、打つかカレンダーから選ぶ欄。値は `{ start: "2027-01-29", end: "2027-02-02" }`。カレンダーで選んだ期間は「決定」で決まる。1日だけならDatePickerを使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 540, padding: 8 }}><Story /></div>],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sizes of the approved drawing in Figma. */
export const Default: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    const input = start(canvasElement); // the page behind is hidden while it is open
    const look = async () => {
      const dialog = await openCalendar(canvasElement);
      await expect(dialog).toHaveAccessibleName('宿泊する日を選ぶ');
      const box = boxOf(input).getBoundingClientRect(), popup = dialog.getBoundingClientRect(), footer = summary().closest('div')!.getBoundingClientRect();
      await expect([popup.width, popup.height, popup.left - box.left, popup.top - box.bottom, footer.height]).toEqual([312, 424, 0, 4, 64]);
      await expect(summary()).toHaveTextContent('1月13日〜21日（8泊）');
      // From the first day to the end of the week, and from the start of the next one to the last. The circles cover its ends.
      const [a, b] = bands(), cells = [/1月13日/, /1月16日/, /1月17日/, /1月21日/].map((name) => day(name).getBoundingClientRect());
      await expect([a!.left, a!.right, b!.left, b!.right]).toEqual([cells[0]!.left, cells[1]!.right, cells[2]!.left, cells[3]!.right]);
      await expect([a!.top, a!.height]).toEqual([cells[0]!.top, 40]);
      const color = (name: RegExp) => getComputedStyle(day(name)).backgroundColor, blue = tokenColor(canvasElement, '--ac-color-background-brand-bold');
      await expect([color(/1月13日/), color(/1月21日/)]).toEqual([blue, blue]);
      await expect(color(/1月15日/)).not.toBe(blue);
      await expect(getComputedStyle(a!.element).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-neutral-selected'));
    };
    if (canPress) await withScreen(...COMPUTER, look); else await openCalendar(canvasElement);
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

/** The band is cut where the month ends, and goes on in the next one. */
export const AcrossMonths: Story = {
  args: { defaultValue: OVER },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(summary()).toHaveTextContent('1月29日〜2月2日（4泊）');
    await expect(bands().map(({ ends }) => ends)).toEqual(['day round', 'round cut']);
    await userEvent.click(screen.getByRole('button', { name: '次の月' }));
    await expect(bands().map(({ ends }) => ends)).toEqual(['cut day']);
    await expect(day(/2月1日/)).toHaveAttribute('aria-selected', 'true');
  },
};

export const Empty: Story = {
  args: { required: true, description: '例: 2027/01/29〜2027/02/02' },
  play: async ({ canvasElement }) => {
    for (const input of [start(canvasElement), end(canvasElement)]) {
      await expect(input).toHaveAttribute('placeholder', '年/月/日');
      await expect(input).toBeRequired();
      await expect(descriptionOf(input)).toBe('例: 2027/01/29〜2027/02/02');
    }
    await expect(within(canvasElement).getByRole('group')).toHaveAccessibleName(/^宿泊する日/);
    await userEvent.click(within(canvasElement).getByText('宿泊する日')); // as a label does
    await expect(start(canvasElement)).toHaveFocus();
  },
};

export const Sizes: Story = {
  render: (args) => <div style={{ display: 'grid', gap: 24 }}>{(['sm', 'md', 'lg'] as const).map((size) => <DateRangePicker key={size} {...args} label={size} size={size} defaultValue={OVER} />)}</div>,
  play: async ({ canvasElement }) => {
    const seen = ['sm', 'md', 'lg'].map((name) => {
      const box = boxOf(start(canvasElement, name)), button = within(box).getByRole('button').getBoundingClientRect(), { height, right } = box.getBoundingClientRect();
      return [height, button.height, right - button.right];
    });
    await expect(seen).toEqual([[32, 32, 0], [40, 32, 4], [48, 40, 4]]);
    for (const name of ['sm', 'md', 'lg']) for (const input of [start(canvasElement, name), end(canvasElement, name)]) await expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <DateRangePicker {...args} label="Default" defaultValue={OVER} />
      <DateRangePicker {...args} label="Invalid" error="宿泊する日を入力してください。" required />
      <DateRangePicker {...args} label="Disabled" defaultValue={OVER} disabled />
      <DateRangePicker {...args} label="Read only" defaultValue={OVER} readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, start(canvasElement, name)])));
    await expect(within(canvasElement).getAllByRole('button')).toHaveLength(3); // none in the read-only one
    await expect(within(boxOf(start(canvasElement, 'Disabled'))).getByRole('button')).toBeDisabled();
    for (const input of [start(canvasElement, 'Invalid'), end(canvasElement, 'Invalid')]) {
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(descriptionOf(input)).toBe('宿泊する日を入力してください。');
    }
  },
};

/** After the first press: the line shows where the range would go, and there is nothing to confirm yet. */
export const HalfWay: Story = {
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await userEvent.click(day(/1月12日/));
    await userEvent.hover(day(/1月20日/));
    await expect(bands().map(({ ends, element }) => [ends, element.hasAttribute('data-preview'), getComputedStyle(element).backgroundColor])).toEqual([
      ['day round', true, 'rgba(0, 0, 0, 0)'], ['round day', true, 'rgba(0, 0, 0, 0)'],
    ]);
    await expect(summary()).toHaveTextContent('1月12日〜');
    await expect(screen.getByRole('button', { name: '決定' })).toHaveAttribute('aria-disabled', 'true');
  },
};

const TODAY = '2027-01-06';
/** The caller gives the ranges and the words for the length. */
export const Presets: Story = {
  args: {
    label: '集計する期間', today: TODAY, max: TODAY, countLabel: ({ days }: DateRangeCount) => `${days}日間`,
    presets: [
      { label: '過去7日', value: { start: '2026-12-31', end: TODAY } },
      { label: '過去30日', value: { start: '2026-12-08', end: TODAY } },
      { label: '来週', value: { start: '2027-01-10', end: '2027-01-16' } },
    ],
  },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(screen.getByRole('button', { name: '来週' })).toBeDisabled(); // after `max`
    await userEvent.click(screen.getByRole('button', { name: '過去7日' }));
    await expect(summary()).toHaveTextContent('12月31日〜1月6日（7日間）');
    await expect(screen.getByRole('grid')).toHaveAccessibleName('2027年1月'); // where it ends
    await expect(bands().map(({ ends }) => ends)).toEqual(['cut round', 'round day']);
    await expect(screen.getByRole('button', { name: '過去7日' })).toHaveFocus();
    await expect(onValueChange).not.toHaveBeenCalled();
  },
};

export const English: Story = {
  args: { label: 'Stay', locale: 'en-US', firstDayOfWeek: 1, defaultValue: STAY, countLabel: ({ nights }: DateRangeCount) => `${nights} nights` },
  play: async ({ canvasElement }) => {
    await expect([start(canvasElement).value, end(canvasElement).value]).toEqual(['01/13/2027', '01/21/2027']);
    await openCalendar(canvasElement);
    await expect(summary()).toHaveTextContent('Jan 13 – 21 (8 nights)');
    await expect(day('Wednesday, January 13, 2027, start')).toHaveFocus();
    await expect(document.body.textContent).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
  },
};

/** On a phone the two buttons stay at the bottom of the sheet. */
export const Phone: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const sheet = await openCalendar(canvasElement);
      await new Promise((resolve) => setTimeout(resolve, 600)); // it has come up
      const box = sheet.getBoundingClientRect(), cell = day(/1月13日/).getBoundingClientRect(), [a] = bands();
      await expect([box.width, box.bottom, cell.width, a!.height, a!.left]).toEqual([359, 659, 44, 44, cell.left]);
      const [clear, confirm] = ['消す', '決定'].map((name) => screen.getByRole('button', { name }).getBoundingClientRect());
      await expect(clear!.width).toBeCloseTo(confirm!.width, 0);
      await expect(summary().getBoundingClientRect().bottom).toBeLessThanOrEqual(clear!.top);
      await userEvent.click(day(/1月25日/));
      await userEvent.click(day(/1月27日/));
      await userEvent.click(screen.getByRole('button', { name: '決定' }));
      await closedCalendar();
      await expect(onValueChange.mock.calls).toEqual([[{ start: '2027-01-25', end: '2027-01-27' }]]);
    });
  },
};

/** 400%: a window of 1280 × 1024 is then 320 × 256. The whole sheet scrolls, every day can be reached, and nothing sticks out. */
export const Zoomed: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(320, 256, async () => {
      const sheet = await openCalendar(canvasElement);
      await expect(sheet.scrollWidth).toBe(sheet.clientWidth);
      const [a] = bands(), cells = [day(/1月13日/), day(/1月16日/)].map((cell) => cell.getBoundingClientRect());
      await expect(a!.left).toBeCloseTo(cells[0]!.left, 0);
      await expect([a!.right, a!.height].map(Math.round)).toEqual([cells[1]!.right, cells[1]!.height].map(Math.round));
      await keys('{End}{ArrowDown}{ArrowDown}');
      const inView = (element: Element) => { const { top, bottom } = element.getBoundingClientRect(); return top >= 0 && bottom <= 256; };
      await expect(document.activeElement).toBe(day(/1月30日/));
      await expect(inView(document.activeElement!)).toBe(true);
      await userEvent.tab({ shift: true });
      await expect(inView(document.activeElement!)).toBe(true);
    });
  },
};

/** The ground of the band drops out: its line stays. A button that does not work is grey. */
export const ForcedColors: Story = {
  args: { defaultValue: STAY },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    if (!canPress) return;
    await withMedia('forced-colors', 'active', async () => {
      const [a] = bands(), { borderTopWidth, borderTopColor } = getComputedStyle(a!.element);
      await expect(borderTopWidth).toBe('1px');
      await expect(borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
      const ground = (name: RegExp) => getComputedStyle(day(name)).backgroundColor;
      await expect(ground(/1月13日/)).toBe(ground(/1月21日/));
      await expect(ground(/1月13日/)).not.toBe(ground(/1月15日/));
      await userEvent.click(day(/1月5日/));
      const ink = (name: string) => getComputedStyle(screen.getByRole('button', { name })).color;
      await expect(ink('決定')).not.toBe(ink('消す'));
    });
  },
};
