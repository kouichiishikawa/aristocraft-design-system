// Prints the `use_figma` script that builds one of the Menu components on the "Menu" page.
//   node figma/menu-stage.js <item|label|divider|menu|all> [--check] → use_figma   (in that order)
// Design: docs/components/menu.md. What exists is updated in place; --check only lists the differences (lib/field.js).
//   Menu Item        — Size 3 × Type 4 × State 5 = 60. Highlighted = pointer, Focused = keyboard (the same ground plus the ring).
//   Menu Group Label — Size 3. The heading above a group of items.
//   Menu Divider     — Size 3. The Divider with the side padding of the items.
//   Menu             — Size 3. The surface with a slot of items.
import { fieldLib } from './lib/field.js';
import { MENU_GRID, ITEM_STATES, ITEM_TYPES } from './menu-grid.js';

const SPEC = {
  states: ITEM_STATES, types: ITEM_TYPES, grid: MENU_GRID,
  // default first. item = [side padding, padding above and below]; side + 4 (the menu) = the side padding of the Button of that size
  sizes: {
    Medium: { height: 'Dimension/Size/1000', icon: 'Small', iconTop: 'Dimension/Space/150', item: ['Dimension/Space/300', 'Dimension/Space/150'] },
    Small: { height: 'Dimension/Size/800', icon: 'Small', iconTop: 'Dimension/Space/150', item: ['Dimension/Space/200', 'Dimension/Space/050'] },
    Large: { height: 'Dimension/Size/1200', icon: 'Medium', iconTop: 'Dimension/Space/100', item: ['Dimension/Space/400', 'Dimension/Space/200'] },
  },
  text: {
    label: '名前を変える', detail: '一覧に出る名前', shortcut: '⌘R', group: '並べ替え',
    items: [['Default', '名前を変える'], ['Default', '複製する'], ['Default', 'アーカイブする'], null, ['Danger', '削除する']],
    menu: 'ボタンから開く、操作の一覧。開くボタンの4px下に、左端（右寄りのボタンでは右端）をそろえて置く。Sizeは開くボタンと同じにすると、項目のアイコンや文字の左端がボタンの文字とそろう。幅は一番長い項目に合わせて160から288まで。Items はスロットで、Menu Item・Menu Group Label・Menu Dividerを足したり減らしたりできる。スマホでも同じ形で、ボタンのそばに出す。実装: <Menu>',
    item: 'メニューの中の項目。Type: Default（操作かリンク）· Danger（削除など。いつも赤く、Menu Dividerで分けて最後に置く）· Check（1つだけ選ぶ組と、オン・オフの項目。Checkedで切り替え）· Submenu（横に2段目を開く。2段まで。開いている間はHighlighted）。State: Highlighted はマウスで指している項目、Focused はキーボードで動かしたときで、2pxの輪が付く。Disabled もキーボードで移れるが、押せない。アイコンは、全部の項目に付けるか、どれにも付けない。Show Shortcut はキー操作の表示だけで、キーの受け取りは使う側で作る。',
    groupLabel: '項目のまとまりの見出し。選べない。大きさは項目とそろえる。',
    divider: '項目を分ける線。削除のような操作の前や、まとまりの間に置く。大きさは項目とそろえる。',
    slot: 'Menu Item・Menu Group Label・Menu Dividerを並べる場所。複製して増やし、いらないものは消す。大きさはMenuとそろえる。',
  },
};
const COMMON = String.raw`
const SPEC = __SPEC__, T = SPEC.text, G = SPEC.grid;
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const edge = (w) => ({ strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w });
const tint = (inst, ink) => { for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };
const sizes = Object.entries(SPEC.sizes);
`;
const ITEM = String.raw`
const icon = await loadIcons(['Icon/Copy', 'Icon/Check', 'Icon/Chevron Right']);
const rows = sizes.flatMap(([size, s]) => SPEC.types.map((type) => ({ ...s, size, type })));
const END = { Default: ['Row/Shortcut Box/Shortcut'], Danger: ['Row/Shortcut Box/Shortcut'], Check: ['Row/Shortcut Box/Shortcut', 'Row/Check Slot/Check'], Submenu: ['Row/Arrow Box/Arrow'] };
const items = rows.flatMap((row, r) => SPEC.states.map((state, c) => ({
  ...row, state, x: G.item.pad + c * G.item.colW, y: G.item.pad + r * G.item.rowH,
  name: 'Size=' + row.size + ', Type=' + row.type + ', State=' + state,
  layers: ['Row/Icon Box/Icon', 'Row/Text/Label', 'Row/Text/Description', ...END[row.type]],
})));
const look = ({ state, type }) => {
  const focused = state.endsWith('Focused'), fill = focused || state === 'Highlighted' ? 'Color/Background/Neutral/Subtle/Hovered' : undefined, base = { fill, ring: focused ? 'Color/Border/Focused' : undefined };
  if (state.startsWith('Disabled')) return { ...base, ink: 'Color/Text/Disabled', sub: 'Color/Text/Disabled', icon: 'Color/Icon/Disabled', check: 'Color/Icon/Disabled' };
  const red = fill ? 'Color/Text/Status/Error/Bold' : 'Color/Text/Status/Error';
  return { ...base, ink: type === 'Danger' ? red : 'Color/Text/Default', sub: 'Color/Text/Subtle', icon: type === 'Danger' ? red : 'Color/Icon/Subtle', check: 'Color/Text/Selected' };
};
out.item = await buildField({
  page: 'Menu', name: 'Menu Item', x: 0, y: 800, isSet: true, description: T.item, items, size: [G.item.pad * 2 + SPEC.states.length * G.item.colW, G.item.pad * 2 + rows.length * G.item.rowH],
  create: (i) => {
    const L = look(i), c = component('HORIZONTAL'); c.counterAxisAlignItems = 'CENTER'; // short rows are centred in the minimum height …
    const r = auto('Row', 'HORIZONTAL'); c.appendChild(r); r.layoutSizingHorizontal = 'FILL'; r.counterAxisAlignItems = 'MIN'; // … and the marks stay on the first line
    const b = auto('Icon Box', 'HORIZONTAL'); r.appendChild(b); exposed(b, icon(i.icon, 'Icon/Copy', 'Icon', L.icon), 'Icon');
    const t = auto('Text', 'VERTICAL'); r.appendChild(t); t.layoutSizingHorizontal = 'FILL';
    const l = text('Label', 'Font/Body/MD', T.label, L.ink); t.appendChild(l); fillText(l);
    const d = text('Description', 'Font/Body/SM', T.detail, L.sub); t.appendChild(d); fillText(d);
    if (i.type === 'Submenu') { const a = auto('Arrow Box', 'HORIZONTAL'); r.appendChild(a); a.appendChild(icon('Small', 'Icon/Chevron Right', 'Arrow', L.icon)); return c; }
    const s = auto('Shortcut Box', 'HORIZONTAL'); r.appendChild(s); s.appendChild(text('Shortcut', 'Font/Body/SM', T.shortcut, L.sub));
    if (i.type === 'Check') { // the slot stays when the item is off, so the width of the text does not depend on it
      const k = auto('Check Slot', 'HORIZONTAL'); r.appendChild(k); k.layoutSizingHorizontal = 'FIXED'; k.layoutSizingVertical = 'FIXED'; k.counterAxisAlignItems = 'CENTER';
      k.appendChild(icon('Small', 'Icon/Check', 'Check', L.check));
    }
    return c;
  },
  update: (c, i) => {
    const L = look(i), [x, y] = i.item;
    bind(c, { width: 'Dimension/Size/6000', minHeight: i.height, ...all('Dimension/Radius/300') }); padAll(c, x, y); put(c, 'cornerSmoothing', 0.6);
    color(c, 'fills', L.fill); color(c, 'strokes', L.ring); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); if (L.ring) bind(c, edge('Border/Width/Focused'));
    bind(layer(c, 'Row'), { itemSpacing: 'Dimension/Space/200' });
    bind(layer(c, 'Row/Icon Box'), { paddingTop: i.iconTop }); tint(layer(c, 'Row/Icon Box/Icon'), L.icon);
    const texts = [['Row/Text/Label', 'Font/Body/MD', L.ink], ['Row/Text/Description', 'Font/Body/SM', L.sub]];
    if (i.type === 'Submenu') { bind(layer(c, 'Row/Arrow Box'), { paddingTop: 'Dimension/Space/150' }); tint(layer(c, 'Row/Arrow Box/Arrow'), L.icon); }
    else { bind(layer(c, 'Row/Shortcut Box'), { paddingTop: 'Dimension/Space/050' }); texts.push(['Row/Shortcut Box/Shortcut', 'Font/Body/SM', L.sub]); }
    if (i.type === 'Check') { const k = layer(c, 'Row/Check Slot'); bind(k, { paddingTop: 'Dimension/Space/100', width: 'Dimension/Size/400', height: 'Dimension/Size/600' }); tint(layer(k, 'Check'), L.check); }
    for (const [path, style, ink] of texts) { const t = layer(c, path); put(t, 'textStyleId', styles[style].id); color(t, 'fills', ink); }
  },
  links: [['Row/Icon Box', 'Show Icon', 'visible', false], ['Row/Text/Description', 'Show Description', 'visible', false], ['Row/Shortcut Box', 'Show Shortcut', 'visible', false], ['Row/Check Slot/Check', 'Checked', 'visible', true],
    ['Row/Text/Label', 'Label', 'characters', T.label], ['Row/Text/Description', 'Description', 'characters', T.detail], ['Row/Shortcut Box/Shortcut', 'Shortcut', 'characters', T.shortcut]],
});`;
const LABEL = String.raw`
const items = sizes.map(([size, s], c) => ({ ...s, size, name: 'Size=' + size, x: c * G.item.colW, y: 0, layers: ['Label'] }));
out.label = await buildField({
  page: 'Menu', name: 'Menu Group Label', x: 0, y: 600, isSet: true, description: T.groupLabel, items, size: [3 * G.item.colW - 24, 32],
  create: () => { const c = component('HORIZONTAL'), t = text('Label', 'Font/Label/MD', T.group, 'Color/Text/Subtle'); c.appendChild(t); fillText(t); return c; },
  update: (c, i) => {
    bind(c, { width: 'Dimension/Size/6000', paddingLeft: i.item[0], paddingRight: i.item[0], paddingTop: 'Dimension/Space/200', paddingBottom: 'Dimension/Space/100' });
    const t = layer(c, 'Label'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Subtle');
  },
  links: [['Label', 'Label', 'characters', T.group]],
});`;
const DIVIDER = String.raw`
const line = await main('Divider', 'Divider');
const items = sizes.map(([size, s], c) => ({ ...s, size, name: 'Size=' + size, x: c * G.item.colW, y: 0, layers: ['Line'] }));
out.divider = await buildField({
  page: 'Menu', name: 'Menu Divider', x: 0, y: 700, isSet: true, description: T.divider, items, size: [3 * G.item.colW - 24, 9],
  create: () => { const c = component('HORIZONTAL'), n = variant(line, 'Orientation=Horizontal').createInstance(); n.name = 'Line'; c.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return c; },
  update: (c, i) => { bind(c, { width: 'Dimension/Size/6000' }); padAll(c, i.item[0], 'Dimension/Space/100'); },
  links: [],
});`;
const MENU = String.raw`
const [item, label, line] = [await main('Menu', 'Menu Item'), await main('Menu', 'Menu Group Label'), await main('Menu', 'Menu Divider')];
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Floating');
const items = sizes.map(([size, s], c) => ({ ...s, size, name: 'Size=' + size, x: G.menu.pad + c * G.menu.colW, y: G.menu.pad, layers: ['Items'] }));
out.menu = await buildField({
  page: 'Menu', name: 'Menu', x: 0, y: 0, isSet: true, description: T.menu, items, size: [G.menu.pad * 2 + 3 * G.menu.colW, G.menu.pad * 2 + G.menu.rowH],
  create: (i) => {
    const c = component('VERTICAL'); c.clipsContent = true;
    const s = slot(c, c, 'Items', true); s.layoutMode = 'VERTICAL'; s.counterAxisAlignItems = 'MIN';
    for (const x of T.items) { const o = x ? props(variant(item, 'Size=' + i.size + ', Type=' + x[0] + ', State=Default').createInstance(), { Label: x[1] }) : variant(line, 'Size=' + i.size).createInstance(); s.appendChild(o); o.layoutSizingHorizontal = 'FILL'; }
    return c;
  },
  update: (c) => {
    bind(c, { width: 'Dimension/Size/6000', minWidth: 'Dimension/Space/4000', ...all('Dimension/Radius/400'), ...edge('Border/Width/Default') }); padAll(c, 'Dimension/Space/100', 'Dimension/Space/100'); put(c, 'maxWidth', 288); put(c, 'cornerSmoothing', 0.6); put(c, 'clipsContent', true);
    color(c, 'fills', 'Elevation/Surface/Overlay'); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    if (c.effectStyleId !== shadow.id) write(c, 'effect', () => { c.effectStyleId = shadow.id; });
    const s = layer(c, 'Items'); put(s, 'layoutSizingHorizontal', 'FILL'); put(s, 'layoutSizingVertical', 'HUG'); // turning a slot vertical fixes its height
  },
  links: [], slot: { description: T.slot, preferredValues: [item, label, line].map((n) => ({ type: 'COMPONENT_SET', key: n.key })) },
});`;
const STAGES = { item: ITEM, label: LABEL, divider: DIVIDER, menu: MENU }, name = process.argv[2];
// each stage in a block of its own, so that `all` can run the four in one call
const stage = (name === 'all' ? Object.values(STAGES) : [STAGES[name]]).map((s) => { if (!s) throw new Error('usage: <all|item|label|divider|menu> [--check]'); return `{${s}\n}`; }).join('\n');
process.stdout.write(`${fieldLib()}${COMMON}${stage}\nreturn report();`.replace('__SPEC__', () => JSON.stringify(SPEC)));
