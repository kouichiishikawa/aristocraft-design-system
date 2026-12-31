// Prints the `use_figma` script that builds or updates the components of the "Table" page.
//   node figma/table-stage.js <head|cell|row|bar|record|empty|table>[,…] [--check] → use_figma   (in that order; icons, checkbox, badge, button and icon-button first)
// A text layer is never named Text: Figma renames such a layer to its own characters, and the link to the property is lost.
// Design: docs/components/table.md. What exists is updated in place; --check only lists the differences (lib/field.js).
//   Table Header Cell   — Align 2 × (Sort Off + Unsorted 3 + Ascending 2 + Descending 2 states) = 16. The sort icon always shows; on the right side it comes first
//   Table Cell          — Type × Align × State = 11. Custom has a slot, for a Badge or an Avatar
//   Table Row           — Header, Body (Selected 2), Total. Slot of cells, with the check box and the menu button at the two ends
//   Table Selection Bar — takes the place of the Header row while rows are selected.  Table Stacked Header — the head of the one-by-one form
//   Table Record        — one row of the one-by-one form: a title and a slot of Table Field
//   Table Empty         — under the Header row when there is nothing to list
//   Table               — Layout Rows | Scroll. The box of the outlined Card with a slot of rows
import { fieldLib } from './lib/field.js';
import { RELINK_LIB } from './lib/relink.js';
import { CELL_KINDS, HEAD_COLS, ROW_KINDS, TABLE_GRID } from './table-grid.js';
import { TABLE_TEXT } from './table-text.js';

const COMMON = String.raw`
const D = __TEXT__, G = __GRID__, S = (n) => 'Dimension/Space/' + n, W = 'Border/Width/Default', ROW_H = 56; // 32 + 12 + 12; no variable has this value
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const pads = (n, [t, r, b, l]) => { for (const [k, x] of [['paddingTop', t], ['paddingRight', r], ['paddingBottom', b], ['paddingLeft', l]]) if (x) bind(n, { [k]: S(x) }); else put(n, k, 0); };
const fillW = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const over = (parent, n, x, y, w, h, vertical, horizontal = 'STRETCH') => { parent.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.resize(w, h); n.x = x; n.y = y; n.constraints = { horizontal, vertical }; return n; };
const box = (parent, name, w, h) => { const a = auto(name, 'HORIZONTAL'); parent.appendChild(a); a.resize(w, h); a.layoutSizingHorizontal = 'FIXED'; a.layoutSizingVertical = 'FIXED'; a.counterAxisAlignItems = 'CENTER'; return a; };
const column = (s) => { s.layoutMode = 'VERTICAL'; s.counterAxisAlignItems = 'MIN'; s.layoutSizingVertical = 'HUG'; return s; }; // turning a slot vertical fixes its height
const slotNote = (owner, note) => { for (const [k, d] of Object.entries(owner.componentPropertyDefinitions)) if (d.type === 'SLOT') { const ids = (l) => (l ?? []).map((x) => x.key).join(); if (d.description !== note.description || (note.preferredValues && ids(d.preferredValues) !== ids(note.preferredValues))) write(owner, 'slot ' + k, () => owner.editComponentProperty(k, note)); } };
const swap = (n) => ({ type: n.type, key: n.key });
const wide = (c, w) => { c.resize(w, ROW_H); c.counterAxisSizingMode = c.layoutMode === 'VERTICAL' ? 'FIXED' : 'AUTO'; c.primaryAxisSizingMode = c.layoutMode === 'VERTICAL' ? 'AUTO' : 'FIXED'; return c; };
const done = async (key, id, items) => { const o = await figma.getNodeByIdAsync(id); out[key] = { id, props: Object.keys(o.componentPropertyDefinitions), at: items.map((i) => [i.c.id, i.name, Math.round(i.c.width) + 'x' + Math.round(i.c.height)]) }; return o; };
const checkbox = async () => { const set = await main('Checkbox', 'Checkbox Control'); return (on) => Object.assign(variant(set, 'Size=Medium, Checked=' + on + ', State=Default').createInstance(), { name: 'Checkbox' }); };
const more = async () => { const set = await main('Icon Button', 'Icon Button'), dots = await main('Icons', 'Icon/Ellipsis'); return () => { const b = variant(set, 'Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(); b.name = 'Menu Button'; props(b.children.find((n) => n.name === 'Icon'), { Glyph: dots.id }); return b; }; };
const rule = async () => { const set = await main('Divider', 'Divider'); return (dir) => Object.assign(variant(set, 'Orientation=' + dir).createInstance(), { name: 'Divider' }); };
`;
const HEAD = String.raw`
const icon = await loadIcons(['Icon/Chevrons Up Down', 'Icon/Arrow Up', 'Icon/Arrow Down']), ring = await main('Focus Ring', 'Focus Ring'), COLS = __COLS__, glyph = { Unsorted: 'Icon/Chevrons Up Down', Ascending: 'Icon/Arrow Up', Descending: 'Icon/Arrow Down' };
const strong = (i) => ['Ascending', 'Descending'].includes(i.sort) || i.state === 'Hovered';
const items = ['Start', 'End'].flatMap((align, r) => COLS.map((k, c) => ({ ...k, align, name: 'Align=' + align + ', Sort=' + k.sort + ', State=' + k.state, x: G.head.pad + c * G.head.colW, y: G.head.pad + r * G.head.rowH, layers: ['Button/Label', ...(k.sort === 'Off' ? [] : ['Button/Sort Icon']), ...(k.state === 'Focused' ? ['Button/Focus Ring'] : [])] })));
const r = await relinker({ name: 'Table Header Cell', items, texts: [{ prop: 'Label', def: D.label, path: 'Button/Label', style: () => 'Font/Label/MD', ink: (i) => (strong(i) ? 'Color/Text/Default' : 'Color/Text/Subtle') }] });
const { id } = await buildField({ page: 'Table', name: 'Table Header Cell', x: 0, y: 400, isSet: true, description: D.head, items, size: [G.head.pad * 2 + 7 * G.head.colW + G.head.w, G.head.pad * 2 + G.head.rowH + ROW_H],
  create: (i) => {
    const c = wide(component('HORIZONTAL'), G.head.w); c.counterAxisAlignItems = 'CENTER'; c.primaryAxisAlignItems = i.align === 'End' ? 'MAX' : 'MIN';
    const b = auto('Button', 'HORIZONTAL'); c.appendChild(b); b.counterAxisAlignItems = 'CENTER';
    const t = text('Label', 'Font/Label/MD', D.label, 'Color/Text/Subtle'); b.appendChild(t);
    if (i.sort !== 'Off') { const g = icon('Small', glyph[i.sort], 'Sort Icon', strong(i) ? 'Color/Icon/Default' : 'Color/Icon/Subtle'); if (i.align === 'End') b.insertChild(0, g); else b.appendChild(g); }
    if (i.state === 'Focused') over(b, Object.assign(ring.createInstance(), { name: 'Focus Ring' }), -2, -2, b.width + 4, b.height + 4, 'STRETCH');
    return c;
  },
  update: (c, i) => {
    r.unlink(); pads(c, [200, 300, 200, 300]); put(c, 'minHeight', ROW_H); bind(layer(c, 'Button'), { itemSpacing: S(100) }); r.dress(c, i);
    const g = layer(c, 'Button/Sort Icon'); if (g) for (const s of g.findAll((n) => n.type === 'VECTOR')) color(s, 'fills', strong(i) ? 'Color/Icon/Default' : 'Color/Icon/Subtle');
    const f = layer(c, 'Button/Focus Ring'); if (f) { put(f, 'cornerRadius', 6); put(f, 'cornerSmoothing', 0); } // 4 + 2, as around the check box
  }, links: [['Button/Label', 'Label', 'characters', D.label]] });
r.restore(); await done('head', id, items);`;
const CELL = String.raw`
const ring = await main('Focus Ring', 'Focus Ring'), badges = await main('Badge', 'Badge'), KINDS = __KINDS__;
const items = KINDS.map((k, n) => ({ ...k, name: 'Type=' + k.type + ', Align=' + k.align + ', State=' + k.state, x: G.cell.pad + (n % G.cell.cols) * G.cell.colW, y: G.cell.pad + Math.floor(n / G.cell.cols) * G.cell.rowH, layers: [{ Loading: 'Bar', Custom: 'Content' }[k.type] ?? 'Value', ...(k.state === 'Focused' ? ['Focus Ring'] : [])] }));
const style = (i) => (i.type === 'Text' ? 'Font/Body/SM' : i.state === 'Hovered' ? 'Font/Label/MD Underlined' : 'Font/Label/MD');
await figma.loadFontAsync(styles['Font/Label/MD Underlined'].fontName);
const r = await relinker({ name: 'Table Cell', items, texts: [{ prop: 'Value', def: D.text, path: 'Value', style, ink: () => 'Color/Text/Default' }] });
const { id } = await buildField({ page: 'Table', name: 'Table Cell', x: 0, y: 700, isSet: true, description: D.cell, items, size: [G.cell.pad * 2 + 4 * G.cell.colW + G.cell.w, G.cell.pad * 2 + 2 * G.cell.rowH + ROW_H],
  create: (i) => {
    const c = wide(component('HORIZONTAL'), G.cell.w), end = i.align === 'End'; c.counterAxisAlignItems = 'CENTER'; c.primaryAxisAlignItems = end ? 'MAX' : 'MIN';
    if (i.type === 'Loading') { const b = figma.createRectangle(); b.name = 'Bar'; c.appendChild(b); b.resize(end ? 48 : 104, 16); if (!end) b.layoutSizingHorizontal = 'FILL'; return c; }
    if (i.type === 'Custom') { const s = slot(c, c, 'Content', true); s.primaryAxisAlignItems = end ? 'MAX' : 'MIN'; s.appendChild(props(variant(badges, 'Status=Success, Emphasis=Subtle, Size=Small').createInstance(), { Label: D.badge })); return c; }
    const t = text('Value', style(i), D.text, 'Color/Text/Default'); c.appendChild(t); fillText(t); if (end) t.textAlignHorizontal = 'RIGHT';
    if (i.state === 'Focused') over(c, Object.assign(ring.createInstance(), { name: 'Focus Ring' }), 6, 6, c.width - 12, c.height - 12, 'STRETCH');
    return c;
  },
  update: (c, i) => {
    r.unlink(); pads(c, [200, 300, 200, 300]); put(c, 'minHeight', ROW_H); r.dress(c, i);
    if (i.type === 'Loading') { const b = layer(c, 'Bar'); bind(b, { height: 'Dimension/Size/400', ...all('Dimension/Radius/100') }); color(b, 'fills', 'Color/Background/Neutral/Subtlest'); if (i.align === 'Start') put(b, 'maxWidth', 104); } // narrower in a narrow column
    if (i.type === 'Custom') bind(layer(c, 'Content'), { itemSpacing: S(200) });
    if (i.state === 'Focused') { const f = layer(c, 'Focus Ring'); bind(f, all('Dimension/Radius/400')); put(f, 'cornerSmoothing', 0); } // as in Accordion: the corner of the box does not cut it
  }, links: [['Value', 'Value', 'characters', D.text]] });
r.restore(); slotNote(await done('cell', id, items), { description: D.content });`;
const ROW = String.raw`
const [head, cell, tick, dots, line] = [await main('Table', 'Table Header Cell'), await main('Table', 'Table Cell'), await checkbox(), await more(), await rule()], KINDS = __KINDS__;
const items = KINDS.map((k, n) => ({ ...k, name: 'Type=' + k.type + ', Selected=' + k.selected, x: G.row.pad, y: G.row.pad + n * G.row.rowH, layers: ['Checkbox Area', 'Cells', 'Menu Area', ...(k.type === 'Header' ? [] : ['Divider'])] })); // the first row of the box has no line above it
const h = (align, sort, Label) => props(variant(head, 'Align=' + align + ', Sort=' + sort + ', State=Default').createInstance(), { Label });
const b = (type, align, Value) => props(variant(cell, 'Type=' + type + ', Align=' + align + ', State=Default').createInstance(), { Value });
const { id } = await buildField({ page: 'Table', name: 'Table Row', x: 0, y: 1100, isSet: true, description: D.row, items, size: [G.row.pad * 2 + G.row.w, G.row.pad * 2 + 3 * G.row.rowH + ROW_H],
  create: (i) => {
    const c = wide(component('HORIZONTAL'), G.row.w); c.counterAxisAlignItems = 'CENTER';
    const a = box(c, 'Checkbox Area', 32, 20); a.primaryAxisAlignItems = 'MAX'; if (i.type !== 'Total') exposed(a, tick(i.selected === 'True' ? 'On' : 'Off'), 'Checkbox');
    const s = slot(c, c, 'Cells', true);
    const list = i.type === 'Header' ? [h('Start', 'Unsorted', '作品名'), h('Start', 'Descending', '更新日'), h('End', 'Unsorted', '閲覧数')] : i.type === 'Body' ? [b('Title', 'Start', '夏の旅の記録'), b('Text', 'Start', '2026/12/28'), b('Text', 'End', '1,240')] : [b('Total', 'Start', '合計'), b('Total', 'End', '1,240')];
    for (const x of list) { s.appendChild(x); x.layoutSizingHorizontal = 'FILL'; }
    const m = box(c, 'Menu Area', 40, 32); m.primaryAxisAlignItems = 'CENTER'; if (i.type === 'Body') m.appendChild(dots());
    if (i.type !== 'Header') over(c, line('Horizontal'), 0, 0, G.row.w, 1, 'MIN');
    return c;
  },
  update: (c, i) => { pads(c, [0, 200, 0, 200]); put(c, 'minHeight', ROW_H); color(c, 'fills', i.selected === 'True' ? 'Color/Background/Neutral/Subtlest' : undefined); },
  links: [['Divider', 'Show Divider', 'visible', true], ['Checkbox Area', 'Show Checkbox', 'visible', false], ['Menu Area', 'Show Menu', 'visible', false]] });
slotNote(await done('row', id, items), { description: D.cells, preferredValues: [swap(head), swap(cell)] });`;
const BAR = String.raw`
const [tick, dots, buttons, down] = [await checkbox(), await more(), await main('Button', 'Button'), await main('Icons', 'Icon/Arrow Down')];
const button = (look, Label, sort) => { const o = props(variant(buttons, 'Variant=' + look + ', Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label, ...(sort ? { 'Icon After': true } : {}) }); if (sort) props(o.children.find((n) => n.name === 'Icon After'), { Glyph: down.id }); return o; };
const strip = (on, chars) => { const c = wide(component('HORIZONTAL'), G.record.w); c.counterAxisAlignItems = 'CENTER'; exposed(c, tick(on), 'Checkbox'); const t = text('Label', 'Font/Label/MD', chars, 'Color/Text/Default'); c.appendChild(t); fillText(t); return c; };
const base = (c) => { pads(c, [200, 300, 200, 500]); put(c, 'minHeight', ROW_H); bind(c, { itemSpacing: S(300) }); const t = layer(c, 'Label'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Default'); };
const bar = [{ name: 'Table Selection Bar', layers: ['Checkbox', 'Label', 'End/Actions', 'End/Menu Button'] }], top = [{ name: 'Table Stacked Header', layers: ['Checkbox', 'Label', 'Sort Button'] }];
{ const { id } = await buildField({ page: 'Table', name: 'Table Selection Bar', x: 800, y: 1100, isSet: false, description: D.bar, items: bar,
  create: () => { const c = strip('Mixed', D.count), e = auto('End', 'HORIZONTAL'); c.appendChild(e); e.counterAxisAlignItems = 'CENTER'; const s = slot(c, e, 'Actions'); s.appendChild(button('Default', '公開する')); e.appendChild(dots()); return c; },
  update: (c) => { base(c); bind(layer(c, 'End'), { itemSpacing: S(200) }); bind(layer(c, 'End/Actions'), { itemSpacing: S(200) }); },
  links: [['End/Menu Button', 'Show Menu', 'visible', true], ['Label', 'Label', 'characters', D.count]] });
  slotNote(await done('bar', id, bar), { description: D.actions, preferredValues: [swap(buttons)] }); }
{ const { id } = await buildField({ page: 'Table', name: 'Table Stacked Header', x: 800, y: 1200, isSet: false, description: D.top, items: top,
  create: () => { const c = strip('Off', D.every); c.primaryAxisAlignItems = 'MAX'; const s = button('Tertiary', '更新日', true); c.appendChild(s); s.name = 'Sort Button'; s.isExposedInstance = true; return c; },
  update: base, links: [['Checkbox', 'Show Checkbox', 'visible', true], ['Sort Button', 'Show Sort', 'visible', true], ['Label', 'Label', 'characters', D.every]] });
  await done('top', id, top); }`;
const RECORD = String.raw`
const [tick, dots, badges, line] = [await checkbox(), await more(), await main('Badge', 'Badge'), await rule()];
const pairs = ['Text', 'Custom'].map((type, n) => ({ type, name: 'Type=' + type, x: G.field.pad + n * G.field.colW, y: G.field.pad, layers: ['Label', type === 'Text' ? 'Value' : 'Content'] }));
{ const { id } = await buildField({ page: 'Table', name: 'Table Field', x: 800, y: 1300, isSet: true, description: D.field, items: pairs, size: [G.field.pad * 2 + G.field.colW + G.field.w, G.field.pad * 2 + 24],
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(G.field.w, 24); c.counterAxisSizingMode = 'AUTO'; c.primaryAxisSizingMode = 'FIXED'; c.counterAxisAlignItems = i.type === 'Text' ? 'MIN' : 'CENTER';
    c.appendChild(text('Label', 'Font/Body/SM', D.name, 'Color/Text/Subtle'));
    if (i.type === 'Text') { const t = text('Value', 'Font/Body/SM', D.value, 'Color/Text/Default'); c.appendChild(t); fillText(t); t.textAlignHorizontal = 'RIGHT'; return c; }
    const s = slot(c, c, 'Content', true); s.primaryAxisAlignItems = 'MAX'; s.appendChild(props(variant(badges, 'Status=Success, Emphasis=Subtle, Size=Small').createInstance(), { Label: D.badge })); return c;
  },
  update: (c) => { bind(c, { itemSpacing: S(400), minHeight: 'Dimension/Size/600' }); for (const [n, ink] of [['Label', 'Subtle'], ['Value', 'Default']]) { const t = layer(c, n); if (t) { put(t, 'textStyleId', styles['Font/Body/SM'].id); color(t, 'fills', 'Color/Text/' + ink); } } },
  links: [['Label', 'Label', 'characters', D.name], ['Value', 'Value', 'characters', D.value]] });
  slotNote(await done('field', id, pairs), { description: D.content }); }
const field = await main('Table', 'Table Field'), items = ['False', 'True'].map((selected, n) => ({ selected, name: 'Selected=' + selected, x: G.record.pad + n * G.record.colW, y: G.record.pad, layers: ['Checkbox Area', 'Body/Head/Title', 'Body/Head/Menu Button', 'Body/Fields', 'Divider'] }));
const { id } = await buildField({ page: 'Table', name: 'Table Record', x: 800, y: 1500, isSet: true, description: D.record, items, size: [G.record.pad * 2 + G.record.colW + G.record.w, G.record.pad * 2 + G.record.h],
  create: (i) => {
    const c = wide(component('HORIZONTAL'), G.record.w); c.counterAxisAlignItems = 'MIN';
    const a = box(c, 'Checkbox Area', 20, 32); exposed(a, tick(i.selected === 'True' ? 'On' : 'Off'), 'Checkbox');
    const b = fillW(c, auto('Body', 'VERTICAL')), h = fillW(b, auto('Head', 'HORIZONTAL')); h.counterAxisAlignItems = 'CENTER';
    const t = text('Title', 'Font/Label/MD', D.text, 'Color/Text/Default'); h.appendChild(t); fillText(t); h.appendChild(dots());
    const s = column(slot(c, b, 'Fields', true));
    [['更新日', '2026/12/28'], ['閲覧数', '1,240'], ['担当', '佐藤']].forEach(([Label, Value]) => { const f = props(variant(field, 'Type=Text').createInstance(), { Label, Value }); s.appendChild(f); f.layoutSizingHorizontal = 'FILL'; });
    over(c, line('Horizontal'), 0, 0, G.record.w, 1, 'MIN'); return c;
  },
  update: (c, i) => {
    pads(c, [300, 300, 300, 500]); bind(c, { itemSpacing: S(300) }); color(c, 'fills', i.selected === 'True' ? 'Color/Background/Neutral/Subtlest' : undefined);
    bind(layer(c, 'Body'), { itemSpacing: S(100) }); bind(layer(c, 'Body/Head'), { itemSpacing: S(300), minHeight: 'Dimension/Size/800' }); pads(layer(c, 'Body/Fields'), [0, 200, 0, 0]);
    const t = layer(c, 'Body/Head/Title'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Default');
  },
  links: [['Divider', 'Show Divider', 'visible', true], ['Checkbox Area', 'Show Checkbox', 'visible', false], ['Body/Head/Menu Button', 'Show Menu', 'visible', false], ['Body/Head/Title', 'Title', 'characters', D.text]] });
slotNote(await done('record', id, items), { description: D.fields, preferredValues: [swap(field)] });`;
const EMPTY = String.raw`
const buttons = await main('Button', 'Button'), line = await rule(), items = [{ name: 'Table Empty', layers: ['Title', 'Description', 'Action', 'Divider'] }];
const { id } = await buildField({ page: 'Table', name: 'Table Empty', x: 800, y: 1800, isSet: false, description: D.empty, items,
  create: () => {
    const c = component('VERTICAL'); c.resize(G.row.w, 100); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    for (const [n, style, chars, ink] of [['Title', 'Font/Label/MD', D.none, 'Default'], ['Description', 'Font/Body/SM', D.next, 'Subtle']]) { const t = text(n, style, chars, 'Color/Text/' + ink); c.appendChild(t); fillText(t); t.textAlignHorizontal = 'CENTER'; }
    const a = auto('Action', 'HORIZONTAL'); c.appendChild(a); const b = props(variant(buttons, 'Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label: '作品を作る' }); exposed(a, b, 'Button');
    over(c, line('Horizontal'), 0, 0, G.row.w, 1, 'MIN'); return c;
  },
  update: (c) => { pads(c, [800, 500, 800, 500]); bind(c, { itemSpacing: S(100) }); pads(layer(c, 'Action'), [300, 0, 0, 0]); for (const [n, style, ink] of [['Title', 'Font/Label/MD', 'Default'], ['Description', 'Font/Body/SM', 'Subtle']]) { const t = layer(c, n); put(t, 'textStyleId', styles[style].id); color(t, 'fills', 'Color/Text/' + ink); } },
  links: [['Description', 'Show Description', 'visible', true], ['Action', 'Show Action', 'visible', true], ['Title', 'Title', 'characters', D.none], ['Description', 'Description', 'characters', D.next]] });
await done('empty', id, items);`;
const TABLE = String.raw`
const names = ['Table Row', 'Table Selection Bar', 'Table Empty', 'Table Stacked Header', 'Table Record'], parts = {}; for (const n of names) parts[n] = await main('Table', n);
const head = await main('Table', 'Table Header Cell'), cell = await main('Table', 'Table Cell'), line = await rule(), row = parts['Table Row'];
const items = ['Rows', 'Scroll'].map((layout, n) => ({ layout, name: 'Layout=' + layout, x: G.box.pad + n * G.box.colW, y: G.box.pad, layers: layout === 'Rows' ? ['Rows'] : ['Pinned', 'Divider', 'Viewport/Rows', 'Viewport/Fade/Mask', 'Viewport/Fade/Shade'] }));
const HEADS = [['Start', 'Unsorted', '作品名'], ['Start', 'Descending', '更新日'], ['End', 'Unsorted', '閲覧数']], LIST = [['夏の旅の記録', '2026/12/28', '1,240'], ['カフェのメニュー', '2026/12/24', '–'], ['展示のお知らせ', '2026/12/19', '386']];
const put3 = (s, from, to) => [null, ...LIST].forEach((x) => { // the header row, then the rows, each with the cells from–to
  const r = variant(row, x ? 'Type=Body, Selected=False' : 'Type=Header, Selected=False').createInstance(); s.appendChild(r); r.layoutSizingHorizontal = 'FILL';
  const at = () => r.findAllWithCriteria({ types: ['SLOT'] })[0]; for (const o of [...at().children]) o.remove();
  for (let n = from; n < to; n++) { const [align, sort, Label] = HEADS[n], o = x ? props(variant(cell, 'Type=' + (n ? 'Text' : 'Title') + ', Align=' + align + ', State=Default').createInstance(), { Value: x[n] }) : props(variant(head, 'Align=' + align + ', Sort=' + sort + ', State=Default').createInstance(), { Label }); at().appendChild(o); o.layoutSizingHorizontal = 'FILL'; }
});
const { id } = await buildField({ page: 'Table', name: 'Table', x: 0, y: 0, isSet: true, description: D.table, items, size: [G.box.pad * 2 + G.box.colW + G.box.narrow, G.box.pad * 2 + G.box.h],
  create: (i) => {
    if (i.layout === 'Rows') { const c = component('VERTICAL'); c.resize(G.box.w, 100); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO'; put3(column(slot(c, c, 'Rows', true)), 0, 3); return c; }
    const c = wide(component('HORIZONTAL'), G.box.narrow), p = column(slot(c, c, 'Pinned')); p.resize(160, 100); p.layoutSizingHorizontal = 'FIXED'; p.layoutSizingVertical = 'HUG'; put3(p, 0, 1);
    const l = line('Vertical'); c.appendChild(l); l.layoutSizingVertical = 'FILL';
    const w = fillW(c, auto('Viewport', 'HORIZONTAL')); w.clipsContent = true; const s = column(slot(c, w, 'Rows')); s.resize(320, 100); s.layoutSizingHorizontal = 'FIXED'; s.layoutSizingVertical = 'HUG'; put3(s, 1, 3);
    const f = figma.createFrame(); f.name = 'Fade'; f.fills = []; f.clipsContent = false; for (const n of ['Mask', 'Shade']) { const r = figma.createRectangle(); r.name = n; f.appendChild(r); r.resize(f.width, f.height); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' }; } f.children[0].isMask = true;
    over(w, f, w.width - 32, 0, 32, w.height, 'STRETCH', 'MAX'); return c;
  },
  update: (c, i) => {
    bind(c, { ...all('Dimension/Radius/600'), strokeTopWeight: W, strokeRightWeight: W, strokeBottomWeight: W, strokeLeftWeight: W }); put(c, 'cornerSmoothing', 0.6); put(c, 'clipsContent', true);
    color(c, 'fills', undefined); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    if (i.layout === 'Rows') return;
    color(layer(c, 'Viewport/Fade/Shade'), 'fills', 'Elevation/Surface/Default'); const m = layer(c, 'Viewport/Fade/Mask'); // the shape of the fade: a gradient cannot take a variable, so the colour lies under a mask
    if (m.fills[0]?.type !== 'GRADIENT_LINEAR') write(m, 'fills', () => { m.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 0, g: 0, b: 0, a: 0 } }, { position: 1, color: { r: 0, g: 0, b: 0, a: 1 } }] }]; });
  }, links: [] });
slotNote(await done('table', id, items), { description: D.rows, preferredValues: names.map((n) => swap(parts[n])) });`;
const STAGES = { head: HEAD, cell: CELL, row: ROW, bar: BAR, record: RECORD, empty: EMPTY, table: TABLE }, KINDS = { cell: CELL_KINDS, row: ROW_KINDS };
export const tableScript = (names, check) => {
  // each stage in a block of its own, so that several can run in one call (all of them are too long for one)
  const body = (names ?? '').split(',').map((name) => { if (!STAGES[name]) throw new Error('usage: <head|cell|row|bar|record|empty|table>[,…] [--check]'); return `{${STAGES[name].replace('__COLS__', () => JSON.stringify(HEAD_COLS)).replace('__KINDS__', () => JSON.stringify(KINDS[name]))}\n}`; }).join('\n');
  return `${fieldLib(check)}${RELINK_LIB}${COMMON}${body}\nreturn report();`.replace('__TEXT__', () => JSON.stringify(TABLE_TEXT)).replace('__GRID__', () => JSON.stringify(TABLE_GRID));
};
if (process.argv[1]?.endsWith('table-stage.js')) process.stdout.write(tableScript(process.argv[2]));
