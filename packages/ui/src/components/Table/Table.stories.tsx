import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { tokenColor } from '../TextField/field.testing';
import { Table } from './Table';
import { boxOf, columns, headerOf, japanese, plain, rectOf, rowsOf, scrollerOf, tableOf, titlesOf, toRow, Works, works } from './table.testing';

const meta = {
  title: 'Components/Table',
  component: Table,
  args: { label: '作品', columns, rows: works.map(toRow), labels: japanese },
  argTypes: { ref: { table: { disable: true } }, columns: { control: false }, rows: { control: false }, selectionActions: { control: false } },
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: (parameters.width as number) ?? 720, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component:
          '行と列で情報を並べる。管理画面の一覧、金額や数字の表、読むための表に使う。名前と値の組だけのとき、長い文章、表の中での編集には使わない。'
          + '並べ替えの計算は使う側が行い、部品は押された列と向きを知らせる。狭い幅では、横に動かす形（`narrow="scroll"`、指定しないとき）と、1件ずつ並べる形（`narrow="stack"`）から選ぶ。',
      },
    },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 一覧。並べ替え、行を選ぶ、行ごとのメニュー。 */
export const List: Story = {
  render: (args) => <Works selectable onSortChange={args.onSortChange} onSelectedChange={args.onSelectedChange} />,
  args: { onSortChange: fn(), onSelectedChange: fn() },
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('56 high, 20 at both ends, and the line of the outlined Card', async () => {
      const table = tableOf(canvasElement), [first, second] = rowsOf(canvasElement) as [HTMLElement, HTMLElement];
      await expect([...table.querySelectorAll('tr')].map((row) => row.getBoundingClientRect().height)).toEqual([56, 56, 56, 56, 56]);
      const box = boxOf(canvasElement).getBoundingClientRect(), line = getComputedStyle(boxOf(canvasElement), '::after');
      await expect(within(first).getByRole('checkbox').getBoundingClientRect().left - box.left).toBe(20);
      await expect([line.borderTopWidth, line.borderTopColor]).toEqual(['1px', tokenColor(canvasElement, '--ac-color-border-subtle')]);
      const cell = getComputedStyle(within(second).getAllByRole('cell')[1]!);
      await expect([cell.borderTopColor, cell.fontSize]).toEqual([tokenColor(canvasElement, '--ac-color-border-subtle'), '14px']);
    });
    await step('Sort: only the sorted column has aria-sort, and each press turns the order around', async () => {
      const sorts = () => within(canvasElement).getAllByRole('columnheader').map((header) => header.getAttribute('aria-sort')).filter(Boolean);
      await expect(headerOf(canvasElement, '更新日')).toHaveAttribute('aria-sort', 'descending');
      await userEvent.click(canvas.getByRole('button', { name: '閲覧数' }));
      await expect(args.onSortChange).toHaveBeenLastCalledWith({ key: 'views', direction: 'ascending' });
      await expect(titlesOf(canvasElement)).toEqual(['カフェのメニュー', '展示のお知らせ', '夏の旅の記録', 'ブランドの手引き']);
      await userEvent.click(canvas.getByRole('button', { name: '閲覧数' }));
      await expect(titlesOf(canvasElement)[0]).toBe('ブランドの手引き');
      await expect(sorts()).toEqual(['descending']);
      await expect(canvas.getByText('閲覧数の大きい順に並べました。')).toBeInTheDocument();
      await userEvent.click(canvas.getByRole('button', { name: '更新日' }));
      await userEvent.click(canvas.getByRole('button', { name: '更新日' }));
    });
  },
};

/** 行を選ぶと、見出しの行が操作の帯に入れ替わる。表の位置は動かない。 */
export const Selected: Story = {
  render: (args) => <Works selectable defaultSelected={['summer', 'show']} onSelectedChange={args.onSelectedChange} />,
  args: { onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement), all = canvas.getByRole('checkbox', { name: 'すべて選ぶ' });
    const places = () => [tableOf(canvasElement), ...tableOf(canvasElement).querySelectorAll('th, td')].map(rectOf);
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
    await expect(canvas.getByText('2件を選択中')).toBeVisible();
    const before = places();
    await userEvent.click(all);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(expect.arrayContaining(works.map(({ id }) => id)));
    await expect(all).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(all);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith([]);
    await expect(all).toHaveFocus();
    await expect(canvas.queryByRole('button', { name: '公開する' })).toBeNull();
    await expect(places()).toEqual(before);
    for (const name of ['夏の旅の記録', '展示のお知らせ']) await userEvent.click(canvas.getByRole('checkbox', { name: `${name}を選ぶ` }));
    await expect(canvas.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['選択', '作品名', '状態', '更新日', '閲覧数', '操作']);
  },
};

/** 金額の表。数字は右にそろえ、最後に合計の行を置く。単位は見出しに書く。 */
export const Amounts: Story = {
  args: {
    label: '見積もり',
    columns: [
      { key: 'item', header: '内容' },
      { key: 'count', header: '数量', align: 'end', width: 96 },
      { key: 'price', header: '単価（円）', align: 'end', width: 144 },
      { key: 'sum', header: '金額（円）', align: 'end', width: 144 },
    ],
    rows: [
      { id: 'photo', cells: { item: '撮影', count: 2, price: '40,000', sum: '80,000' } },
      { id: 'retouch', cells: { item: 'レタッチ', count: 12, price: '3,500', sum: '42,000' } },
      { id: 'export', cells: { item: 'データの書き出し', count: 1, price: '8,000', sum: '8,000' } },
    ],
    total: { item: '合計', sum: '130,000' },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), sum = canvas.getByRole('cell', { name: '130,000' });
    const right = (element: HTMLElement) => { const range = document.createRange(); range.selectNodeContents(element); return Math.round(range.getBoundingClientRect().right); };
    await expect(new Set(['80,000', '42,000', '130,000'].map((name) => right(canvas.getByRole('cell', { name })))).size).toBe(1);
    await expect(right(canvas.getByRole('columnheader', { name: '金額（円）' }))).toBe(right(sum));
    await expect(getComputedStyle(sum).fontVariantNumeric).toBe('tabular-nums');
    await expect(getComputedStyle(sum).fontWeight).toBe('500');
    await expect(sum.closest('tfoot')).not.toBeNull();
  },
};

/** 読むための表。長い文は折り返す。 */
export const Reading: Story = {
  args: {
    label: '役割',
    columns: [{ key: 'role', header: '役割', text: 'nowrap', width: 136 }, { key: 'can', header: 'できること' }, { key: 'who', header: '向いている人' }],
    rows: [
      { id: 'view', cells: { role: '見る人', can: '作品を見て、コメントを書く。', who: '感想や確認だけをお願いする相手。' } },
      { id: 'edit', cells: { role: '編集する人', can: '作品の中身を変え、新しいバージョンを保存する。', who: '一緒に作る人。' } },
      { id: 'admin', cells: { role: '管理する人', can: '編集に加えて、公開の範囲と支払いを変え、ほかの人を招待する。', who: '責任を持つ1人か2人。' } },
    ],
  },
};

/** 狭い幅の1つ目。題名の列が左に残り、ほかの列を横に動かす。 */
export const NarrowScroll: Story = {
  parameters: { width: 392 },
  render: () => <Works />,
  play: async ({ canvasElement }) => {
    const scroller = scrollerOf(canvasElement), title = within(canvasElement).getByRole('rowheader', { name: '夏の旅の記録' });
    await expect(scroller).toHaveAttribute('role', 'region');
    await expect(scroller).toHaveAccessibleName('作品');
    await expect(scroller).toHaveAttribute('tabindex', '0');
    await expect(scroller).toHaveAttribute('data-more');
    const { left } = title.getBoundingClientRect();
    scroller.scrollLeft = 1000;
    await expect(title.getBoundingClientRect().left).toBe(left);
    await expect(getComputedStyle(headerOf(canvasElement, '作品名'), '::before').backgroundColor).toBe(tokenColor(boxOf(canvasElement), '--ac-elevation-surface-default')); // or the lines that pass below it would show through
    await new Promise((done) => setTimeout(done, 100));
    await expect(scroller).not.toHaveAttribute('data-more');
    scroller.scrollLeft = 0;
  },
};

/** 狭い幅の2つ目。1件ずつ並べる。並べ替えは、一番上の行のボタンから選ぶ。 */
export const NarrowStack: Story = {
  parameters: { width: 392 },
  render: (args) => <Works selectable narrow="stack" onSortChange={args.onSortChange} />,
  args: { onSortChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement), body = within(document.body);
    await expect(rowsOf(canvasElement)[0]!.getBoundingClientRect().height).toBe(132); // 12 + 32 + 4 + 72 + 12, the line included
    await expect(canvas.getAllByRole('cell', { name: '閲覧数 1,240' })).toHaveLength(1);
    await expect(canvas.getAllByRole('row')).toHaveLength(5);
    await userEvent.click(canvas.getByRole('button', { name: '並べ替え: 更新日, 大きい順' }));
    await userEvent.click(await body.findByRole('menuitemradio', { name: '閲覧数' }));
    await expect(args.onSortChange).toHaveBeenLastCalledWith({ key: 'views', direction: 'descending' });
    await userEvent.click(body.getByRole('menuitemradio', { name: '小さい順' }));
    await expect(titlesOf(canvasElement)[0]).toBe('カフェのメニュー');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull()); // what guards its focus goes with it
  },
};

/** 1件ずつ並べる形で、行を選んだとき。 */
export const NarrowStackSelected: Story = {
  parameters: { width: 392 },
  render: () => <Works selectable narrow="stack" defaultSelected={['summer']} list={works.slice(0, 2)} />,
};

const long = [{ id: 'a', cells: { title: '海辺の町で撮った、夏の終わりの旅の記録と、その帰り道', views: '1,240' } }, { id: 'b', cells: { title: 'カフェのメニュー' } }];
const two = [plain[0]!, { ...plain[3]!, width: undefined }];

/** 長い題名は折り返す。値が無いマスは「–」。 */
export const LongTitle: Story = {
  parameters: { width: 392 },
  args: { columns: two, rows: long },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('cell', { name: '–' })).toBeVisible();
    await expect(rowsOf(canvasElement)[0]!.offsetHeight).toBe(56); // two lines of 20
  },
};

/** 1行で切る列。使う側が列ごとに `text: 'truncate'` を選ぶ。 */
export const Truncated: Story = {
  parameters: { width: 392 },
  args: { columns: [{ ...two[0]!, text: 'truncate' }, two[1]!], rows: long },
  play: async ({ canvasElement }) => {
    const content = within(canvasElement).getAllByRole('rowheader')[0]!.firstElementChild!;
    await expect(content.scrollWidth).toBeGreaterThan(content.clientWidth);
    await expect(scrollerOf(canvasElement)).not.toHaveAttribute('role'); // it fits, so it is not a stop of Tab
  },
};

/** 高さを決めると、見出しが上に残る。 */
export const FixedHeader: Story = {
  render: () => <Works selectable style={{ maxHeight: 280 }} list={Array.from({ length: 12 }, (_, i) => ({ ...works[i % 4]!, id: String(i), title: `${works[i % 4]!.title} ${i + 1}` }))} />,
  play: async ({ canvasElement }) => {
    const header = headerOf(canvasElement, '更新日'), { top } = header.getBoundingClientRect();
    await expect(boxOf(canvasElement).offsetHeight).toBe(280);
    scrollerOf(canvasElement).scrollTop = 200;
    await expect(header.getBoundingClientRect().top).toBe(top);
    await expect(scrollerOf(canvasElement)).toHaveAttribute('role', 'region');
    scrollerOf(canvasElement).scrollTop = 0;
  },
};

/** 1件も無いとき。見出しは残し、次にできることを1つ書く。 */
export const Empty: Story = {
  args: { rows: [], columns, onSortChange: fn(), empty: { title: '作品はまだありません', description: '最初の作品を作ると、ここに並びます。', action: <Button size="sm">作品を作る</Button> } },
  play: async ({ canvasElement }) => {
    await expect(headerOf(canvasElement, '作品名')).toBeVisible();
    await expect(within(canvasElement).getAllByRole('button').map((button) => button.textContent)).toEqual(['作品を作る']); // nothing to sort
  },
};

/** 最初の読み込み中。並べ替えの間は、今の行を残す（`rows` を渡したまま `loading` にする）。 */
export const Loading: Story = {
  args: { rows: [], loading: true, columns },
  play: async ({ canvasElement }) => {
    await expect(tableOf(canvasElement)).toHaveAttribute('aria-busy', 'true');
    await expect(rowsOf(canvasElement)).toHaveLength(3);
    await expect(within(canvasElement).queryByRole('rowheader')).toBeNull();
    await expect(within(canvasElement).getByText('読み込み中')).toBeInTheDocument();
  },
};
