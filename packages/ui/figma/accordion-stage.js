// Prints the `use_figma` script that builds or updates the components of the "Accordion" page.
//   node figma/accordion-stage.js <item|accordion|all> [--check] → use_figma   (in that order; icons-stage.js, focus-ring-stage.js and divider-stage.js first)
// Design: docs/components/accordion.md. What exists is updated in place; --check only lists the differences (lib/field.js).
//   Accordion Item — Open 2 × State 5 = 10. The header row and, when open, a slot for the content.
//     Divider                 the line above the item, off for the first one. It lies on the row, so the row stays 56 high
//     Header > Icon Area, Text (Title, Description), Value, Chevron Area > Chevron
//                             everything lines up with the first line (24). The 32px face of the chevron overflows its area by 6,
//                             so the glyph itself ends at the side padding
//     Panel > Content         as wide as the text above it: the right padding leaves the chevron free
//   Accordion      — one component: the box of the outlined Card with a slot of items.
import { fieldLib } from './lib/field.js';
import { ACCORDION_GRID, ITEM_STATES } from './accordion-grid.js';

const TEXTS = { Title: '題名', Description: '説明の2行目', Value: 'オン' };
const DESCRIPTION = {
  item: 'Accordionの中の1項目。見出しの行の全体を押すと開け閉めする。Open: 中身（Content）はスロットなので、文のほか入力欄やボタンも入れられる。State: Hoveredで矢印に薄い灰色の地、Focusedで行の内側に2pxの輪。Disabledもキーボードで移れるが、押せない。Show Icon・Show Description・Show Valueで、左のアイコン・2行目・右側の短い文字を出す。アイコンは全部の項目に付けるか、どれにも付けない。長い題名は折り返し、省略しない。右側の文字は、題名と半分ずつの幅まで。長いときはValueをFillにすると折り返す。先頭の項目だけShow Dividerを消す。見出しにボタンとリンクは入れない。',
  box: '見出しを押すと、下の中身が開いたり閉じたりする一覧。よくある質問や、いつもは見なくてよい詳しい設定に使う。全員が読む内容、エラー、大事な操作は隠さない。見る場所を切り替えるだけならTabsを使う。Itemsはスロットで、Accordion Itemを複製して増やす。1つだけでもよい。いくつでも同時に開ける。Cardの中には置かない（箱の中に箱が入る）。実装: <Accordion items multiple defaultValue headingLevel>',
  slot: 'Accordion Itemを並べる場所。複製して増やし、いらないものは消す。先頭の項目だけShow Dividerを消す。',
  content: '中身。文のほか、入力欄やボタンなど何でも入れられる。',
};
const COMMON = String.raw`
const TEXTS = __TEXTS__, D = __DESCRIPTION__, G = __GRID__, ITEM_STATES = __STATES__, S = (n) => 'Dimension/Space/' + n;
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const fillW = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const over = (parent, n, x, y, w, h, vertical) => { parent.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.resize(w, h); n.x = x; n.y = y; n.constraints = { horizontal: 'STRETCH', vertical }; return n; };
const slotNote = (owner, name, note) => { for (const [k, d] of Object.entries(owner.componentPropertyDefinitions)) if (d.type === 'SLOT') { const ids = (l) => (l ?? []).map((x) => x.key).join(); if (d.description !== note.description || (note.preferredValues && ids(d.preferredValues) !== ids(note.preferredValues))) write(owner, 'slot ' + name, () => owner.editComponentProperty(k, note)); } };
`;
const ITEM = String.raw`
const icon = await loadIcons(['Icon/Info', 'Icon/Chevron Down', 'Icon/Chevron Up']), line = await main('Divider', 'Divider'), ring = await main('Focus Ring', 'Focus Ring');
const items = ['False', 'True'].flatMap((open, r) => ITEM_STATES.map((state, c) => ({
  open: open === 'True', state, x: G.item.pad + c * G.item.colW, y: G.item.pad + r * G.item.rowH, name: 'Open=' + open + ', State=' + state,
  layers: ['Divider', 'Header/Icon Area/Icon', 'Header/Text/Title', 'Header/Text/Description', 'Header/Value', 'Header/Chevron Area/Chevron/Icon', ...(open === 'True' ? ['Panel/Content'] : []), ...(state === 'Focused' ? ['Header/Focus Ring'] : [])],
})));
const look = ({ state }) => (state === 'Disabled' ? { ink: 'Color/Text/Disabled', sub: 'Color/Text/Disabled', icon: 'Color/Icon/Disabled', mark: 'Color/Icon/Disabled' }
  : { ink: 'Color/Text/Default', sub: 'Color/Text/Subtle', icon: 'Color/Icon/Subtle', mark: 'Color/Icon/Default', face: { Hovered: 'Color/Background/Neutral/Subtle/Hovered', Pressed: 'Color/Background/Neutral/Subtle/Pressed' }[state] });
const LINKED = [['Title', 'Header/Text/Title', 'Font/Label/LG', 'ink'], ['Description', 'Header/Text/Description', 'Font/Body/SM', 'sub'], ['Value', 'Header/Value', 'Font/Body/SM', 'sub']];
const tint = (inst, ink) => { for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };
await figma.loadFontAsync(styles['Font/Label/LG'].fontName);
const create = (i) => {
  const L = look(i), w = G.item.w, c = component('VERTICAL'); c.resize(w, 56); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO';
  const h = fillW(c, auto('Header', 'HORIZONTAL')); h.counterAxisAlignItems = 'MIN';
  const a = auto('Icon Area', 'HORIZONTAL'); h.appendChild(a); exposed(a, icon('Medium', 'Icon/Info', 'Icon', L.icon), 'Icon');
  const t = fillW(h, auto('Text', 'VERTICAL'));
  for (const [name, , style, ink] of LINKED.slice(0, 2)) { const n = text(name, style, TEXTS[name], L[ink]); t.appendChild(n); fillText(n); }
  const value = text('Value', 'Font/Body/SM', TEXTS.Value, L.sub); h.appendChild(value); value.textAlignHorizontal = 'RIGHT'; // no maxWidth: an instance cannot change it, and the right one depends on the width
  const m = auto('Chevron Area', 'HORIZONTAL'); h.appendChild(m); m.resize(20, 24); m.primaryAxisSizingMode = 'FIXED'; m.counterAxisSizingMode = 'FIXED'; m.primaryAxisAlignItems = 'CENTER'; m.counterAxisAlignItems = 'CENTER';
  const f = auto('Chevron', 'HORIZONTAL'); m.appendChild(f); f.resize(32, 32); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.primaryAxisAlignItems = 'CENTER'; f.counterAxisAlignItems = 'CENTER';
  f.appendChild(icon('Medium', i.open ? 'Icon/Chevron Up' : 'Icon/Chevron Down', 'Icon', L.mark));
  if (i.open) {
    const p = fillW(c, auto('Panel', 'VERTICAL')), s = slot(c, p, 'Content', true); s.layoutMode = 'VERTICAL'; s.counterAxisAlignItems = 'MIN'; s.layoutSizingHorizontal = 'FILL'; s.layoutSizingVertical = 'HUG';
    const body = text('Body', 'Font/Body/MD', '中身を書きます。文のほか、入力欄やボタンも入れられます。', 'Color/Text/Subtle'); s.appendChild(body); fillText(body);
  }
  over(c, Object.assign(variant(line, 'Orientation=Horizontal').createInstance(), { name: 'Divider' }), 20, 0, w - 40, 1, 'MIN');
  if (i.state === 'Focused') over(h, Object.assign(ring.createInstance(), { name: 'Focus Ring' }), 6, 6, w - 12, h.height - 12, 'STRETCH');
  return c;
};
// Figma bug (see lib/label-set.js): a write on one linked text is copied to all of them, and Disabled has its own colour. So when a text needs a
// write, its property is deleted, the texts are written, and buildField links them to a new one. Deleting drops the texts that the instances set:
// they are read here and put back at the end. As in banner-stage.js.
const set = await findLabelSet({ name: 'Accordion Item', variant: true }), pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), saved = [];
const keys = Object.fromEntries(LINKED.map(([name]) => [name, set && key(set.componentPropertyDefinitions, name)]));
const inked = (t, name) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v(name).id;
const wrong = ([name, path, style, ink]) => items.some((i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), t = c && layer(c, path); return t && (t.textStyleId !== styles[style].id || !inked(t, look(i)[ink]) || t.componentPropertyReferences?.characters !== keys[name]); });
let relink = set ? LINKED.filter((l) => keys[l[0]] && wrong(l)) : []; const relinked = relink;
const linked = (c, k) => c.findOne((n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === k), before = relink.flatMap(([name]) => set.children.map((c) => [c, linked(c, keys[name]), name]).filter((x) => x[1]));
for (const [name] of relink) {
  const old = set.componentPropertyDefinitions[keys[name]].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[keys[name]]?.value; if (x !== undefined) saved.push({ inst, name, value: x === old ? TEXTS[name] : x }); }
}
saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
const update = (c, i) => {
  for (const [name] of relink) write(set, name + ' is linked again', () => set.deleteComponentProperty(keys[name])); // here, because buildField has checked everything by now
  relink = [];
  const L = look(i), h = layer(c, 'Header'), f = layer(h, 'Chevron Area/Chevron');
  padAll(h, S(500), S(400)); bind(h, { itemSpacing: S(300) });
  bind(layer(h, 'Icon Area'), { paddingTop: S('050') }); tint(layer(h, 'Icon Area/Icon'), L.icon); // the icon (20) is centred on the first line (24)
  for (const [, path, style, ink] of LINKED) { const t = layer(c, path); put(t, 'textStyleId', styles[style].id); color(t, 'fills', L[ink]); }
  bind(layer(h, 'Chevron Area'), { width: 'Dimension/Size/500', height: 'Dimension/Size/600' });
  bind(f, { width: 'Dimension/Size/800', height: 'Dimension/Size/800', ...all('Dimension/Radius/200') }); put(f, 'cornerSmoothing', 0.6); color(f, 'fills', L.face); tint(layer(f, 'Icon'), L.mark);
  if (i.open) { const p = layer(c, 'Panel'); bind(p, { paddingLeft: S(500), paddingBottom: S(600) }); put(p, 'paddingRight', 52); } // 20 + 20 + 12: where the text of the header ends
  if (i.state === 'Focused') { const r = layer(h, 'Focus Ring'); bind(r, all('Dimension/Radius/400')); put(r, 'cornerSmoothing', 0); }
};
const { id } = await buildField({ page: 'Accordion', name: 'Accordion Item', x: 0, y: 400, isSet: true, description: D.item, items, size: [G.item.pad * 2 + 4 * G.item.colW + G.item.w, G.item.pad * 2 + G.item.rowH + G.item.open], create, update, links: [
  ['Divider', 'Show Divider', 'visible', true], ['Header/Icon Area', 'Show Icon', 'visible', false], ['Header/Text/Description', 'Show Description', 'visible', false], ['Header/Value', 'Show Value', 'visible', false],
  ...LINKED.map(([name, path]) => [path, name, 'characters', TEXTS[name]])] });
{ const owner = await figma.getNodeByIdAsync(id), now = (name) => key(owner.componentPropertyDefinitions, name);
  if (!CHECK && relinked.length) {
    for (const [c, t, name] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now(name) }; // variants added by hand
    for (const { inst, name, value } of saved) if (inst.componentProperties[now(name)].value !== value) inst.setProperties({ [now(name)]: value });
  }
  slotNote(owner, 'Content', { description: D.content });
  out.item = { id, props: Object.keys(owner.componentPropertyDefinitions), at: items.map((i) => [i.c.id, i.name, i.c.width, i.c.height]) }; }`;
const BOX = String.raw`
const item = await main('Accordion', 'Accordion Item');
const { id } = await buildField({ page: 'Accordion', name: 'Accordion', x: 0, y: 0, isSet: false, description: D.box, items: [{ name: 'Accordion', layers: ['Items'] }],
  create: () => {
    const c = component('VERTICAL'); c.resize(G.box.w, 100); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = 'AUTO';
    const s = slot(c, c, 'Items', true); s.layoutMode = 'VERTICAL'; s.counterAxisAlignItems = 'MIN';
    ['False', 'True', 'False'].forEach((open, n) => { const o = props(variant(item, 'Open=' + open + ', State=Default').createInstance(), n ? {} : { 'Show Divider': false }); s.appendChild(o); o.layoutSizingHorizontal = 'FILL'; });
    return c;
  },
  update: (c) => {
    const w = 'Border/Width/Default'; bind(c, { ...all('Dimension/Radius/600'), strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w }); put(c, 'cornerSmoothing', 0.6);
    color(c, 'fills', undefined); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    const s = layer(c, 'Items'); put(s, 'layoutSizingHorizontal', 'FILL'); put(s, 'layoutSizingVertical', 'HUG'); // turning a slot vertical fixes its height
  }, links: [] });
slotNote(await figma.getNodeByIdAsync(id), 'Items', { description: D.slot, preferredValues: [{ type: 'COMPONENT_SET', key: item.key }] });
{ const o = await figma.getNodeByIdAsync(id); out.box = [id, o.width, o.height]; }`;
const STAGES = { item: ITEM, accordion: BOX };
export const accordionScript = (name, check) => {
  // each stage in a block of its own, so that `all` can run the two in one call
  const stage = (name === 'all' ? Object.values(STAGES) : [STAGES[name]]).map((s) => { if (!s) throw new Error('usage: <all|item|accordion> [--check]'); return `{${s}\n}`; }).join('\n');
  return `${fieldLib(check)}${COMMON}${stage}\nreturn report();`.replace('__TEXTS__', () => JSON.stringify(TEXTS)).replace('__DESCRIPTION__', () => JSON.stringify(DESCRIPTION)).replace('__GRID__', () => JSON.stringify(ACCORDION_GRID)).replace('__STATES__', () => JSON.stringify(ITEM_STATES));
};
if (process.argv[1]?.endsWith('accordion-stage.js')) process.stdout.write(accordionScript(process.argv[2]));
