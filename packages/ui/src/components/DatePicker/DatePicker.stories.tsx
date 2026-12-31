import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';
import { canPress } from '../Button/press.testing';
import { keys, withMedia, withScreen } from '../Dialog/overlay.testing';
import { boxOf, expectStates, lineOf, tokenColor } from '../TextField/field.testing';
import { closedCalendar, day, field, heading, openCalendar, opener } from './date-picker.testing';
import { DatePicker } from './DatePicker';

const onValueChange = fn();
const closedDays = ['2027-01-03', '2027-01-10', '2027-01-11', '2027-01-17', '2027-01-24', '2027-01-31'];
const COMPUTER = [1024, 768] as const, PHONE = [375, 667] as const;

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  args: { label: '公開日', today: '2027-01-06', onValueChange },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] }, renderDay: { control: false }, isDateUnavailable: { control: false }, words: { control: false } },
  beforeEach: () => { onValueChange.mockClear(); },
  parameters: {
    docs: {
      description: {
        component:
          '日付を1日、打つかカレンダーから選ぶ欄。値は `2027-01-15` の形の文字。「今すぐ」「1時間後」はSelect、年と月だけならSelectを2つ使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 312, minHeight: 440, padding: 8 }}><Story /></div>],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sizes of the approved drawing in Figma. */
export const Default: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    const look = async () => {
      const dialog = await openCalendar(canvasElement);
      await expect(dialog).toHaveAccessibleName('公開日を選ぶ');
      const box = boxOf(input).getBoundingClientRect(), popup = dialog.getBoundingClientRect(), cell = day(/1月15日/).getBoundingClientRect();
      await expect([popup.width, popup.height, popup.left - box.left, popup.top - box.bottom]).toEqual([312, 360, 0, 4]);
      await expect([cell.width, cell.height, day(/1月22日/).getBoundingClientRect().top - cell.bottom]).toEqual([40, 40, 4]);
      await expect(day(/1月15日/)).toHaveAttribute('aria-selected', 'true');
      await expect(day(/1月6日/)).toHaveAttribute('aria-current', 'date');
      await expect(getComputedStyle(day(/1月15日/)).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-brand-bold'));
      await expect(screen.getAllByRole('columnheader').map((name) => name.getAttribute('aria-label'))[0]).toBe('日曜日');
    };
    if (canPress) await withScreen(...COMPUTER, look); else await openCalendar(canvasElement);
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { required: true, description: '例: 2027/01/15' },
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement)).toHaveAttribute('placeholder', '年/月/日');
    await expect(field(canvasElement)).toBeRequired();
    await expect(opener(canvasElement)).toHaveAccessibleName('カレンダーを開く');
  },
};

export const Sizes: Story = {
  render: (args) => <div style={{ display: 'grid', gap: 24 }}>{(['sm', 'md', 'lg'] as const).map((size) => <DatePicker key={size} {...args} label={size} size={size} defaultValue="2027-01-15" />)}</div>,
  play: async ({ canvasElement }) => {
    const seen = ['sm', 'md', 'lg'].map((name) => {
      const box = boxOf(field(canvasElement, name)), button = within(box).getByRole('button').getBoundingClientRect(), { height, right } = box.getBoundingClientRect();
      return [height, button.height, right - button.right];
    });
    await expect(seen).toEqual([[32, 32, 0], [40, 32, 4], [48, 40, 4]]);
    for (const name of ['sm', 'md', 'lg']) {
      const box = boxOf(field(canvasElement, name)), button = within(box).getByRole('button'), left = button.getBoundingClientRect().left;
      await userEvent.click(button);
      await screen.findByRole('dialog');
      await expect([button.getBoundingClientRect().left, ...lineOf(box)]).toEqual([left, '2px', tokenColor(canvasElement, '--ac-color-border-focused')]);
      await userEvent.keyboard('{Escape}');
      await closedCalendar();
    }
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <DatePicker {...args} label="Default" defaultValue="2027-01-15" />
      <DatePicker {...args} label="Invalid" error="公開日を入力してください。" required />
      <DatePicker {...args} label="Disabled" defaultValue="2027-01-15" disabled />
      <DatePicker {...args} label="Read only" defaultValue="2027-01-15" readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, field(canvasElement, name)])));
    await expect(within(canvasElement).getAllByRole('button')).toHaveLength(3); // none in the read-only one
    await expect(within(boxOf(field(canvasElement, 'Disabled'))).getByRole('button')).toBeDisabled();
  },
};

/** The dot of today: below the number, and above it when there is a mark. */
export const Dots: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <DatePicker {...args} label="Plain" />
      <DatePicker {...args} label="Chosen" defaultValue="2027-01-06" />
      <DatePicker {...args} label="Closed" isDateUnavailable={() => true} />
      <DatePicker {...args} label="Marked" renderDay={() => '○'} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seen: unknown[] = [];
    for (const name of ['Plain', 'Chosen', 'Closed', 'Marked']) {
      await userEvent.click(within(boxOf(field(canvasElement, name))).getByRole('button'));
      const dot = getComputedStyle(await screen.findByRole('gridcell', { name: /1月6日/ }), '::after');
      seen.push([name, dot.width, dot.height, dot.top, dot.backgroundColor]);
      await userEvent.keyboard('{Escape}');
      await closedCalendar();
    }
    const color = (token: string) => tokenColor(canvasElement, `--ac-color-icon-${token}`);
    await expect(seen).toEqual([['Plain', '4px', '4px', '31px', color('default')], ['Chosen', '4px', '4px', '31px', color('inverse')], ['Closed', '4px', '4px', '31px', color('disabled')], ['Marked', '4px', '4px', '2px', color('default')]]);
  },
};

/** Days that are closed. They have a line, and a press does nothing. */
export const Unavailable: Story = {
  args: { label: '予約日', defaultValue: '2027-01-15', min: '2027-01-04', max: '2027-03-31', isDateUnavailable: (date) => closedDays.includes(date) },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    for (const name of [/1月1日/, /1月10日/, /1月31日/]) await expect(day(name)).toHaveAttribute('aria-disabled', 'true');
    await expect(day(/1月12日/)).not.toHaveAttribute('aria-disabled');
    await expect(getComputedStyle(day(/1月10日/).querySelector('[class*=number]')!).textDecorationLine).toBe('line-through');
    await userEvent.click(day(/1月10日/));
    await expect(onValueChange).not.toHaveBeenCalled();
    await expect(screen.getByRole('dialog')).toBeVisible();
  },
};

const marks: Record<number, string> = { 0: '△' };
/** The screen adds a mark to each day. Its meaning is for screen readers too. */
export const Marks: Story = {
  args: {
    ...Unavailable.args,
    renderDay: (date) => {
      const [mark, meaning] = closedDays.includes(date) ? ['×', '空きなし'] : marks[Number(date.slice(-2)) % 4] ? ['△', '残りわずか'] : ['○', '空きあり'];
      return <span role="img" aria-label={meaning}>{mark}</span>;
    },
  },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    await expect(day(/1月15日/)).toHaveAccessibleName(/^2027年1月15日金曜日\s*空きあり$/);
    await expect(day(/1月15日/).scrollHeight).toBeLessThanOrEqual(40);
  },
};

export const Months: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    const dialog = await openCalendar(canvasElement);
    await userEvent.click(heading());
    await expect(day('2027年1月')).toHaveAttribute('aria-selected', 'true');
    await expect(screen.getAllByRole('gridcell')).toHaveLength(12);
    if (!canPress) return;
    await withScreen(...COMPUTER, async () => {
      const { width, height } = day('2027年1月').getBoundingClientRect();
      await expect([dialog.offsetWidth, height, Math.round(width)]).toEqual([312, 44, 91]);
    });
  },
};

/** English words and dates, and a week from Monday. */
export const English: Story = {
  args: { label: 'Release date', locale: 'en-US', firstDayOfWeek: 1, defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement)).toHaveValue('01/15/2027');
    await openCalendar(canvasElement);
    await expect(heading()).toHaveAccessibleName('January 2027, choose a month');
    await expect(screen.getAllByRole('columnheader').map((name) => name.textContent)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    await expect(day('Friday, January 15, 2027')).toHaveFocus();
    await expect(document.body.textContent).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
  },
};

/** On a phone it comes from below, with days of 44px. */
export const Phone: Story = {
  args: { label: '予約日', defaultValue: '2027-01-15', isDateUnavailable: Unavailable.args!.isDateUnavailable },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const sheet = await openCalendar(canvasElement);
      await expect(sheet).toHaveAccessibleName('予約日を選ぶ');
      await new Promise((resolve) => setTimeout(resolve, 600)); // it has come up
      const box = sheet.getBoundingClientRect(), cell = day(/1月15日/).getBoundingClientRect();
      await expect([box.width, box.bottom, cell.width, cell.height]).toEqual([359, 659, 44, 44]);
      const step = screen.getByRole('button', { name: '次の月' }), top = step.getBoundingClientRect().top;
      await userEvent.click(step); // five weeks instead of six
      await expect(screen.getByRole('grid')).toHaveAccessibleName('2027年2月');
      await expect(step.getBoundingClientRect().top).toBe(top);
      await userEvent.click(day(/2月9日/));
      await expect(field(canvasElement)).toHaveValue('2027/02/09');
      await expect(opener(canvasElement)).toHaveFocus();
    });
  },
};

/** 400%: a window of 1280 × 1024 is then 320 × 256. Everything can be reached, and nothing sticks out. */
export const Zoomed: Story = {
  args: { defaultValue: '2027-01-15' },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(320, 256, async () => {
      const sheet = await openCalendar(canvasElement);
      await expect(sheet.scrollWidth).toBe(sheet.clientWidth);
      const [a, b] = [day(/1月15日/), day(/1月16日/)].map((cell) => cell.getBoundingClientRect());
      await expect(a!.right).toBeLessThanOrEqual(b!.left + 0.01);
      await keys('{End}{ArrowDown}{ArrowDown}');
      await expect(document.activeElement).toBe(day(/1月30日/));
      const { top, bottom } = day(/1月30日/).getBoundingClientRect();
      await expect(top).toBeGreaterThanOrEqual(0);
      await expect(bottom).toBeLessThanOrEqual(256);
    });
  },
};

export const ForcedColors: Story = {
  args: { ...Unavailable.args },
  play: async ({ canvasElement }) => {
    await openCalendar(canvasElement);
    if (!canPress) return;
    await withMedia('forced-colors', 'active', async () => {
      const color = (element: Element, name: 'backgroundColor' | 'color') => getComputedStyle(element)[name];
      await expect(color(day(/1月15日/), 'backgroundColor')).not.toBe(color(day(/1月14日/), 'backgroundColor'));
      await expect(color(day(/1月10日/), 'color')).not.toBe(color(day(/1月14日/), 'color'));
    });
  },
};
