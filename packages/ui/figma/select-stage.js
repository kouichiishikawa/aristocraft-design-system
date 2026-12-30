// Prints the `use_figma` script that builds one of the Select components on the "Select" page.
//   node figma/select-stage.js <item|label|popup|select> [--check] → use_figma   (in that order, after field-parts-stage.js and checkbox-stage.js)
// Design: docs/components/select.md. What exists is updated in place; --check only lists the differences (lib/field.js).
//   Select Item        — Size 3 × Multiple 2 × Selected 2 × State 4 = 48
//   Select Group Label — Size 3. The heading above a group of items.
//   Select Popup       — a slot of items. Grows up to 240, then the rest is cut (it scrolls in code).
//   Select             — Size 3 × Shape 2 × Filled 2 × State 7 = 84. Colours of the box: lib/field.js FIELD_LOOK (Open = Focused).
import { fieldLib } from './lib/field.js';
import { SELECT_GRID, SELECT_STATES, ITEM_STATES } from './select-grid.js';

const FULL = 'Dimension/Radius/Full';
const SPEC = {
  states: SELECT_STATES, itemStates: ITEM_STATES, grid: SELECT_GRID,
  // default first: Figma takes the top-left variant as the default. icon = the icon of an option, shapes = [side padding, radius]
  // item = [side padding, padding above and below]; side + 4 (popup) = the side padding of the Rounded field, so the texts line up
  sizes: {
    Medium: { height: 'Dimension/Size/1000', control: 'Medium', controlTop: 'Dimension/Space/100', icon: 'Small', iconTop: 'Dimension/Space/150', item: ['Dimension/Space/200', 'Dimension/Space/150'], shapes: { Rounded: ['Dimension/Space/300', 'Dimension/Radius/300'], Pill: ['Dimension/Space/400', FULL] } },
    Small: { height: 'Dimension/Size/800', control: 'Small', controlTop: 'Dimension/Space/150', icon: 'Small', iconTop: 'Dimension/Space/150', item: ['Dimension/Space/200', 'Dimension/Space/050'], shapes: { Rounded: ['Dimension/Space/300', 'Dimension/Radius/200'], Pill: ['Dimension/Space/400', FULL] } },
    Large: { height: 'Dimension/Size/1200', control: 'Medium', controlTop: 'Dimension/Space/100', icon: 'Medium', iconTop: 'Dimension/Space/100', item: ['Dimension/Space/300', 'Dimension/Space/200'], shapes: { Rounded: ['Dimension/Space/400', 'Dimension/Radius/300'], Pill: ['Dimension/Space/500', FULL] } },
  },
  text: {
    placeholder: '選んでください', value: 'デザインシステム', error: 'ご相談の種類を選んでください。', option: 'デザインシステム', detail: '設計から実装まで', group: 'お仕事',
    options: ['Webサイトの制作', 'デザインシステム', '音楽の制作', 'そのほか'],
    select: '選択肢の一覧から選ぶ欄。1つだけ選ぶ形と、いくつも選べる形がある。Size Small 32 · Medium 40 · Large 48。Shape は Rounded（既定。フォーム）と Pill（並べ替えのように単独で置く欄）。枠・エラー・必須・説明はText Fieldと同じ。Openは一覧が開いている間で、枠はFocusedと同じ2px。下にSelect Popupを4空けて、同じ幅で置く。いくつも選べる形では、選んだ名前を「、」でつなぎ、入りきらない分は「…」になる。Show Icon は、1つだけ選ぶ形でアイコンのある項目を選んだとき。実装: <Select label options multiple size shape placeholder description error required disabled readOnly>',
    item: '一覧の中の項目。Multiple=False は1つだけ選ぶ形で、選んだ項目は右に青いチェックが付く。文字と地の色は変えない。Multiple=True はいくつも選べる形で、左にCheckbox Controlの四角。Highlightedは、マウスで今指している項目。Focusedは、キーボードで動かしたときの今の項目で、同じ地に2pxの輪が付く。大きさは欄とそろえる。Show Icon と Show Description は使いたいときだけ。長い名前は折り返す。',
    label: '項目を分ける見出し。選べない。大きさは項目とそろえる。項目が7つを超えるころから使う。',
    popup: '開いた一覧。欄の下に4空けて、同じ幅で置く。Items はスロットで、Select ItemとSelect Group Labelを足したり減らしたりできる。高さは240まで。超えた分は切れて、実装では中で動く。続きがあるときは Show Scroll Down（下）と Show Scroll Up（上）で矢印を出す。',
    slot: 'Select ItemとSelect Group Labelを並べる場所。複製して増やし、いらないものは消す。大きさは欄とそろえる。',
  },
};
const COMMON = String.raw`
const SPEC = __SPEC__, T = SPEC.text, G = SPEC.grid;
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const tint = (inst, ink) => { for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };
`;
const ITEM = String.raw`
const icon = await loadIcons(['Icon/Layers', 'Icon/Check']), control = await main('Checkbox', 'Checkbox Control');
const rows = Object.entries(SPEC.sizes).flatMap(([size, s]) => [false, true].flatMap((multiple) => [false, true].map((selected) => ({ ...s, size, multiple, selected }))));
const cap = (b) => (b ? 'True' : 'False');
const items = rows.flatMap((row, r) => SPEC.itemStates.map((state, c) => ({
  ...row, state, x: G.item.pad + c * G.item.colW, y: G.item.pad + r * G.item.rowH,
  name: 'Size=' + row.size + ', Multiple=' + cap(row.multiple) + ', Selected=' + cap(row.selected) + ', State=' + state,
  layers: [...(row.multiple ? ['Row/Control Box/Control'] : ['Row/Check Slot', ...(row.selected ? ['Row/Check Slot/Check'] : [])]), 'Row/Icon Box/Icon', 'Row/Text/Label', 'Row/Text/Description'],
})));
const look = ({ state }) => { // the ground only says which item is highlighted; the choice is the blue check, or the box
  if (state === 'Disabled') return { ink: 'Color/Text/Disabled', sub: 'Color/Text/Disabled', icon: 'Color/Icon/Disabled', check: 'Color/Icon/Disabled', box: 'Disabled' };
  const ring = state === 'Focused', on = ring || state === 'Highlighted'; // the keyboard adds a ring to the ground
  return { fill: on ? 'Color/Background/Neutral/Subtle/Hovered' : undefined, line: ring ? 'Color/Border/Focused' : undefined, ink: 'Color/Text/Default', sub: 'Color/Text/Subtle', icon: 'Color/Icon/Subtle', check: 'Color/Text/Selected', box: on ? 'Hovered' : 'Default' };
};
const itemSpec = {
  page: 'Select', name: 'Select Item', x: 0, y: 2400, isSet: true, description: T.item, items, size: [G.item.pad * 2 + SPEC.itemStates.length * G.item.colW, G.item.pad * 2 + rows.length * G.item.rowH],
  create: (i) => {
    const L = look(i), c = component('HORIZONTAL'); c.counterAxisAlignItems = 'CENTER'; // short rows are centred in the minimum height …
    const r = auto('Row', 'HORIZONTAL'); c.appendChild(r); r.layoutSizingHorizontal = 'FILL'; r.counterAxisAlignItems = 'MIN'; // … and the marks stay on the first line
    if (i.multiple) { const b = auto('Control Box', 'HORIZONTAL'); r.appendChild(b); const n = variant(control, 'Size=' + i.control + ', Checked=' + (i.selected ? 'On' : 'Off') + ', State=' + L.box).createInstance(); n.name = 'Control'; b.appendChild(n); }
    const b = auto('Icon Box', 'HORIZONTAL'); r.appendChild(b); exposed(b, icon(i.icon, 'Icon/Layers', 'Icon', L.icon), 'Icon');
    const t = auto('Text', 'VERTICAL'); r.appendChild(t); t.layoutSizingHorizontal = 'FILL';
    const l = text('Label', 'Font/Body/MD', T.option, L.ink); t.appendChild(l); fillText(l);
    const d = text('Description', 'Font/Body/SM', T.detail, L.sub); t.appendChild(d); fillText(d);
    if (!i.multiple) { // always there, so the width of the text does not depend on the choice
      const k = auto('Check Slot', 'HORIZONTAL'); r.appendChild(k); k.layoutSizingHorizontal = 'FIXED'; k.layoutSizingVertical = 'FIXED'; k.counterAxisAlignItems = 'CENTER'; // an empty frame that hugs keeps a height of 100
      if (i.selected) k.appendChild(icon('Small', 'Icon/Check', 'Check', L.check));
    }
    return c;
  },
  update: (c, i) => {
    const L = look(i), [x, y] = i.item;
    bind(c, { width: 'Dimension/Size/6000', minHeight: i.height, ...all('Dimension/Radius/300') }); padAll(c, x, y); put(c, 'cornerSmoothing', 0.6); color(c, 'fills', L.fill); color(c, 'strokes', L.line);
    if (L.line) { const w = 'Border/Width/Focused'; put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); bind(c, { strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w }); }
    bind(layer(c, 'Row'), { itemSpacing: 'Dimension/Space/200' });
    if (i.multiple) { bind(layer(c, 'Row/Control Box'), { paddingTop: i.controlTop }); props(layer(c, 'Row/Control Box/Control'), { Size: i.control }); }
    else { const k = layer(c, 'Row/Check Slot'); bind(k, { paddingTop: 'Dimension/Space/100', width: 'Dimension/Size/400', height: 'Dimension/Size/600' }); if (i.selected) tint(layer(k, 'Check'), L.check); }
    bind(layer(c, 'Row/Icon Box'), { paddingTop: i.iconTop }); tint(layer(c, 'Row/Icon Box/Icon'), L.icon);
    for (const [n, style, ink] of [['Label', 'Font/Body/MD', L.ink], ['Description', 'Font/Body/SM', L.sub]]) { const t = layer(c, 'Row/Text/' + n); put(t, 'textStyleId', styles[style].id); color(t, 'fills', ink); }
  },
  links: [['Row/Icon Box', 'Show Icon', 'visible', false], ['Row/Text/Description', 'Show Description', 'visible', false], ['Row/Text/Label', 'Label', 'characters', T.option], ['Row/Text/Description', 'Description', 'characters', T.detail]],
};
// A set made before Focused was added gets that column. It has no slot, so the API can add it. Only when nothing else is missing.
const set = await findLabelSet({ name: itemSpec.name, variant: true });
if (set && !CHECK) {
  const pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), names = new Set(set.children.map((c) => pairs(c.name))), missing = items.filter((i) => !names.has(pairs(i.name)));
  if (missing.length && missing.every((i) => i.state === 'Focused')) {
    let page = set; while (page.type !== 'PAGE') page = page.parent;
    await figma.setCurrentPageAsync(page);
    for (const i of missing) { const c = itemSpec.create(i); c.name = i.name; set.appendChild(c); }
    out.added = missing.length;
  }
}
out.item = await buildField(itemSpec);`;
const LABEL = String.raw`
const items = Object.entries(SPEC.sizes).map(([size, s], c) => ({ ...s, size, name: 'Size=' + size, x: c * G.item.colW, y: 0, layers: ['Label'] }));
out.label = await buildField({
  page: 'Select', name: 'Select Group Label', x: 1000, y: 2400, isSet: true, description: T.label, items, size: [3 * G.item.colW - 24, 32],
  create: () => { const c = component('HORIZONTAL'), t = text('Label', 'Font/Label/MD', T.group, 'Color/Text/Subtle'); c.appendChild(t); fillText(t); return c; },
  update: (c, i) => {
    bind(c, { width: 'Dimension/Size/6000', paddingLeft: i.item[0], paddingRight: i.item[0], paddingTop: 'Dimension/Space/200', paddingBottom: 'Dimension/Space/100' });
    const t = layer(c, 'Label'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Subtle');
  },
  links: [['Label', 'Label', 'characters', T.group]],
});`;
const POPUP = String.raw`
const icon = await loadIcons(['Icon/Chevron Down', 'Icon/Chevron Up']), item = await main('Select', 'Select Item'), label = await main('Select', 'Select Group Label');
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Floating');
out.popup = await buildField({
  page: 'Select', name: 'Select Popup', x: 1000, y: 2600, isSet: false, description: T.popup, items: [{ name: 'Select Popup', layers: ['Items', 'Scroll Up', 'Scroll Down'] }],
  create: () => {
    const c = component('VERTICAL'); c.clipsContent = true;
    const s = slot(c, c, 'Items', true); s.layoutMode = 'VERTICAL';
    T.options.forEach((name, k) => { const o = props(variant(item, 'Size=Medium, Multiple=False, Selected=' + (k === 1 ? 'True' : 'False') + ', State=Default').createInstance(), { Label: name }); s.appendChild(o); o.layoutSizingHorizontal = 'FILL'; });
    for (const [name, glyph] of [['Scroll Up', 'Icon/Chevron Up'], ['Scroll Down', 'Icon/Chevron Down']]) { // over the items, inside the 1px border
      const a = auto(name, 'HORIZONTAL'); c.appendChild(a); a.layoutPositioning = 'ABSOLUTE'; a.primaryAxisSizingMode = 'FIXED'; a.counterAxisSizingMode = 'FIXED'; a.primaryAxisAlignItems = 'CENTER'; a.counterAxisAlignItems = 'CENTER';
      a.resize(c.width - 2, 32); a.appendChild(icon('Small', glyph, 'Chevron', 'Color/Icon/Subtle'));
      const up = name === 'Scroll Up'; a.x = 1; a.y = up ? 1 : c.height - 33; a.constraints = { horizontal: 'STRETCH', vertical: up ? 'MIN' : 'MAX' };
    }
    return c;
  },
  update: (c) => {
    const w = 'Border/Width/Default';
    bind(c, { width: 'Dimension/Size/6000', maxHeight: 'Dimension/Size/6000', ...all('Dimension/Radius/400') }); padAll(c, 'Dimension/Space/100', 'Dimension/Space/100'); put(c, 'cornerSmoothing', 0.6); put(c, 'clipsContent', true);
    color(c, 'fills', 'Elevation/Surface/Overlay'); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); bind(c, { strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w });
    if (c.effectStyleId !== shadow.id) write(c, 'effect', () => { c.effectStyleId = shadow.id; });
    const s = layer(c, 'Items'); put(s, 'layoutSizingHorizontal', 'FILL'); put(s, 'layoutSizingVertical', 'HUG'); // turning a slot vertical fixes its height
    for (const [name, a, b] of [['Scroll Up', 'topLeftRadius', 'topRightRadius'], ['Scroll Down', 'bottomLeftRadius', 'bottomRightRadius']]) { const n = layer(c, name); bind(n, { height: 'Dimension/Size/800', [a]: 'Dimension/Radius/400', [b]: 'Dimension/Radius/400' }); color(n, 'fills', 'Elevation/Surface/Overlay'); tint(layer(n, 'Chevron'), 'Color/Icon/Subtle'); }
  },
  links: [['Scroll Up', 'Show Scroll Up', 'visible', false], ['Scroll Down', 'Show Scroll Down', 'visible', false]],
  slot: { description: T.slot, preferredValues: [item, label].map((n) => ({ type: 'COMPONENT_SET', key: n.key })) },
});`;
const SELECT = String.raw`
const icon = await loadIcons(['Icon/Layers', 'Icon/Chevron Down', 'Icon/Chevron Up']), label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text');
const rows = Object.entries(SPEC.sizes).flatMap(([size, s]) => Object.entries(s.shapes).flatMap(([shape, [pad, radius]]) => [false, true].map((filled) => ({ ...s, size, shape, pad, radius, filled }))));
const items = rows.flatMap((row, r) => SPEC.states.map((state, c) => ({
  ...row, state, x: G.select.pad + c * G.select.colW, y: G.select.pad + r * G.select.rowH, value: row.filled ? 'Value' : 'Placeholder',
  name: 'Size=' + row.size + ', Shape=' + row.shape + ', Filled=' + (row.filled ? 'True' : 'False') + ', State=' + state,
  layers: ['Field Label', ...(row.filled ? ['Field/Icon'] : []), 'Field/' + (row.filled ? 'Value' : 'Placeholder'), 'Field/Chevron Slot', ...(state === 'Read Only' ? [] : ['Field/Chevron Slot/Chevron']), 'Support Text'],
})));
const ink = (i) => (i.state === 'Disabled' ? 'Color/Icon/Disabled' : 'Color/Icon/Subtle');
out.select = await buildField({
  page: 'Select', name: 'Select', x: 0, y: 0, isSet: true, description: T.select, items, size: [G.select.pad * 2 + SPEC.states.length * G.select.colW, G.select.pad * 2 + rows.length * G.select.rowH],
  create: (i) => {
    const c = component('VERTICAL'); exposed(c, label.createInstance(), 'Field Label');
    const f = auto('Field', 'HORIZONTAL'); c.appendChild(f); f.counterAxisAlignItems = 'CENTER'; f.layoutSizingHorizontal = 'FILL'; f.layoutSizingVertical = 'FIXED';
    if (i.filled) exposed(f, icon(i.icon, 'Icon/Layers', 'Icon', ink(i)), 'Icon');
    const t = text(i.value, 'Font/Body/MD', i.filled ? T.value : T.placeholder, valueColor(i.state, i.filled)); f.appendChild(t); fillText(t); t.textTruncation = 'ENDING'; t.maxLines = 1;
    const k = auto('Chevron Slot', 'HORIZONTAL'); f.appendChild(k); k.layoutSizingHorizontal = 'FIXED'; k.counterAxisSizingMode = 'FIXED'; // empty when read only: it does not open
    if (i.state !== 'Read Only') k.appendChild(icon('Small', i.state === 'Open' ? 'Icon/Chevron Up' : 'Icon/Chevron Down', 'Chevron', ink(i)));
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150', width: 'Dimension/Size/6000' });
    const f = layer(c, 'Field'); bind(f, { itemSpacing: 'Dimension/Space/200', height: i.height, paddingLeft: i.pad, paddingRight: i.pad }); dress(f, i.state === 'Open' ? 'Focused' : i.state, i.radius, i.shape === 'Pill');
    const k = layer(f, 'Chevron Slot'); bind(k, { width: 'Dimension/Size/400', height: 'Dimension/Size/400' }); if (i.state !== 'Read Only') tint(layer(k, 'Chevron'), ink(i));
    if (i.filled) tint(layer(f, 'Icon'), ink(i));
    const t = layer(f, i.value); put(t, 'textStyleId', styles['Font/Body/MD'].id); color(t, 'fills', valueColor(i.state, i.filled));
    props(layer(c, 'Field Label'), { Label: 'ご相談の種類' });
    props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? T.error : '内容に近いものを選んでください。' });
  },
  links: [['Field Label', 'Show Label', 'visible', true], ['Field/Icon', 'Show Icon', 'visible', false], ['Support Text', 'Show Support Text', 'visible', true], ['Field/Placeholder', 'Placeholder', 'characters', T.placeholder], ['Field/Value', 'Value', 'characters', T.value]],
});`;
const STAGES = { item: ITEM, label: LABEL, popup: POPUP, select: SELECT }, name = process.argv[2];
// each stage in a block of its own, so that `all` can run the four in one call
const stage = (name === 'all' ? Object.values(STAGES) : [STAGES[name]]).map((s) => { if (!s) throw new Error('usage: <all|item|label|popup|select> [--check]'); return `{${s}\n}`; }).join('\n');
process.stdout.write(`${fieldLib()}${COMMON}${stage}\nreturn report();`.replace('__SPEC__', () => JSON.stringify(SPEC)));
