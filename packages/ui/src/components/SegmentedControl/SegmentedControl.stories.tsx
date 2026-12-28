import type { Meta, StoryObj } from '@storybook/react-vite';
import { LayoutGrid, List, Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { tokenColor } from '../TextField/field.testing';
import { expectAtRest, expectChosen, radiosOf, surfaceOf } from './segmented.testing';
import { SegmentedControl } from './SegmentedControl';

const themes = [
  { value: 'light', label: 'ライト', icon: Sun },
  { value: 'dark', label: 'ダーク', icon: Moon },
  { value: 'system', label: '自動', icon: Monitor },
];
const orders = [{ value: 'new', label: '新しい順' }, { value: 'old', label: '古い順' }, { value: 'name', label: '名前順' }];
const views = [{ value: 'grid', label: '格子', icon: LayoutGrid }, { value: 'list', label: '一覧', icon: List }];
const column = { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--ac-dimension-space-400)' } as const;
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ac-dimension-space-400)' } as const;

const meta = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  args: { label: 'テーマ', options: themes, onValueChange: fn() },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'radio', options: ['rounded', 'pill'] },
    options: { control: false },
  },
  parameters: {
    docs: {
      description: { component: '2〜4個から1つを選ぶ切り替えボタン。テーマや一覧の見せ方など、選ぶとすぐ変わるものに使う。いつも1つが選ばれている。5個以上のときや、フォームの中で選ぶときは、RadioGroupかSelectを使う。' },
    },
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof SegmentedControl>; // not of meta: the options are a union

/** Tab goes to the chosen option, the arrows choose at once and go around. Enter, Home and End do nothing. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const group = within(canvasElement).getByRole('radiogroup', { name: 'テーマ' });
    const [light, dark, system] = ['ライト', 'ダーク', '自動'].map((name) => within(group).getByRole('radio', { name })) as [HTMLElement, HTMLElement, HTMLElement];
    await expectChosen(group, 'ライト');
    await userEvent.click(system);
    await expectChosen(group, '自動');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('system');
    await userEvent.click(system); // again: it stays chosen
    await expectChosen(group, '自動');
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    system.blur();
    await userEvent.tab();
    await expect(system).toHaveFocus();
    await expect(getComputedStyle(system).outlineColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(light).toHaveFocus();
    await expectChosen(group, 'ライト');
    await userEvent.keyboard('{ArrowDown}');
    await expectChosen(group, 'ダーク');
    await userEvent.keyboard('{ArrowLeft}{ArrowUp}');
    await expectChosen(group, '自動');
    await userEvent.keyboard('{Enter}{Home}{End} ');
    await expect(system).toHaveFocus();
    await expectChosen(group, '自動');
    await expect(args.onValueChange).toHaveBeenCalledTimes(5);
    await userEvent.tab();
    await expect(group).not.toContainElement(document.activeElement as HTMLElement);
    await expect(dark).toHaveAttribute('tabindex', '-1');
  },
};

export const DefaultDark: Story = { ...Default, globals: { theme: 'dark' } };

/** The size of the whole and of one option: height, corners, and the square of an icon. */
export const Sizes: Story = {
  render: () => (
    <div style={column}>
      {(['rounded', 'pill'] as const).map((shape) => (['sm', 'md', 'lg'] as const).map((size) => (
        <div key={shape + size} style={row}>
          <SegmentedControl label={`${shape} ${size}`} {...{ shape, size }} options={themes} />
          <SegmentedControl label={`${shape} ${size} 文字`} {...{ shape, size }} options={orders} />
          <SegmentedControl label={`${shape} ${size} アイコン`} {...{ shape, size }} options={themes} iconOnly />
        </div>
      )))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const ratio = CSS.supports('corner-shape: superellipse(1.8)') ? 1.6 : 1;
    const expected = { sm: [32, 24, 8, 4], md: [40, 32, 12, 8], lg: [48, 40, 12, 8] };
    for (const shape of ['rounded', 'pill']) {
      for (const [size, [outer, inner, outerCorner, innerCorner]] of Object.entries(expected) as [string, [number, number, number, number]][]) {
        for (const kind of ['', ' 文字', ' アイコン']) {
          const group = within(canvasElement).getByRole('radiogroup', { name: `${shape} ${size}${kind}` });
          const [item] = radiosOf(group) as [HTMLElement];
          const [groupStyle, itemStyle] = [getComputedStyle(group), getComputedStyle(item)];
          await expect([size, kind, group.getBoundingClientRect().height, item.getBoundingClientRect().height]).toEqual([size, kind, outer, inner]);
          if (kind === ' アイコン') await expect(item.getBoundingClientRect().width).toBe(inner);
          const corners = [groupStyle, itemStyle, getComputedStyle(surfaceOf(item))].map((style) => parseFloat(style.borderTopLeftRadius));
          if (shape === 'pill') for (const corner of corners) await expect(corner).toBeGreaterThanOrEqual(outer / 2);
          else await expect(corners.map((corner) => +corner.toFixed(2))).toEqual([outerCorner, innerCorner, innerCorner].map((corner) => +(corner * ratio).toFixed(2)));
        }
      }
    }
  },
};

export const SizesDark: Story = { ...Sizes, globals: { theme: 'dark' } };

/** The whole, or one option, cannot be chosen. The arrows skip that option. What is chosen can still be seen. */
export const Disabled: Story = {
  render: (args) => (
    <div style={column}>
      <SegmentedControl label="全体" options={themes} disabled />
      <SegmentedControl label="1つだけ" options={[{ value: 'day', label: '日' }, { value: 'week', label: '週', disabled: true }, { value: 'month', label: '月' }]} onValueChange={args.onValueChange} />
      <SegmentedControl label="先頭" options={[{ value: 'day', label: '日', disabled: true }, { value: 'week', label: '週' }]} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const group = (name: string) => within(canvasElement).getByRole('radiogroup', { name });
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    const [chosen, other] = radiosOf(group('全体')) as [HTMLElement, HTMLElement];
    await userEvent.click(other, { pointerEventsCheck: 0 });
    await expectChosen(group('全体'), 'ライト');
    for (const radio of [chosen, other]) {
      await expect([getComputedStyle(radio).color, getComputedStyle(radio.querySelector('svg')!).color]).toEqual([color('text-disabled'), color('icon-disabled')]);
    }
    await expect(getComputedStyle(surfaceOf(chosen)).boxShadow).toBe('none');

    await expectChosen(group('先頭'), '週'); // the first one that can be chosen
    await userEvent.tab();
    await expect(radiosOf(group('1つだけ'))[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expectChosen(group('1つだけ'), '月');
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
  },
};

/** `fullWidth`: options of equal width. Otherwise as wide as the labels; where there is no room they wrap inside. */
export const Widths: Story = {
  render: () => (
    <div style={{ ...column, width: 'var(--ac-dimension-size-6000)' }}>
      <SegmentedControl label="いっぱい" fullWidth options={[{ value: 'all', label: 'すべて' }, { value: 'site', label: 'サイト' }, { value: 'app', label: 'アプリケーション' }]} />
      <div style={{ display: 'grid', width: '100%' }}><SegmentedControl label="中身" options={orders.slice(0, 2)} /></div>
      <SegmentedControl label="長い" options={[{ value: 'a', label: '最近公開した作品から順に並べる' }, { value: 'b', label: '名前の順に並べる' }]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = (name: string) => within(canvasElement).getByRole('radiogroup', { name });
    const widths = radiosOf(group('いっぱい')).map((radio) => radio.getBoundingClientRect().width);
    await expect(group('いっぱい').getBoundingClientRect().width).toBe(240);
    for (const width of widths) await expect(width).toBeCloseTo(232 / 3, 1);
    await expect(group('中身').getBoundingClientRect().width).toBeLessThan(240);
    const long = group('長い');
    await expect(long.getBoundingClientRect().width).toBeLessThanOrEqual(240);
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(40);
    for (const radio of radiosOf(long)) await expect(radio.scrollWidth).toBeLessThanOrEqual(radio.clientWidth);
    await expectAtRest(radiosOf(long)[0]!);
  },
};

/** The caller keeps the value. Until it changes, nothing changes on the screen. In a form, a reset leaves it alone. */
export const Controlled: Story = {
  render: function Render({ onValueChange }) {
    const [view, setView] = useState('grid');
    return (
      <form style={column}>
        <SegmentedControl label="固定" options={views} value="grid" onValueChange={onValueChange} />
        <SegmentedControl label="見せ方" options={views} value={view} onValueChange={setView} />
        <button type="button" onClick={() => setView('list')}>一覧にする</button>
        <button type="reset">reset</button>
      </form>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const [fixed, view] = canvas.getAllByRole('radiogroup') as [HTMLElement, HTMLElement];
    await userEvent.click(within(fixed).getByRole('radio', { name: '一覧' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('list');
    await expectChosen(fixed, '格子');
    await userEvent.click(canvas.getByRole('button', { name: '一覧にする' }));
    await expectChosen(view, '一覧');
    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));
    await expectChosen(view, '一覧');
    await userEvent.click(within(view).getByRole('radio', { name: '格子' }));
    await expectChosen(view, '格子');
    await expect([...new FormData(canvasElement.querySelector('form')!)]).toEqual([]);
  },
};

/** The first use: the theme. Saving it and reading the setting of the OS are left to the site; here only this box changes. */
export const Theme: Story = {
  render: function Render() {
    const [theme, setTheme] = useState('light');
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    return (
      <div data-theme={theme === 'system' ? system : theme} style={{ padding: 'var(--ac-dimension-space-600)', background: 'var(--ac-elevation-surface-default)' }}>
        <SegmentedControl label="テーマ" options={themes} value={theme} onValueChange={setTheme} shape="pill" iconOnly />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('[data-theme]')!;
    const before = getComputedStyle(box).backgroundColor;
    await userEvent.click(within(canvasElement).getByRole('radio', { name: 'ダーク' }));
    await expect(getComputedStyle(box).backgroundColor).not.toBe(before);
  },
};
