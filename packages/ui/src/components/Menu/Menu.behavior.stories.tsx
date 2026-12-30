import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronDown, Ellipsis } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import type { MenuItems } from './items';
import { Menu, type MenuProps } from './Menu';
import { boxOf, closed, current, go, ground, item, items, menus, open } from './menu.testing';
import { realMotion } from '../../motion.testing';
import { Button } from '../Button/Button';
import { canPress, settled, withReducedMotion } from '../Button/press.testing';
import { Dialog } from '../Dialog/Dialog';
import { DialogClose } from '../Dialog/DialogClose';
import { IconButton } from '../IconButton/IconButton';
import { moveOnto, ringOf } from '../Select/select.testing';
import { tokenColor } from '../TextField/field.testing';

const onSelect = fn();
const nested: MenuItems = [
  { label: '名前を変える', onSelect },
  { label: '複製する', onSelect },
  { label: '移動する', items: [{ label: '仕事', onSelect }, { label: '個人', onSelect }, { label: 'アーカイブ', onSelect }] },
  'divider',
  { label: '削除する', danger: true, onSelect },
];

const meta = {
  title: 'Components/Menu/Behavior',
  component: Menu,
  args: { trigger: <Button iconAfter={ChevronDown}>操作</Button>, items: nested },
  decorators: [(Story) => <div style={{ minHeight: 340, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { trigger: { control: false }, items: { control: false }, open: { control: false } },
  beforeEach: () => { onSelect.mockClear(); },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (canvasElement: HTMLElement) => within(canvasElement).getByRole('button');
const levels = (count: number) => waitFor(() => expect(menus()).toHaveLength(count));

/** The keys of the Menu Button pattern (APG). */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const trigger = button(canvasElement);
    trigger.focus();
    for (const [key, first] of [['{Enter}', '名前を変える'], [' ', '名前を変える'], ['{ArrowDown}', '名前を変える'], ['{ArrowUp}', '削除する']] as const) {
      await go(key, first);
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{Escape}');
      await closed();
      await waitFor(() => expect(trigger).toHaveFocus());
    }
    await go('{Enter}', '名前を変える');
    await go('{ArrowUp}', '削除する'); // round the end
    await go('{ArrowDown}', '名前を変える');
    await go('{End}', '削除する');
    await go('{Home}', '名前を変える');
    await go('複', '複製する');
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(onSelect).toHaveBeenCalledOnce();
    await go('{Enter}', '名前を変える');
    await userEvent.tab();
    await closed();
  },
};

/** Right opens the second level, Left and Escape go back. Pressing an item there closes both. */
export const SecondLevel: Story = {
  play: async ({ canvasElement }) => {
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`), hovered = color('background-neutral-subtle-hovered');
    const ring = ['2px', color('border-focused')], trigger = button(canvasElement);
    const rings = () => menus().map((menu) => items(menu).map(ringOf).findIndex(Boolean));
    trigger.focus();
    await go('{Enter}', '名前を変える');
    const move = item('移動する');
    await expect(move).toHaveAttribute('aria-haspopup', 'menu');
    await go('{ArrowDown}{ArrowDown}', '移動する');
    await expect(ringOf(move)).toEqual(ring);
    await go('{ArrowRight}', '仕事');
    await expect(menus()[1]).toHaveAccessibleName('移動する');
    // One ring: it goes with the focus. The item that opened the second level keeps the ground.
    await waitFor(() => expect(rings()).toEqual([-1, 0]));
    await expect([ground(move), ringOf(item('仕事'))]).toEqual([hovered, ring]);
    // 4px between the surfaces, and the first item level with the one that opened it.
    const [first, second] = menus();
    await waitFor(() => expect(boxOf(second!).left - boxOf(first!).right).toBeCloseTo(4, 1));
    await expect(boxOf(item('仕事')).top).toBeCloseTo(boxOf(move).top, 1);
    await go('{ArrowLeft}', '移動する');
    await levels(1);
    await expect(ringOf(move)).toEqual(ring);
    await go('{Enter}', '仕事');
    await go('{Escape}', '移動する');
    await levels(1);
    await go('{ArrowRight}', '仕事');
    await go('{ArrowDown}', '個人');
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(onSelect).toHaveBeenCalledOnce();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const SecondLevelDark: Story = { ...SecondLevel, globals: { theme: 'dark' } };

/** The ring is for the keyboard only, also when it and the mouse take turns, and across the two levels. */
export const Ring: Story = {
  play: async ({ canvasElement }) => {
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`), ring = ['2px', color('border-focused')];
    const rings = () => menus().flatMap((menu) => items(menu)).map(ringOf).filter(Boolean);
    await open(button(canvasElement));
    await expect(rings()).toEqual([]);
    await go('{ArrowDown}{ArrowDown}', '複製する'); // opened with the mouse, no item is highlighted yet
    await waitFor(() => expect(rings()).toEqual([ring]));
    await moveOnto(item('移動する'));
    await levels(2); // the mouse opens it, after a moment
    await expect(rings()).toEqual([]);
    await expect(ground(item('移動する'))).toBe(color('background-neutral-subtle-hovered'));
    await moveOnto(item('個人'));
    await waitFor(() => expect(current()).toBe('個人'));
    await expect([rings(), ground(item('個人'))]).toEqual([[], color('background-neutral-subtle-hovered')]);
    await go('{ArrowDown}', 'アーカイブ');
    await waitFor(() => expect(rings()).toEqual([ring]));
    await moveOnto(item('仕事'));
    await waitFor(() => expect(rings()).toEqual([]));
    await go('{ArrowLeft}', '移動する');
    await levels(1);
    await expect(rings()).toEqual([ring]);
    await moveOnto(item('複製する'));
    await waitFor(() => expect(rings()).toEqual([]));
    await userEvent.keyboard('{Escape}');
    await closed();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(rings()).toEqual([ring]));
    await userEvent.keyboard('{Escape}');
    await closed();
    await open(button(canvasElement));
    await expect(rings()).toEqual([]);
  },
};

/** In a narrow page there is no room beside it: the second level goes below the item, over the first. Nothing leaves the page. */
export const Narrow: Story = {
  args: {
    align: 'end',
    trigger: <IconButton icon={Ellipsis} label="作品の操作" />,
    items: nested.map((entry) => (typeof entry === 'object' && 'items' in entry ? { ...entry, label: '別のプロジェクトへ移動する' } : entry)) as MenuItems,
  },
  decorators: [(Story) => <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Story /></div>],
  globals: { viewport: { value: 'phone' } },
  parameters: { viewport: { options: { phone: { name: '390', styles: { width: '390px', height: '700px' } } } } },
  play: async ({ canvasElement }) => {
    await open(button(canvasElement));
    await go('{End}{ArrowUp}', '別のプロジェクトへ移動する');
    await go('{ArrowRight}', '仕事');
    const [, second] = menus(), opener = boxOf(item('別のプロジェクトへ移動する'));
    for (const menu of menus()) {
      await expect(boxOf(menu).left).toBeGreaterThanOrEqual(0);
      await expect(boxOf(menu).right).toBeLessThanOrEqual(window.innerWidth);
    }
    if (window.innerWidth > 400) return; // the published Storybook does not have to be narrow
    await waitFor(() => expect(boxOf(second!).top - opener.bottom).toBeCloseTo(4, 1));
    await expect(boxOf(second!).left).toBeCloseTo(opener.left, 1);
  },
};

/** At the end of the page it opens above the button. */
export const Above: Story = {
  decorators: [(Story) => <div style={{ position: 'fixed', insetBlockEnd: 16, insetInlineStart: 16 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const trigger = button(canvasElement), menu = await open(trigger);
    await waitFor(() => expect(boxOf(trigger).top - boxOf(menu).bottom).toBeCloseTo(4, 1));
  },
};

/** More items than fit: the list scrolls inside, and stays in the page. */
export const Many: Story = {
  args: { items: [{ heading: 'プロジェクト', items: Array.from({ length: 40 }, (_, i) => ({ label: `プロジェクト${i + 1}`, onSelect })) }] },
  play: async ({ canvasElement }) => {
    const menu = await open(button(canvasElement));
    await go('{End}', 'プロジェクト40');
    const inside = () => { const at = boxOf(document.activeElement!), box = boxOf(menu); return at.top >= box.top + 4 && at.bottom <= box.bottom - 4; };
    await waitFor(() => expect(inside()).toBe(true));
    await expect([boxOf(menu).top >= 0, boxOf(menu).bottom <= window.innerHeight]).toEqual([true, true]);
    await go('{Home}', 'プロジェクト1');
    await waitFor(() => expect(boxOf(screen.getByText('プロジェクト')).top).toBeGreaterThanOrEqual(boxOf(menu).top));
  },
};

/** Stays on this page. Storybook's `<base target="_parent">` would take the page around the tests along. */
const follow = fn((event: MouseEvent<HTMLElement>) => {
  const { defaultPrevented, target } = event;
  event.preventDefault();
  return !defaultPrevented && (target as HTMLElement).closest('a')?.getAttribute('href');
});

/** A link: a real `<a>`, and the menu closes. */
export const Links: Story = {
  decorators: [(Story) => <div onClick={follow}><Story /></div>],
  args: { items: [{ label: '作品を見る', href: '#works' }, { label: '設定', href: '#settings', render: <a data-router /> }] },
  play: async ({ canvasElement }) => {
    await open(button(canvasElement));
    const link = item('作品を見る');
    await expect([link.tagName, link.getAttribute('href'), getComputedStyle(link).textDecorationLine]).toEqual(['A', '#works', 'none']);
    await expect(getComputedStyle(link).color).toBe(tokenColor(canvasElement, '--ac-color-text-default'));
    await expect(item('設定')).toHaveAttribute('data-router');
    await go('{Home}', '作品を見る');
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(follow).toHaveReturnedWith('#works');
  },
};

function Removal(args: MenuProps) {
  const [isAsking, setAsking] = useState(false);
  return (
    <>
      <Menu {...args} items={[{ label: '複製する', onSelect }, 'divider', { label: '削除する', danger: true, onSelect: () => setAsking(true) }]} />
      <Dialog variant="confirmation" title="この作品を削除しますか？" open={isAsking} onOpenChange={setAsking}
        actions={<><DialogClose><Button>やめる</Button></DialogClose><DialogClose><Button variant="danger">削除する</Button></DialogClose></>}>
        元に戻せません。
      </Dialog>
    </>
  );
}

/** The menu closes and the page asks with a Dialog. Afterwards the focus is on the button that opened the menu. */
export const OpensDialog: Story = {
  render: (args) => <Removal {...args} />,
  play: async ({ canvasElement }) => {
    const trigger = button(canvasElement);
    trigger.focus();
    await go('{Enter}', '複製する');
    await go('{End}', '削除する');
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('alertdialog');
    await closed();
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'やめる' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/** In a Dialog, Escape closes only the menu. */
export const InDialog: Story = {
  render: (args) => <Dialog title="作品の設定" trigger={<Button>設定を開く</Button>}><Menu {...args} /></Dialog>,
  play: async ({ canvasElement }) => {
    await userEvent.click(button(canvasElement));
    const dialog = await screen.findByRole('dialog'), trigger = within(dialog).getByRole('button', { name: '操作' });
    await open(trigger);
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(dialog).toBeVisible();
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/** Read at once: 100ms later the menu can be gone, and a check that waits would find nothing. */
const asItLeaves = (menu: Element) => new Promise<{ duration: string; transform: string }>((done) => {
  new MutationObserver((_, observer) => {
    if (!menu.hasAttribute('data-ending-style')) return;
    observer.disconnect();
    const { transitionDuration: duration, transform } = getComputedStyle(menu);
    done({ duration, transform });
  }).observe(menu, { attributes: true });
});

/** 250ms in, 150ms out. The second level comes from the side of its item. With less motion, only a fade of 100ms. */
export const Motion: Story = {
  play: async ({ canvasElement }) => {
    realMotion();
    const menu = await open(button(canvasElement));
    await expect(getComputedStyle(menu).transitionDuration).toBe('0.25s');
    await settled(menu);
    await go('{ArrowDown}{ArrowDown}{ArrowDown}', '移動する');
    await go('{ArrowRight}', '仕事');
    const second = menus()[1]!;
    await settled(second);
    const away = asItLeaves(second);
    await userEvent.keyboard('{ArrowLeft}');
    await expect((await away).duration).toBe('0.15s');
    await expect(second).toHaveAttribute('data-side', 'inline-end');
    await levels(1);
    if (canPress) await withReducedMotion(async () => {
      await expect(getComputedStyle(menu).transitionDuration).toBe('0.1s');
      await go('{ArrowRight}', '仕事');
      const faded = asItLeaves(menus()[1]!);
      await userEvent.keyboard('{ArrowLeft}');
      await expect((await faded).transform).toBe('none');
    });
  },
};
