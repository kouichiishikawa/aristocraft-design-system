/* For the stories of Table: the works, the words in Japanese, and a page that sorts. */
import { useState } from 'react';
import { within } from 'storybook/test';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import type { TableColumn, TableLabels, TableRow, TableSort } from './model';
import { Table, type TableProps } from './Table';

export const japanese: TableLabels = {
  selectAll: 'すべて選ぶ', select: '{name}を選ぶ', selected: '{count}件を選択中', selection: '選択', actions: '操作', rowActions: '{name}の操作',
  selectedActions: '選んだ作品へのほかの操作', sort: '並べ替え', order: '順番', ascending: '小さい順', descending: '大きい順', sorted: '{column}の{order}に並べました。', loading: '読み込み中',
};
const status = { 公開中: 'success', 下書き: 'neutral', 確認中: 'info' } as const;
export interface Work { id: string; title: string; status: keyof typeof status; date: string; views?: number }
export const works: Work[] = [
  { id: 'summer', title: '夏の旅の記録', status: '公開中', date: '2026/12/28', views: 1240 },
  { id: 'cafe', title: 'カフェのメニュー', status: '下書き', date: '2026/12/24' },
  { id: 'show', title: '展示のお知らせ', status: '確認中', date: '2026/12/19', views: 386 },
  { id: 'brand', title: 'ブランドの手引き', status: '公開中', date: '2026/11/30', views: 12905 },
];
export const columns: TableColumn[] = [
  { key: 'title', header: '作品名', sortable: true },
  { key: 'status', header: '状態', text: 'nowrap', width: 104, sortable: true },
  { key: 'date', header: '更新日', text: 'nowrap', width: 136, sortable: true },
  { key: 'views', header: '閲覧数', align: 'end', width: 120, sortable: true },
];
export const plain = columns.map((column) => ({ ...column, sortable: false }));

const nothing = () => {};
export const toRow = (work: Work): TableRow => ({
  id: work.id,
  href: `#${work.id}`,
  cells: { title: work.title, status: <Badge size="sm" status={status[work.status]}>{work.status}</Badge>, date: work.date, views: work.views?.toLocaleString('ja-JP') },
  menu: [{ label: '複製する', onSelect: nothing }, 'divider', { label: '削除する', danger: true, onSelect: nothing }],
});

/** A page that sorts its rows and keeps what is selected. */
export function Works({ list = works, sort: first = { key: 'date', direction: 'descending' }, onSortChange, ...rest }: Partial<TableProps> & { list?: Work[] }) {
  const [sort, setSort] = useState<TableSort | undefined>(first);
  const key = sort?.key as keyof Work | undefined, turn = sort?.direction === 'descending' ? -1 : 1;
  const sorted = key ? [...list].sort((a, b) => turn * (key === 'views' ? (a.views ?? 0) - (b.views ?? 0) : String(a[key]).localeCompare(String(b[key]), 'ja'))) : list;
  return (
    <Table
      label="作品"
      columns={columns}
      rows={sorted.map(toRow)}
      sort={sort}
      onSortChange={(next) => { setSort(next); onSortChange?.(next); }}
      labels={japanese}
      selectionActions={<Button size="sm">公開する</Button>}
      selectionMenu={[{ label: '削除する', danger: true, onSelect: nothing }]}
      {...rest}
    />
  );
}

/* How a test finds the parts */
export const tableOf = (element: HTMLElement) => within(element).getByRole('table');
export const rowsOf = (element: HTMLElement) => [...tableOf(element).querySelectorAll<HTMLElement>('tbody > tr')];
export const titlesOf = (element: HTMLElement) => rowsOf(element).map((row) => within(row).getByRole('rowheader').textContent);
export const headerOf = (element: HTMLElement, name: string) => within(element).getByRole('columnheader', { name });
export const boxOf = (element: HTMLElement) => element.querySelector<HTMLElement>('[data-narrow]')!;
export const scrollerOf = (element: HTMLElement) => tableOf(element).parentElement!;
export const rectOf = (element: Element) => { const { left, top, width, height } = element.getBoundingClientRect(); return [left, top, width, height].map(Math.round); };
export const frames = async (count = 2) => { for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame); };
