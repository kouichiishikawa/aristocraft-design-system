import { Badge, Button, Table, type TableColumn, type TableProps, type TableRow } from '../../src/index';
import { ground, icon, line, ring, text, type Entry, type Sample } from '../define';
import { LONG_HELP, LONG_LABEL } from './TextField';

const nothing = () => {};
const BOX = '[data-narrow]', TITLE = 'tbody [data-title]', SORTED = 'thead button[data-sorted]', CELL = 'tbody [data-align="end"] > div';
const FRAME = { rule: 'reference', why: '枠と行の間の線は飾り。行は、文字の並びと間隔で分かれて見える' } as const;
const columns: TableColumn[] = [
  { key: 'title', header: '作品名', sortable: true }, { key: 'status', header: '状態', text: 'nowrap' }, { key: 'views', header: '閲覧数', align: 'end', sortable: true },
];
const row = (id: string, title: string, more: Partial<TableRow> = {}) => ({ id, cells: { title, status: <Badge size="sm" status="success">公開中</Badge>, views: '1,240' }, menu: [{ label: '複製する', onSelect: nothing }], ...more }) as TableRow;
const rows = [row('a', '夏の旅の記録', { href: '#a' }), row('b', 'カフェのメニュー', { href: '#b' })];
const base: TableProps = { label: '作品', columns, rows, sort: { key: 'views', direction: 'descending' }, onSortChange: nothing, total: { title: '合計', views: '2,480' } };
const words = [text('見出し', 'thead th[data-title] button'), text('並べている列の見出し', SORTED), icon('並べ替えの印', 'thead th[data-title] button > svg'), icon('並べている列の矢印', `${SORTED} > svg`), text('題名', `${TITLE} a`), text('マスの文字', CELL), text('合計', 'tfoot [data-title]')];

const wide = (props: Partial<TableProps> = {}) => <div style={{ width: 640 }}><Table {...base} {...props} /></div>;
const narrow = (props: Partial<TableProps> = {}) => <div style={{ width: 360 }}><Table {...base} narrow="stack" {...props} /></div>;
const samples: Sample[] = [
  { look: '一覧', state: 'default', node: wide(), targets: [...words, line('枠', BOX, '::after', FRAME), line('行の線', 'tbody tr:nth-child(2) td', undefined, FRAME)] },
  { look: '一覧', state: 'hovered', act: { do: 'hover', at: 'thead th[data-title] button' }, node: wide(), targets: [text('見出し', 'thead th[data-title] button'), icon('並べ替えの印', 'thead th[data-title] button > svg')] },
  { look: '一覧', state: 'focused', act: { do: 'focus', at: 'thead th[data-title] button' }, node: wide(), targets: [ring('thead th[data-title] button')] },
  { look: '題名', state: 'hovered', act: { do: 'hover', at: `${TITLE} a` }, node: wide(), targets: [text('題名', `${TITLE} a`)] },
  { look: '題名', state: 'focused', act: { do: 'focus', at: `${TITLE} a` }, node: wide(), targets: [{ id: 'フォーカスの輪', fg: { at: `${TITLE} a`, prop: 'borderTopColor', pseudo: '::before' }, bg: { behind: TITLE }, rule: 'graphic' }] },
  {
    look: '選択', state: 'selected', node: wide({ selectable: true, selected: ['b'], selectionActions: <Button size="sm">公開する</Button> }),
    targets: [
      text('選んだ数', '[class*="_count_"]'), // Not the title: its ground is in two layers, of the same colors as here.
      text('選んだ行の文字', 'tr[data-selected] [data-align="end"] > div'),
      ground('選んだ行の地', 'tr[data-selected] [data-align="end"]', { rule: 'reference', why: '選んだ行は、チェックの入った四角で分かる。地は、行の広がりを見せる飾り' }),
    ],
  },
  { look: '1件ずつ', state: 'default', node: narrow(), targets: [text('値の見出し', 'tbody [class*="_name_"]'), text('題名', `${TITLE} a`), text('値', CELL)] },
  { look: '1件ずつ', state: 'selected', node: narrow({ selectable: true, selected: ['b'] }), targets: [text('値の見出し', 'tr[data-selected] [class*="_name_"]'), text('選んだ行の題名', 'tr[data-selected] [data-title] a')] },
  { look: '空', state: 'default', node: wide({ rows: [], total: undefined, empty: { title: '作品はまだありません', description: '最初の作品を作ると、ここに並びます。' } }), targets: [text('題名', '[class*="_emptyTitle_"]'), text('説明', '[class*="_empty_"] > p:nth-child(2)')] },
  { look: '読み込み中', state: 'loading', node: wide({ rows: [], total: undefined, loading: true }), targets: [ground('灰色の面', '[class*="_bar_"]', { rule: 'reference', why: 'まだ何も無い所の印。読み込み中だと、読み上げでも知らせる' })] },
];

const all = '[role="checkbox"][aria-checked]', boxAt = (n: number) => `tbody tr:nth-child(${n}) [role="checkbox"]`, menuAt = (n: number) => `tbody tr:nth-child(${n}) button[aria-haspopup]`, linkAt = (n: number) => `tbody tr:nth-child(${n}) [data-title] > div > *`;
const opened = (log: (text: string) => void) => [row('a', '夏の旅', { onOpen: () => log('open') }), row('b', 'カフェ', { onOpen: () => log('open b') })];
const lists = (words: string, body: string) => (['scroll', 'stack'] as const).map((form) => (
  <Table
    key={form} label="作品" narrow={form} selectable onSortChange={nothing} sort={{ key: 'title', direction: 'ascending' }}
    columns={[{ key: 'title', header: words, sortable: true }, { key: 'note', header: words }, { key: 'views', header: '閲覧数', align: 'end' }]}
    rows={['a', 'b'].map((id) => ({ id, href: '#', cells: { title: words, note: body, views: '1,240' }, menu: [{ label: '複製する', onSelect: nothing }] }))}
    total={{ title: '合計', views: '2,480' }}
  />
));

const entry: Entry = {
  component: 'Table',
  samples,
  keyboard: [
    { id: '並べ替えと題名', node: (log) => <Table {...base} rows={opened(log)} onSortChange={(sort) => log(`${sort.key} ${sort.direction}`)} />,
      steps: [
        { keys: ['Tab'], focus: 'thead th[data-title] button' }, { keys: ['Enter'], log: 'title ascending' },
        { keys: ['Tab'], focus: SORTED, has: ['thead th[aria-sort]', 'aria-sort', 'descending'] }, { keys: ['Space'], log: 'title ascending,views ascending' },
        { keys: ['Tab'], focus: linkAt(1) }, { keys: ['Enter'], log: 'title ascending,views ascending,open' },
        { keys: ['Tab'], focus: menuAt(1) }, { keys: ['Tab'], focus: linkAt(2) }, { keys: ['Tab'], focus: menuAt(2) },
      ] },
    { id: '行を選ぶ', node: (log) => <Table {...base} columns={columns.map((c) => ({ ...c, sortable: false }))} rows={opened(log)} selectable onSelectedChange={(ids) => log(ids.join('+') || 'none')} selectionActions={<Button size="sm" onClick={() => log('act')}>公開する</Button>} />,
      steps: [
        { keys: ['Tab'], focus: all, has: [all, 'aria-checked', 'false'] }, { keys: ['Space'], log: 'a+b', focus: all, has: [all, 'aria-checked', 'true'] },
        { keys: ['Tab', 'Enter'], log: 'a+b,act' }, { keys: ['Tab'], focus: boxAt(1) }, { keys: ['Space'], log: 'a+b,act,b', has: [all, 'aria-checked', 'mixed'] },
        { keys: ['Tab', 'Tab'], focus: menuAt(1) }, { keys: ['Tab'], focus: boxAt(2) }, { keys: ['Tab', 'Tab'], focus: menuAt(2) },
      ] },
  ],
  layout: { normal: lists('題名', '中身の文。'), long: lists(LONG_LABEL, LONG_HELP) },
};
export default entry;
