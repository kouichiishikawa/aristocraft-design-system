import { Badge, Button, Table } from '../../../src/index.ts';
import { BUTTON, ICON_BUTTON } from './button.jsx';
import { FILLS, FRAME_ONLY, lower, nested } from './shared.js';

const FRAME = { skip: FRAME_ONLY };
const nothing = () => {};
const SORTS = { Unsorted: undefined, Ascending: 'ascending', Descending: 'descending' };
const words = { selected: '{count}件を選択中', selectAll: 'すべて選ぶ', sort: '並べ替え' };
const menu = [{ label: '例', onSelect: nothing }];
const badge = (label) => <Badge size="sm" status="success">{label}</Badge>;

// A component of one cell stands in the middle of a table: the first and the last cell have the padding of the row.
const LINE = 'Figmaは線を1つの層で持つ。コードは要素の上のふち。線は「Divider」の層で比べる';
const LINES = { 線: LINE, 線の変数: LINE, 線の太さ: LINE, 線の太さの変数: LINE };
const ALIGN = '文字は右か中央にそろう。Figmaは残りの幅いっぱい、コードは文字の幅で測る。右端と中央は `docs/components/table.md` の画像で目で見て比べた';
const RING_AT = '輪はマスの6px内側に出る。位置と角丸は `Table.behavior.stories.tsx` のKeyboardで検査する';
const BAR = { bar: true, omit: { x: LINE, w: LINE, h: LINE }, tokens: { 高さの変数: { at: '', css: 'borderTopWidth' } } };
const BADGE = nested('Content/Badge', '.Badge-badge', { '': { at: '' }, Label: { at: '' } });
const CHECKBOX = (path) => ({ [path]: { at: '[role="checkbox"]' }, [`${path}/Mark`]: { at: ['[role="checkbox"][aria-checked="mixed"] svg.lucide-minus', '[role="checkbox"] svg.lucide-check'] } });
const HEAD = {
  '': { at: '' }, Button: { at: ['.TableHead-sort', '.Table-header'] }, 'Button/Label': { at: ['.TableHead-sort > span', '.Table-header'] },
  'Button/Sort Icon': { at: '.TableHead-sort > svg' }, 'Button/Focus Ring': { at: '.TableHead-sort', ring: true },
};
const VALUE = { '': { at: '', omit: LINES }, Value: { at: ['.Table-open', '.Table-content:not([data-part], :has(> .TableParts-bar))'], omit: { w: FILLS } } };
const RIGHT = { ...VALUE, Value: { ...VALUE.Value, omit: { x: ALIGN, w: ALIGN, ほかの見た目: ALIGN } } };
const ON_CELLS = 'コードは、選んだ行の地をマスに塗る（横に動かしても残る題名の下が、透けないように）。色は `Table.stories.tsx` のSelectedで検査する';
const TALL = 'コードは、余白でなく最小の高さ56で決める';
const TOP = { at: '', tokens: { 左の余白の変数: { at: '.TableParts-choice', css: 'paddingLeft' } }, omit: { 上の余白の変数: TALL, 下の余白の変数: TALL } };
const FIELD = {
  '': { at: '', omit: { w: 'コードは、右の余白8もこの要素が持つ。中の位置で比べる' } }, Label: { at: '.Table-name' },
  Value: { at: '.Table-content:not([data-part])', omit: RIGHT.Value.omit }, Content: FRAME, ...BADGE,
};
const columnsOf = (n, align = () => 'start', more = () => ({})) => Array.from({ length: n }, (_, i) => ({ key: String(i), header: '例', align: align(i), text: 'nowrap', ...more(i) }));
const frame = (width, node) => <div style={{ width }}>{node}</div>;

const ON_GROUND = '残る列は地を持つので、線を塗りとして測れない。「Rows」と「Viewport」の線で比べ、縦の線と続きの影は `docs/components/table.md` の画像で目で見て比べた';
const UNDER_HEAD = '見出しの下の線は、動かしても残るように見出しの擬似要素で描く。ほかの行の線で比べる';
const cellsOf = (name, layers, count, last = layers) => Object.assign({}, ...Array.from({ length: count }, (_, i) => nested(`Cells/${name}#${i + 1}`, `:nth-child(${i + 1} of [data-align])`, i === count - 1 ? last : layers)));
/** The rows inside a table: the cells `from` … `to` of the four rows that a sample draws, at `path` in Figma. */
const rowsOf = (path, from, to) => Object.assign({}, ...[1, 2, 3, 4].map((n) => {
  const row = `${path}/Table Row#${n}`, at = n === 1 ? 'thead tr' : `tbody tr:nth-child(${n - 1})`, name = n === 1 ? 'Table Header Cell' : 'Table Cell', only = from === to;
  const cells = Array.from({ length: to - from + 1 }, (_, i) => nested(`${row}/Cells/${name}${only ? '' : `#${i + 1}`}`, `${at} > :nth-child(${from + i} of [data-align])`, n === 1 ? HEAD : RIGHT));
  const line = `${at} > td:nth-child(${to} of [data-align])`; // a cell without a ground
  const divider = only ? { skip: ON_GROUND } : n === 2 ? { skip: UNDER_HEAD } : { ...BAR, at: line, tokens: { 高さの変数: { at: line, css: 'borderTopWidth' } } };
  return Object.assign({ [row]: FRAME, [`${row}/Cells`]: FRAME, [`${row}/Divider`]: divider }, ...cells);
}));

export default {
  Table: {
    root: '.Table-root',
    layers: {
      '': { at: '', line: '::after' }, Rows: FRAME, ...rowsOf('Rows', 1, 3), Pinned: FRAME, ...rowsOf('Pinned', 1, 1), Divider: { skip: ON_GROUND },
      Viewport: FRAME, 'Viewport/Rows': FRAME, ...rowsOf('Viewport/Rows', 2, 3), 'Viewport/Fade': FRAME, 'Viewport/Fade/Mask': { skip: ON_GROUND }, 'Viewport/Fade/Shade': { skip: ON_GROUND },
    },
    render: ({ v, text }) => {
      const scroll = v.Layout === 'Scroll', at = (n, i) => (scroll ? (i ? `Viewport/Rows/Table Row#${n}/Cells/` : `Pinned/Table Row#${n}/Cells/`) : `Rows/Table Row#${n}/Cells/`);
      const cell = (n, i, name) => `${at(n, i)}${name}${scroll && !i ? '' : `#${scroll ? i : i + 1}`}`;
      const columns = columnsOf(3, (i) => (i === 2 ? 'end' : 'start'), (i) => ({ width: scroll ? 160 : i % 2 ? 208 : 216, header: text(`${cell(1, i, 'Table Header Cell')}/Button/Label`), sortable: true }));
      const rows = [2, 3, 4].map((n) => ({ id: String(n), cells: Object.fromEntries([0, 1, 2].map((i) => [i, text(`${cell(n, i, 'Table Cell')}/Value`)])) }));
      return frame(scroll ? 320 : 640, <Table label="例" columns={columns} rows={rows} sort={{ key: '1', direction: 'descending' }} onSortChange={nothing} />);
    },
    code: { component: 'Table', props: { Layout: null, Rows: 'rows', Pinned: null }, states: {} },
  },
  'Table Header Cell': {
    root: 'thead th:nth-child(2)', states: { Hovered: { '.TableHead-sort': 'hover' }, Focused: { '.TableHead-sort': 'focus focus-visible' } },
    layers: HEAD,
    render: ({ v, text }) => frame(480, <Table label="例" columns={columnsOf(3, () => lower(v.Align), (i) => ({ width: 160, header: i === 1 ? text('Button/Label') : '例', sortable: i === 1 && v.Sort !== 'Off' }))} rows={[{ id: 'a', cells: {} }]} onSortChange={nothing} sort={SORTS[v.Sort] && { key: '1', direction: SORTS[v.Sort] }} />),
    code: { component: 'Table', also: 'TableColumn', props: { Label: 'header', Align: 'align', Sort: 'sortable' }, states: {} },
  },
  'Table Cell': {
    // The title is the first column. A column for the check boxes comes before it, so that it has no padding of the row either.
    root: ['[data-type="Title"] tbody th', '[data-type="Total"] tfoot td:nth-child(3)', ':is([data-type="Text"], [data-type="Custom"], [data-type="Loading"]) tbody tr:first-child td:nth-child(3)'].join(),
    states: { Hovered: { '.Table-open': 'hover' }, Focused: { '.Table-open': 'focus focus-visible' } },
    layers: {
      ...RIGHT, Bar: { at: '.TableParts-bar' }, Content: FRAME, ...BADGE,
      'Focus Ring': { at: '[data-state="Focused"] .Table-open', line: '::before', omit: Object.fromEntries(['x', 'y', 'w', 'h', '角丸', '角丸の変数', '線の位置', 'ほかの見た目'].map((k) => [k, RING_AT])) },
    },
    render: ({ v, text }) => {
      const value = v.Type === 'Custom' ? badge(text('Content/Badge/Label')) : text('Value'), cells = { 0: value, 1: value };
      const rows = v.Type === 'Loading' ? [] : [{ id: 'a', cells, href: v.State === 'Default' ? undefined : '#' }];
      return <div data-type={v.Type} data-state={v.State}>{frame(480, <Table label="例" selectable columns={columnsOf(3, () => lower(v.Align), (i) => ({ width: i < 2 ? 160 : undefined }))} rows={rows} total={v.Type === 'Total' ? cells : undefined} loading={v.Type === 'Loading'} />)}</div>;
    },
    code: { component: 'Table', also: 'TableRow', props: { Type: null, Align: null, Value: 'cells', Content: 'cells' }, states: {} },
  },
  'Table Row': {
    root: ':is([data-type="Header"] thead tr, [data-type="Body"][data-line="yes"] tbody tr:nth-child(2), [data-type="Body"][data-line="no"] tbody tr:first-child, [data-type="Total"] tfoot tr)',
    // Selected rows always have a check box in the code. The columns of a sample keep their widths, so the places are compared without it.
    configs: [{ variant: { Selected: 'False' } }, { switches: { 'Show Checkbox': true, 'Show Menu': true }, only: ['', 'Checkbox Area/Checkbox', 'Checkbox Area/Checkbox/Mark', 'Menu Area/Menu Button', 'Menu Area/Menu Button/Icon', 'Divider'] }, { switches: { 'Show Divider': false }, variant: { Type: 'Body', Selected: 'False' } }],
    layers: {
      '': { at: '', omit: { 塗り: ON_CELLS, 塗りの変数: ON_CELLS } }, 'Checkbox Area': FRAME, ...CHECKBOX('Checkbox Area/Checkbox'), Cells: FRAME, 'Menu Area': FRAME,
      ...cellsOf('Table Header Cell', HEAD, 3), ...cellsOf('Table Cell', VALUE, 3, RIGHT), ...nested('Cells/Table Cell#2', ':nth-child(2 of [data-align])', RIGHT),
      ...nested('Menu Area/Menu Button', '.Table-more > .Button-button', ICON_BUTTON), Divider: { at: ['[data-line="yes"] td:nth-child(3)', '[data-line="yes"] td:nth-child(2)'], ...BAR, tokens: { 高さの変数: { at: ['[data-line="yes"] td:nth-child(3)', '[data-line="yes"] td:nth-child(2)'], css: 'borderTopWidth' } } },
    },
    render: ({ v, on, text }) => {
      const isHead = v.Type === 'Header', count = v.Type === 'Total' ? 2 : 3, ids = columnsOf(count).map(({ key }) => key);
      const value = (i) => text(`Cells/Table ${isHead ? 'Header Cell' : 'Cell'}#${+i + 1}/${isHead ? 'Button/Label' : 'Value'}`), cells = Object.fromEntries(ids.map((i) => [i, value(i)]));
      const columns = columnsOf(count, (i) => (i === count - 1 ? 'end' : 'start'), (i) => ({ width: on('Show Checkbox') ? undefined : 624 / count + (i % (count - 1) ? 0 : 8), header: isHead ? value(i) : '例', sortable: isHead }));
      const rows = ['a', 'b'].map((id) => ({ id, cells: isHead ? {} : cells, menu: on('Show Menu') ? menu : undefined }));
      return (
        <div data-type={v.Type} data-line={on('Show Divider') ? 'yes' : 'no'}>
          {frame(640, <Table label="例" selectable={on('Show Checkbox')} selected={v.Selected === 'True' ? ['b'] : []} columns={columns} rows={rows} total={v.Type === 'Total' ? cells : undefined} sort={{ key: '1', direction: 'descending' }} onSortChange={nothing} />)}
        </div>
      );
    },
    code: { component: 'Table', also: 'TableRow', props: { Type: null, Selected: 'selected', Cells: 'cells', 'Show Checkbox': 'selectable', 'Show Menu': 'menu', 'Show Divider': null }, states: {} },
  },
  'Table Selection Bar': {
    root: '.Table-top', configs: [{}, { switches: { 'Show Menu': false } }],
    layers: {
      '': TOP, ...CHECKBOX('Checkbox'), Label: { at: '.TableParts-count', omit: { w: FILLS } }, End: FRAME, 'End/Actions': FRAME,
      ...nested('End/Actions/Button', '.TableParts-actions > .Button-button:first-of-type', BUTTON), ...nested('End/Menu Button', '.TableParts-actions > .Button-button:nth-of-type(2)', ICON_BUTTON),
    },
    render: ({ on, text }) => frame(320, <Table label="例" labels={words} selectable selected={['a', 'b']} columns={columnsOf(2)} rows={['a', 'b', 'c'].map((id) => ({ id, cells: {} }))} selectionActions={<Button size="sm">{text('End/Actions/Button/Label')}</Button>} selectionMenu={on('Show Menu') ? menu : undefined} />),
    code: { component: 'Table', also: 'TableLabels', props: { Label: 'selected', Actions: 'selectionActions', 'Show Menu': 'selectionMenu' }, states: {} },
  },
  'Table Stacked Header': {
    root: '.Table-top', configs: [{}, { switches: { 'Show Checkbox': false } }, { switches: { 'Show Sort': false } }],
    layers: { '': TOP, ...CHECKBOX('Checkbox'), Label: { at: '.TableParts-choice > .Table-onlyStacked', omit: { w: FILLS } }, ...nested('Sort Button', '.Button-button', BUTTON) },
    render: ({ on, text }) => frame(320, <Table label="例" narrow="stack" labels={{ ...words, sort: text('Sort Button/Label') }} selectable={on('Show Checkbox')} columns={columnsOf(2, () => 'start', () => ({ sortable: true }))} rows={[{ id: 'a', cells: {} }]} onSortChange={on('Show Sort') ? nothing : undefined} />),
    code: { component: 'Table', also: 'TableLabels', props: { Label: 'selectAll', 'Show Checkbox': 'selectable', 'Show Sort': 'onSortChange' }, states: {} },
  },
  'Table Record': {
    root: '.Table-row:nth-child(2)',
    configs: [{ variant: { Selected: 'False' } }, { switches: { 'Show Checkbox': true, 'Show Menu': true } }],
    layers: {
      '': { at: '', omit: { ...LINES, 間隔の変数: 'コードは、四角の列の幅32（20と間隔12）で持つ' } }, 'Checkbox Area': FRAME, ...CHECKBOX('Checkbox Area/Checkbox'), Body: FRAME, 'Body/Head': FRAME,
      'Body/Head/Title': { at: '[data-title] > .Table-content', omit: { w: FILLS } }, ...nested('Body/Head/Menu Button', '.Button-button', ICON_BUTTON), 'Body/Fields': FRAME,
      ...Object.assign({}, ...[1, 2, 3].map((n) => nested(`Body/Fields/Table Field#${n}`, `td:nth-child(${n + 1} of [data-align])`, FIELD))),
      Divider: { at: '', ...BAR },
    },
    render: ({ v, on, text }) => {
      const part = (n, what) => text(`Body/Fields/Table Field#${n}/${what}`), numbers = [1, 2, 3];
      const cells = { 0: text('Body/Head/Title'), ...Object.fromEntries(numbers.map((n) => [n, part(n, 'Value')])) };
      const columns = [{ key: '0', header: '例' }, ...numbers.map((n) => ({ key: String(n), header: part(n, 'Label') }))];
      return frame(320, <Table label="例" narrow="stack" selectable={on('Show Checkbox')} selected={v.Selected === 'True' ? ['b'] : []} columns={columns} rows={['a', 'b'].map((id) => ({ id, cells, menu: on('Show Menu') ? menu : undefined }))} />);
    },
    code: { component: 'Table', also: 'TableRow', props: { Selected: 'selected', Title: 'cells', Fields: 'cells', 'Show Checkbox': 'selectable', 'Show Menu': 'menu', 'Show Divider': null }, states: {} },
  },
  'Table Field': {
    root: '.Table-row > td', layers: FIELD,
    render: ({ v, text }) => frame(256 + 20 + 20, <Table label="例" narrow="stack" columns={[{ key: '0', header: '例' }, { key: '1', header: text('Label') }]} rows={[{ id: 'a', cells: { 0: '例', 1: v.Type === 'Custom' ? badge(text('Content/Badge/Label')) : text('Value') } }]} />),
    code: { component: 'Table', also: 'TableColumn', props: { Type: null, Label: 'header', Value: 'rows', Content: 'rows' }, states: {} },
  },
  'Table Empty': {
    root: '.TableParts-empty', configs: [{}, { switches: { 'Show Description': false } }, { switches: { 'Show Action': false } }],
    layers: { '': { at: '', omit: LINES }, Title: { at: '.TableParts-emptyTitle', omit: RIGHT.Value.omit }, Description: { at: 'p:nth-child(2)', omit: RIGHT.Value.omit }, Action: { at: '.TableParts-emptyAction' }, ...nested('Action/Button', '.Button-button', BUTTON), Divider: { at: '', ...BAR } },
    render: ({ on, text }) => frame(640, <Table label="例" columns={columnsOf(2)} rows={[]} empty={{ title: text('Title'), description: on('Show Description') ? text('Description') : undefined, action: on('Show Action') && <Button size="sm">{text('Action/Button/Label')}</Button> }} />),
    code: { component: 'Table', also: 'TableEmpty', props: { Title: 'title', Description: 'description', 'Show Description': 'description', 'Show Action': 'action' }, states: {} },
  },
};
