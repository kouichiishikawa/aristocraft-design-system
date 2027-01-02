import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronDown, CircleX, Copy, Download, Ellipsis, EyeOff, Globe, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import type { MenuItems } from './items';
import { Menu, type MenuProps } from './Menu';
import { boxOf, closed, go, ground, item, items, nameOf, open } from './menu.testing';
import { Button, type ButtonVariant } from '../Button/Button';
import { canPress } from '../Button/press.testing';
import { TRANSPARENT } from '../Checkbox/choice.testing';
import { IconButton } from '../IconButton/IconButton';
import { moveOnto, ringOf, withForcedColors } from '../Select/select.testing';
import { descriptionOf, tokenColor } from '../TextField/field.testing';

const onSelect = fn();
const remove = { label: '削除する', danger: true, onSelect } as const;
const basic: MenuItems = [
  { label: '名前を変える', onSelect }, { label: '複製する', onSelect }, { label: 'アーカイブする', onSelect }, 'divider', remove,
];

const meta = {
  title: 'Components/Menu',
  component: Menu,
  args: { trigger: <Button iconAfter={ChevronDown}>操作</Button>, items: basic },
  decorators: [(Story) => <div style={{ minHeight: 320, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { trigger: { control: false }, items: { control: false }, open: { control: false } },
  parameters: { docs: { description: { component: 'ボタンから開いて、操作を選ぶ一覧。すぐ使う操作はボタンのまま外に出し、たまに使う操作をここにまとめる。値を選ぶときはSelectを使う。' } } },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (canvasElement: HTMLElement) => within(canvasElement).getByRole('button');
/** Read the colors before `waitFor`, not inside it: reading adds and removes an element, `waitFor` sees that change and checks again, without an end. */
const colorsOf = (canvasElement: HTMLElement) => (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);

/** 4px below the button, 16 and 12 at the corners. The button keeps its hovered color while the menu is open. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const trigger = button(canvasElement), color = colorsOf(canvasElement);
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    const menu = await open(trigger);
    await expect(menu).toHaveAccessibleName('操作');
    await waitFor(() => expect(boxOf(menu).top - boxOf(trigger).bottom).toBeCloseTo(4, 1));
    await expect(boxOf(menu).left).toBeCloseTo(boxOf(trigger).left, 1);
    const ratio = CSS.supports('corner-shape: superellipse(1.8)') ? 1.6 : 1;
    await expect([menu, items()[0]!].map((box) => Math.round(parseFloat(getComputedStyle(box).borderTopLeftRadius) / ratio))).toEqual([16, 12]);
    await expect(boxOf(items()[0]!).left - boxOf(menu).left).toBe(4);
    const line = getComputedStyle(menu, '::before');
    await expect([line.borderTopWidth, line.borderTopColor]).toEqual(['1px', color('border-subtle')]);
    await expect(getComputedStyle(menu).boxShadow).not.toBe('none');
    await userEvent.unhover(trigger);
    await moveOnto(item('複製する'));
    const pointed = color('background-neutral-subtle-hovered');
    await waitFor(() => expect(ground(item('複製する'))).toBe(pointed));
    await expect(ground(trigger)).toBe(color('background-neutral-default-hovered'));
    await userEvent.click(item('複製する'));
    await closed();
    await expect(onSelect).toHaveBeenCalledOnce();
    await expect(ground(trigger)).toBe(color('background-neutral-default'));
    await expect(trigger).toHaveFocus();
  },
  beforeEach: () => { onSelect.mockClear(); },
};

/** Icons, the second line and the keys. The keys and the second line are read after the name, not as a part of it. */
export const Details: Story = {
  args: {
    items: [
      { label: '複製する', icon: Copy, shortcut: '⌘D', onSelect },
      { label: '公開する', icon: Globe, description: 'だれでも見られるようになる', onSelect },
      { label: '下書きに戻す', icon: EyeOff, description: '自分だけが見られる', disabled: true, onSelect },
      { label: 'リンクをコピー', icon: LinkIcon, shortcut: '⌘L', onSelect },
      { label: '書き出す', icon: Download, description: 'PDFとPNG', shortcut: '⌘E', onSelect },
      'divider',
      { label: '共有をやめる', icon: CircleX, danger: true, onSelect },
    ],
  },
  play: async ({ canvasElement }) => {
    const color = colorsOf(canvasElement);
    await open(button(canvasElement));
    await expect(items().map(nameOf)).toEqual(['複製する', '公開する', '下書きに戻す', 'リンクをコピー', '書き出す', '共有をやめる']);
    await expect(['複製する', '公開する', '書き出す'].map((name) => descriptionOf(item(name)))).toEqual(['⌘D', 'だれでも見られるようになる', 'PDFとPNG ⌘E']);
    await expect(item('共有をやめる')).not.toHaveAttribute('aria-describedby');
    const inkOf = (name: string) => [item(name), item(name).querySelector('svg')!].map((part) => getComputedStyle(part).color);
    await expect(inkOf('複製する')).toEqual([color('text-default'), color('icon-subtle')]);
    await expect(inkOf('下書きに戻す')).toEqual([color('text-disabled'), color('icon-disabled')]);
    // Always red, and stronger on the ground.
    await expect(inkOf('共有をやめる')).toEqual([color('text-status-error'), color('text-status-error')]);
    await moveOnto(item('共有をやめる'));
    const strong = color('text-status-error-bold');
    await waitFor(() => expect(inkOf('共有をやめる')).toEqual([strong, strong]));
    // The icon stays on the line of the name.
    const middle = (element: Element) => (boxOf(element).top + boxOf(element).bottom) / 2;
    await expect(Math.abs(middle(within(item('公開する')).getByText('公開する')) - middle(item('公開する').querySelector('svg')!))).toBeLessThan(1);
  },
};
export const DetailsDark: Story = { ...Details, globals: { theme: 'dark' } };

function Toggles(args: MenuProps) {
  const [order, setOrder] = useState('new');
  const [all, setAll] = useState(true);
  return (
    <Menu {...args} items={[
      { heading: '並べ替え', value: order, onValueChange: setOrder, options: [{ value: 'new', label: '新しい順' }, { value: 'name', label: '名前の順' }] },
      'divider',
      { label: '完了も表示する', checked: all, onCheckedChange: setAll },
    ]} />
  );
}

/** One of several, and on or off. The menu stays open, and nothing moves. */
export const Checks: Story = {
  args: { trigger: <Button iconAfter={ChevronDown}>表示</Button> },
  render: (args) => <Toggles {...args} />,
  play: async ({ canvasElement }) => {
    const menu = await open(button(canvasElement));
    const on = () => items().filter((each) => each.getAttribute('aria-checked') === 'true').map(nameOf);
    const marks = () => items().filter((each) => each.querySelector('.lucide-check')).map(nameOf);
    await expect(within(menu).getByRole('group', { name: '並べ替え' })).toContainElement(item('名前の順'));
    await expect(items().map((each) => each.role)).toEqual(['menuitemradio', 'menuitemradio', 'menuitemcheckbox']);
    await expect([on(), marks()]).toEqual([['新しい順', '完了も表示する'], ['新しい順', '完了も表示する']]);
    await expect(getComputedStyle(menu.querySelector('.lucide-check')!).color).toBe(colorsOf(canvasElement)('text-selected'));
    const before = [menu, ...items()].map((each) => JSON.stringify(boxOf(each)));
    await userEvent.click(item('名前の順'));
    await userEvent.click(item('完了も表示する'));
    await waitFor(() => expect([on(), marks()]).toEqual([['名前の順'], ['名前の順']]));
    await expect([menu, ...items()].map((each) => JSON.stringify(boxOf(each)))).toEqual(before);
    await go('{Home}', '新しい順');
    await userEvent.keyboard(' ');
    await waitFor(() => expect(on()).toEqual(['新しい順']));
    await expect(menu).toBeVisible();
  },
};
export const ChecksDark: Story = { ...Checks, globals: { theme: 'dark' } };

/** The text of an item starts below the text of the button, in every size. 160px at least. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--ac-dimension-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Menu key={size} {...args} size={size} trigger={<Button size={size} iconAfter={ChevronDown}>操作</Button>} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [i, height] of [32, 40, 48].entries()) {
      const trigger = within(canvasElement).getAllByRole('button')[i]!, menu = await open(trigger);
      const [first] = items();
      await waitFor(() => expect(getComputedStyle(menu).transform).toBe('none'));
      await expect([boxOf(first!).height, boxOf(menu).width, getComputedStyle(first!).fontSize]).toEqual([height, 160, '16px']);
      await expect(boxOf(within(first!).getByText('名前を変える')).left).toBeCloseTo(boxOf(within(trigger).getByText('操作')).left, 1);
      await userEvent.keyboard('{Escape}');
      await closed();
    }
  },
};

/** As wide as the longest item, up to 288px; then the name wraps. Japanese and English. */
export const LongNames: Story = {
  args: { items: [{ label: '別のプロジェクトへ移動して、元の場所にも残しておく', shortcut: '⌘M', onSelect }, { label: 'Duplicate', onSelect }, { label: 'Export the pages as PDF と PNG', onSelect }] },
  play: async ({ canvasElement }) => {
    const menu = await open(button(canvasElement)), [long, short] = items();
    await expect(boxOf(menu).width).toBe(288);
    await expect(boxOf(long!).height).toBeGreaterThan(60);
    await expect(boxOf(short!).height).toBe(40);
    await expect(long!.scrollWidth).toBeLessThanOrEqual(long!.clientWidth);
  },
};

/** The keyboard goes to it and it is read, but nothing presses it. The mouse has nothing to do there. */
export const Disabled: Story = {
  args: { items: [{ label: '名前を変える', onSelect }, { label: '書き出す', description: '保存すると使える', disabled: true, onSelect }, 'divider', { ...remove, disabled: true }] },
  beforeEach: () => { onSelect.mockClear(); },
  play: async ({ canvasElement }) => {
    const color = colorsOf(canvasElement), menu = await open(button(canvasElement)), off = item('書き出す');
    await expect(off).toHaveAttribute('aria-disabled', 'true');
    await moveOnto(off);
    await expect([ground(off), ringOf(off)]).toEqual([TRANSPARENT, null]);
    await go('{Home}{ArrowDown}', '書き出す');
    await expect([ground(off), ringOf(off)]).toEqual([color('background-neutral-subtle-hovered'), ['2px', color('border-focused')]]);
    await userEvent.keyboard('{Enter} ');
    await go('{End}', '削除する'); // not red, also with the highlight on it
    await expect([off, item('削除する')].map((each) => getComputedStyle(each).color)).toEqual([color('text-disabled'), color('text-disabled')]);
    await userEvent.click(off);
    await expect(menu).toBeVisible();
    await expect(onSelect).not.toHaveBeenCalled();
  },
};

/** The color of every variant of the button while the menu is open. `end` lines up the right edges. */
export const Triggers: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 'var(--ac-dimension-space-200)' }}>
      {(['default', 'primary', 'secondary', 'tertiary', 'danger'] as const).map((variant) => (
        <Menu key={variant} {...args} align="end" trigger={<Button variant={variant} iconAfter={ChevronDown}>{variant}</Button>} />
      ))}
      <Menu {...args} align="end" trigger={<IconButton icon={Ellipsis} label="作品の操作" />} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const color = colorsOf(canvasElement);
    const hovered: Record<ButtonVariant | '', string> = {
      default: 'neutral-default-hovered', primary: 'brand-bold-hovered', secondary: 'neutral-subtle-hovered',
      tertiary: 'neutral-subtle-hovered', danger: 'status-error-bold-hovered', '': 'neutral-subtle-hovered',
    };
    for (const trigger of within(canvasElement).getAllByRole('button')) {
      const menu = await open(trigger), kept = color(`background-${hovered[trigger.textContent as ButtonVariant]}`);
      await userEvent.unhover(trigger);
      await waitFor(() => expect(ground(trigger)).toBe(kept));
      await waitFor(() => expect(boxOf(menu).right).toBeCloseTo(boxOf(trigger).right, 0));
      await userEvent.keyboard('{Escape}');
      await closed();
    }
    // The name of the IconButton is the name of the menu, and its tooltip does not cover the menu.
    const last = within(canvasElement).getByRole('button', { name: '作品の操作' });
    await userEvent.hover(last);
    await expect(await open(last)).toHaveAccessibleName('作品の操作');
    await waitFor(() => expect(document.querySelector('[data-open]:has(> [data-open][aria-hidden="true"])')).toBeNull());
  },
};
export const TriggersDark: Story = { ...Triggers, globals: { theme: 'dark' } };

/** A disabled or loading button does not open it. */
export const DisabledTrigger: Story = {
  args: { trigger: <Button disabled iconAfter={ChevronDown}>操作</Button> },
  render: (args) => <div style={{ display: 'flex', gap: 8 }}><Menu {...args} /><Menu {...args} trigger={<Button loading>保存中</Button>} /></div>,
  play: async ({ canvasElement }) => {
    const [off, busy] = within(canvasElement).getAllByRole('button');
    for (const trigger of [off!, busy!]) await userEvent.click(trigger, { pointerEventsCheck: 0 });
    busy!.focus();
    await userEvent.keyboard('{Enter}{ArrowDown}');
    await expect(screen.queryByRole('menu')).toBeNull();
  },
};

/** Forced colors: one line in the color of the system. */
export const ForcedColors: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withForcedColors(async () => {
      const probe = Object.assign(document.createElement('i'), { style: 'border: 1px solid Highlight' });
      canvasElement.append(probe);
      const line = ['2px', getComputedStyle(probe).borderTopColor];
      await open(button(canvasElement));
      await go('{End}', '削除する');
      await expect(items().map(ringOf)).toEqual([null, null, null, line]);
      await moveOnto(item('複製する'));
      await waitFor(() => expect(items().map(ringOf)).toEqual([null, line, null, null]));
    });
  },
};
