import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { canPress } from '../Button/press.testing';
import { withForcedColors } from '../Select/select.testing';
import { tokenColor } from '../TextField/field.testing';
import { Table } from './Table';
import { boxOf, frames, headerOf, japanese, plain, rowsOf, scrollerOf, tableOf, titlesOf, toRow, Works, works } from './table.testing';

const meta = {
  title: 'Components/Table (Behavior)',
  component: Table,
  args: { label: '作品', columns: plain, rows: works.map(toRow), labels: japanese },
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: (parameters.width as number) ?? 720, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  parameters: { docs: { description: { component: '選んだあとのフォーカス、題名のマスの全体を押せること、読み上げ、強制カラー、長い表の動き。' } } },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const real = async () => (await import('vitest/browser')).userEvent;
/** What a press at this point would reach. */
const at = (element: Element, x: number, y: number) => {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return document.elementFromPoint(x < 0 ? right + x : left + x, y < 0 ? bottom + y : top + y);
};

/** The action of the bar clears what is selected: the bar goes, and the focus stays in the table. */
export const FocusAfterAction: Story = {
  render: function Render() {
    const [selected, setSelected] = useState(['summer']);
    return <Works selectable selected={selected} onSelectedChange={setSelected} selectionActions={<Button size="sm" onClick={() => setSelected([])}>公開する</Button>} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), all = canvas.getByRole('checkbox', { name: 'すべて選ぶ' });
    canvas.getByRole('button', { name: '公開する' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(all).toHaveFocus());
    await expect(canvas.getByText('0件を選択中')).toBeInTheDocument();
    // A row takes the focus itself. It must stay there.
    const one = canvas.getByRole('checkbox', { name: '展示のお知らせを選ぶ' });
    await userEvent.click(one);
    await userEvent.click(one);
    await expect(one).toHaveFocus();
  },
};

/** Every row was removed: there is no check box for all rows any more, and the box takes the focus. */
export const FocusAfterRemovingAll: Story = {
  render: function Render() {
    const [list, setList] = useState(works);
    return <Works selectable defaultSelected={works.map(({ id }) => id)} list={list} empty={{ title: '作品はまだありません' }} selectionActions={<Button size="sm" onClick={() => setList([])}>まとめて外す</Button>} />;
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'まとめて外す' }));
    await waitFor(() => expect(scrollerOf(canvasElement)).toHaveFocus());
    await expect(within(canvasElement).getByText('作品はまだありません')).toBeVisible();
  },
};

/** `selected` may hold rows of another page. They are counted and kept. */
export const OtherPages: Story = {
  args: { selectable: true, selected: ['other', 'summer'], onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement), all = canvas.getByRole('checkbox', { name: 'すべて選ぶ' });
    await expect(canvas.getByText('2件を選択中')).toBeVisible();
    await userEvent.click(all);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(['other', ...works.map(({ id }) => id)]);
    await userEvent.click(canvas.getByRole('checkbox', { name: '夏の旅の記録を選ぶ' }));
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(['other']);
    await expect(all).toHaveAttribute('aria-checked', 'mixed'); // the page did not take the change
  },
};

const open = fn();
/** The whole cell of the title can be pressed, and nothing else of the row. Its text can still be selected. */
export const WholeCell: Story = {
  args: { selectable: true, rows: works.map((work, i) => (i ? toRow(work) : { id: work.id, cells: toRow(work).cells, onOpen: open })) },
  play: async ({ canvasElement }) => {
    open.mockClear();
    const [button, link] = within(canvasElement).getAllByRole('rowheader') as [HTMLElement, HTMLElement];
    for (const cell of [button, link]) for (const [x, y] of [[2, 3], [-3, -3], [40, 28]] as const) await expect(at(cell, x, y)!.closest('a, button')).toBe(cell.querySelector('a, button'));
    await expect(at(button.nextElementSibling!, 60, 28)!.closest('a, button')).toBeNull();
    await expect(link.querySelector('a')).toHaveAttribute('href', '#cafe');
    await expect(getComputedStyle(button.querySelector('button')!).userSelect).toBe('text');
    await userEvent.click(button.querySelector('button')!);
    await expect(open).toHaveBeenCalledOnce();
    // The check box: the whole cell too.
    const check = button.previousElementSibling!;
    await userEvent.click(at(check, 4, 6)!);
    await expect(within(canvasElement).getAllByText('1件を選択中')[0]).toBeVisible();
  },
};

/** Tab goes: all rows, the headers, then each row. The rings are not cut by the box or by the cell beside them. */
export const Keyboard: Story = {
  render: () => <Works selectable list={works.slice(0, 1)} />,
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const { keyboard } = await real(), canvas = within(canvasElement), seen: (string | null)[] = [];
    for (let i = 0; i < 8; i++) {
      await keyboard('{Tab}');
      seen.push(document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent);
    }
    await expect(seen).toEqual(['すべて選ぶ', '作品名', '状態', '更新日', '閲覧数', '夏の旅の記録を選ぶ', '夏の旅の記録', '夏の旅の記録の操作']);
    await keyboard('{Shift>}{Tab}{/Shift}');
    const ring = getComputedStyle(canvas.getByRole('link', { name: '夏の旅の記録' }), '::before');
    await expect([ring.borderTopWidth, ring.borderTopColor, ring.top, ring.borderTopLeftRadius]).toEqual(['2px', tokenColor(canvasElement, '--ac-color-border-focused'), '6px', '16px']);
    const [check, title] = rowsOf(canvasElement)[0]!.children as unknown as [Element, Element];
    await expect(Number(getComputedStyle(check).zIndex)).toBeGreaterThan(Number(getComputedStyle(title).zIndex));
    await keyboard('{Shift>}{Tab}{/Shift} ');
    await expect(canvas.getAllByText('1件を選択中')[0]).toBeVisible();
  },
};

/** The arrow keys move the columns, and a button that gets the focus is not left under the title. */
export const KeyboardScroll: Story = {
  parameters: { width: 392 },
  render: () => <Works />,
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const { keyboard } = await real(), scroller = scrollerOf(canvasElement);
    await keyboard('{Tab}');
    await expect(scroller).toHaveFocus();
    await keyboard('{ArrowRight}');
    // Until it stands still: what is set in the middle of the movement of the key does not stay.
    await waitFor(async () => { const before = scroller.scrollLeft; await frames(5); await expect([before > 0, scroller.scrollLeft]).toEqual([true, before]); });
    scroller.scrollLeft = 1000;
    await frames();
    within(canvasElement).getByRole('button', { name: '状態' }).focus();
    await frames();
    const edge = headerOf(canvasElement, '作品名').getBoundingClientRect().right;
    await expect(within(canvasElement).getByRole('button', { name: '状態' }).getBoundingClientRect().left).toBeGreaterThanOrEqual(edge);
  },
};

/** The box decides, not the screen: one by one below 480. The roles of a table stay, and the name of the column is there. */
export const Width: Story = {
  args: { narrow: 'stack' },
  play: async ({ canvasElement }) => {
    const parent = boxOf(canvasElement).parentElement!, displays: string[] = [];
    for (const width of [480, 479]) {
      parent.style.width = `${width}px`;
      await frames();
      displays.push(getComputedStyle(rowsOf(canvasElement)[0]!).display);
    }
    await expect(displays).toEqual(['table-row', 'grid']);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('cell', { name: '更新日 2026/12/28' })).toBeVisible();
    await expect(canvas.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['作品名', '状態', '更新日', '閲覧数', '操作']);
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(4);
  },
};

/** Rows that are there stay while they are sorted. */
export const LoadingRows: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(tableOf(canvasElement)).toHaveAttribute('aria-busy', 'true');
    await expect(titlesOf(canvasElement)).toHaveLength(4);
  },
};

/** In forced colors the grounds are gone: a line says which rows are selected. */
export const ForcedColors: Story = {
  args: { selectable: true, defaultSelected: ['cafe'] },
  play: async ({ canvasElement }) => {
    await withForcedColors(async () => {
      const [first, second] = rowsOf(canvasElement).map((row) => getComputedStyle(row.lastElementChild!)) as [CSSStyleDeclaration, CSSStyleDeclaration];
      await expect([first.borderBottomWidth, second.borderTopWidth, second.borderBottomWidth]).toEqual(['0px', '2px', '2px']);
      await expect(second.borderTopColor).not.toBe(getComputedStyle(boxOf(canvasElement), '::after').borderTopColor);
    });
  },
};

const many = Array.from({ length: 300 }, (_, i) => ({ ...works[i % 4]!, id: String(i), title: `${works[i % 4]!.title} ${i + 1}` })).map(toRow);
/** 300 rows with check boxes and menus. Selecting one draws only that row again (docs/components/table.md). */
export const ManyRows: Story = {
  args: { rows: many, selectable: true, style: { maxHeight: 480 } },
  play: async ({ canvasElement }) => {
    await expect(rowsOf(canvasElement)).toHaveLength(300);
    const changed = new Set<Element>();
    const observer = new MutationObserver((list) => { for (const { target } of list) changed.add((target as Element).closest('tbody > tr') ?? target as Element); });
    observer.observe(rowsOf(canvasElement)[0]!.parentElement!, { subtree: true, attributes: true, childList: true });
    await userEvent.click(within(canvasElement).getByRole('checkbox', { name: 'カフェのメニュー 2を選ぶ' }));
    await frames();
    observer.disconnect();
    await expect([...changed]).toEqual([rowsOf(canvasElement)[1]]);
  },
};

/** Made on the server: the rows are there from the start, and nothing moves when React takes over. */
export const ServerRendered: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('server'), app = <Works selectable defaultSelected={['cafe']} narrow="stack" />, errors: unknown[] = [];
    box.innerHTML = renderToString(app);
    const before = [boxOf(box), ...rowsOf(box)].map((element) => element.offsetHeight);
    await expect(before).toEqual([280, 56, 56, 56, 56]);
    const root = hydrateRoot(box, app, { onRecoverableError: (error) => errors.push(error) });
    await userEvent.click(within(box).getByRole('checkbox', { name: 'カフェのメニューを選ぶ' }));
    await waitFor(() => expect(headerOf(box, '作品名')).toBeVisible());
    await expect([boxOf(box), ...rowsOf(box)].map((element) => element.offsetHeight)).toEqual(before);
    await expect(errors).toEqual([]);
    root.unmount();
  },
};
