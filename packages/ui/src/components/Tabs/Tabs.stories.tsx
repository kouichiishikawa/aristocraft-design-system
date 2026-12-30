import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, Image, Settings, Users } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { surfaceOf } from '../SegmentedControl/segmented.testing';
import { tokenColor } from '../TextField/field.testing';
import { expectShown, scrollerOf, tab, tabsOf } from './tabs.testing';
import { Tabs, type TabItem } from './Tabs';

const text = (words: string) => <p style={{ margin: 0 }}>{words}</p>;
const items: TabItem[] = [
  { value: 'overview', label: '概要', content: text('公開した日と、使った道具をまとめています。') },
  { value: 'files', label: 'ファイル', content: text('書き出した画像が3枚あります。') },
  { value: 'members', label: 'メンバー', content: text('2人で作りました。') },
  { value: 'settings', label: '設定', content: text('公開の範囲を変えられます。') },
];
const icons = [FileText, Image, Users, Settings];
const column = { display: 'flex', flexDirection: 'column', gap: 'var(--ac-dimension-space-600)' } as const;

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  args: { label: '作品A', items, onValueChange: fn() },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)', font: 'var(--ac-font-weight-regular) 1rem/1.75 var(--ac-font-body-md-font-family)', color: 'var(--ac-color-text-default)' }}><Story /></div>],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    activation: { control: 'radio', options: ['auto', 'manual'] },
    items: { control: false },
  },
  parameters: {
    docs: {
      description: { component: '同じ場所の中身を切り替える見出し。別々の中身を1つずつ見せるときに使う。同じ中身の見せ方や設定の値を選ぶときは、SegmentedControlを使う。別のページへ移るときは、リンクを使う。' },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tab goes to the chosen tab and then to the content. The arrows, Home and End show the content at once and go around. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const list = within(canvasElement).getByRole('tablist', { name: '作品A' });
    const [overview, files, members, settings] = tabsOf(list) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    await expectShown(canvasElement, '概要', '公開した日');
    await expect(getComputedStyle(surfaceOf(overview)).backgroundColor).toBe(color('background-neutral-selected'));
    await expect([overview, files].map((one) => getComputedStyle(one).color)).toEqual([color('text-default'), color('text-subtle')]);
    const panel = within(canvasElement).getByRole('tabpanel');
    await expect(overview.getBoundingClientRect().left).toBe(panel.getBoundingClientRect().left);
    await expect(panel.getBoundingClientRect().top - overview.getBoundingClientRect().bottom).toBe(12);
    await expect(files.getBoundingClientRect().left - overview.getBoundingClientRect().right).toBe(4);

    await userEvent.click(members);
    await expectShown(canvasElement, 'メンバー', '2人');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('members');
    await userEvent.click(members);
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    members.blur();
    await userEvent.tab();
    await expect(members).toHaveFocus();
    await expect(getComputedStyle(members).outlineColor).toBe(color('border-focused'));
    await userEvent.keyboard('{ArrowRight}');
    await expectShown(canvasElement, '設定', '範囲');
    await userEvent.keyboard('{ArrowRight}');
    await expect(overview).toHaveFocus();
    await expectShown(canvasElement, '概要', '公開した日');
    await userEvent.keyboard('{ArrowLeft}');
    await expectShown(canvasElement, '設定', '範囲');
    await userEvent.keyboard('{Home}');
    await expectShown(canvasElement, '概要', '公開した日');
    await userEvent.keyboard('{End}');
    await expect(settings).toHaveFocus();
    await expectShown(canvasElement, '設定', '範囲');
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('tabpanel')).toHaveFocus();
  },
};

export const DefaultDark: Story = { ...Default, globals: { theme: 'dark' } };

/** The height, the padding, the size of the icon and the number, for each size. */
export const Sizes: Story = {
  render: () => (
    <div style={column}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Tabs key={size} label={size} size={size} items={items.map((item, i) => ({ ...item, icon: icons[i], ...(i === 1 && { count: 12, countLabel: '12件' }) }) as TabItem)} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size, ...expected] of [['sm', 32, '12px', '4px', 16, '14px'], ['md', 40, '16px', '6px', 16, '14px'], ['lg', 48, '20px', '8px', 20, '16px']] as const) {
      const one = tab(within(canvasElement).getByRole('tablist', { name: size }), 'ファイル, 12件');
      const { paddingLeft, columnGap, fontSize } = getComputedStyle(one);
      await expect([one.getBoundingClientRect().height, paddingLeft, columnGap, one.querySelector('svg')!.getBoundingClientRect().width, fontSize]).toEqual(expected);
      await expect(parseFloat(getComputedStyle(surfaceOf(one)).borderTopLeftRadius)).toBeGreaterThanOrEqual(24);
    }
  },
};

export const SizesDark: Story = { ...Sizes, globals: { theme: 'dark' } };

/** The number is a grey Badge. It is read with what it counts, after the label. */
export const Counts: Story = {
  args: { items: [items[0]!, { ...items[1]!, count: 12, countLabel: '12件' }, { ...items[2]!, count: 0, countLabel: '0人' }, { ...items[3]!, count: 3, countLabel: '未読3件', disabled: true }] },
  play: async ({ canvasElement }) => {
    await expect(tab(canvasElement, 'ファイル, 12件')).toHaveTextContent(/^ファイル12$/);
    await expect(tab(canvasElement, 'メンバー, 0人')).toHaveTextContent('0');
    const last = tab(canvasElement, '設定, 未読3件');
    await expect(getComputedStyle(last.lastElementChild!).color).toBe(tokenColor(canvasElement, '--ac-color-text-disabled'));
  },
};

/** The arrows stop on a tab that cannot be used, and nothing changes. The first one that can be chosen is chosen. */
export const Disabled: Story = {
  args: { items: items.map((item, i) => ({ ...item, disabled: i === 0 || i === 2 }) as TabItem) },
  play: async ({ args, canvasElement }) => {
    await expectShown(canvasElement, 'ファイル', '3枚');
    const members = tab(canvasElement, 'メンバー');
    await expect(getComputedStyle(members).color).toBe(tokenColor(canvasElement, '--ac-color-text-disabled'));
    await userEvent.click(members, { pointerEventsCheck: 0 });
    await expectShown(canvasElement, 'ファイル', '3枚');
    await userEvent.click(tab(canvasElement, 'ファイル'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(members).toHaveFocus();
    await expect(members).toHaveAttribute('aria-disabled', 'true');
    await expectShown(canvasElement, 'ファイル', '3枚');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}');
    await expectShown(canvasElement, '設定', '範囲');
  },
};

/** Tabs of equal width. The row does not scroll: a long label wraps in its share. */
export const FullWidth: Story = {
  render: () => (
    <div style={column}>
      <Tabs label="作品" fullWidth items={items.slice(0, 3)} />
      <div style={{ width: 240 }}><Tabs label="長い" fullWidth items={[{ ...items[0]!, label: '最近公開した作品' }, { ...items[1]!, label: 'Collaborators' }]} /></div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [wide, long] = within(canvasElement).getAllByRole('tablist') as [HTMLElement, HTMLElement];
    const boxes = tabsOf(wide).map((one) => one.getBoundingClientRect());
    for (const { width } of boxes) await expect(width).toBeCloseTo(boxes[0]!.width, 1);
    const panel = wide.closest('[data-size]')!.querySelector('[role=tabpanel]')!.getBoundingClientRect();
    await expect([boxes[0]!.left, boxes[2]!.right].map(Math.round)).toEqual([panel.left, panel.right].map(Math.round));
    const scroller = scrollerOf(long.closest('[data-size]')!);
    await expect(scroller.scrollWidth).toBe(scroller.clientWidth);
    await expect(getComputedStyle(scroller).maskImage).toBe('none');
    await expect(tabsOf(long)[0]!.getBoundingClientRect().height).toBeGreaterThan(40);
    for (const one of tabsOf(long)) await expect(one.scrollWidth).toBeLessThanOrEqual(one.clientWidth);
  },
};

/** The caller keeps the value. Until it changes, nothing changes on the screen. */
export const Controlled: Story = {
  render: function Render({ onValueChange }) {
    const [value, setValue] = useState('overview');
    const [all, setAll] = useState(true);
    return (
      <div style={column}>
        <div data-testid="fixed"><Tabs label="固定" items={items} value="overview" onValueChange={onValueChange} /></div>
        <div data-testid="moving"><Tabs label="動く" items={items} value={value} onValueChange={setValue} /></div>
        <div data-testid="own"><Tabs label="自分" items={all ? items : items.slice(0, 2)} defaultValue="settings" /></div>
        <button type="button" onClick={() => { setValue('files'); setAll(false); }}>ファイルを見る</button>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(tab(canvas.getByTestId('fixed'), 'ファイル'));
    await expect(args.onValueChange).toHaveBeenCalledWith('files');
    await expectShown(canvas.getByTestId('fixed'), '概要', '公開した日');
    await userEvent.click(tab(canvas.getByTestId('moving'), 'メンバー'));
    await expectShown(canvas.getByTestId('moving'), 'メンバー', '2人');
    await expectShown(canvas.getByTestId('own'), '設定', '範囲');
    await userEvent.click(canvas.getByRole('button'));
    await expectShown(canvas.getByTestId('moving'), 'ファイル', '3枚');
    await expectShown(canvas.getByTestId('own'), '概要', '公開した日'); // the chosen one was taken out
  },
};
