// Prints the `use_figma` script that builds or updates the components of the "Segmented Control" page.
//   node figma/segmented-control-stage.js item → use_figma, then control → use_figma
//   (run icons-stage.js, focus-ring-stage.js first; add --check to see the differences without writing)
// Item: size 3 × shape 2 × content 2 × 7 = 84 (a selected item does not change on hover, so that pair does not exist).
// The square item has other paddings than the one with a label, so it is a variant; the icon of a label is a property.
import { fieldLib } from './lib/field.js';

const part = process.argv[2];
if (!['item', 'control'].includes(part)) throw new Error('usage: node figma/segmented-control-stage.js item|control [--check]');

// default first: the top-left variant is the default of a set. pad / gap are for an item with a label
export const SIZES = {
  Medium: { item: 'Dimension/Size/800', px: 32, icon: 'Small', style: 'Font/Label/MD', pad: 'Dimension/Space/300', gap: 'Dimension/Space/150', outer: 'Dimension/Radius/300', inner: 'Dimension/Radius/200', ring: 10 },
  Small: { item: 'Dimension/Size/600', px: 24, icon: 'Small', style: 'Font/Label/MD', pad: 'Dimension/Space/200', gap: 'Dimension/Space/100', outer: 'Dimension/Radius/200', inner: 'Dimension/Radius/100', ring: 6 },
  Large: { item: 'Dimension/Size/1000', px: 40, icon: 'Medium', style: 'Font/Label/LG', pad: 'Dimension/Space/400', gap: 'Dimension/Space/200', outer: 'Dimension/Radius/300', inner: 'Dimension/Radius/200', ring: 10 },
};
const DESCRIPTION = {
  item: 'Segmented Controlの1つの項目。単体では使わない。Contentは、文字あり（Label。アイコンは「Show Icon」で出す）か、アイコンだけ（Icon Only。縦横が同じ）。Shapeは外側に合わせる。選んだ項目は白い面が浮く。選んだ項目はホバーで変わらないので、その組み合わせは無い。',
  control: '2〜4個から1つを選ぶ切り替えボタン。いつも1つが選ばれている。Size Small 32 · Medium 40 · Large 48。ShapeはRounded（角丸）とPill（両端が丸い）。Contentはアイコン＋文字、文字だけ、アイコンだけで、1つの中で混ぜない。項目の数は「Show Item 3」「Show Item 4」で変える。選ぶ項目は、中の項目のSelectedで1つだけTrueにする。親の幅いっぱいにするときは、幅を広げて中の項目をすべてFillにする。実装: <SegmentedControl label options value onValueChange iconOnly size shape fullWidth disabled>',
};

const LIB = String.raw`
figma.skipInvisibleInstanceChildren = false; // the icon of a label without an icon must be readable
const SIZES = __SIZES__, DESCRIPTION = __DESCRIPTION__;
await figma.loadFontAsync(styles['Font/Label/LG'].fontName);
const SHAPES = ['Rounded', 'Pill'];
const corners = (n, radius, shape) => { const r = shape === 'Pill' ? 'Dimension/Radius/Full' : radius; bind(n, { topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r }); put(n, 'cornerSmoothing', shape === 'Pill' ? 0 : 0.6); };
const inkIcon = (i, ink) => { for (const s of i.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };`;

const ITEM = String.raw`
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Rest'); if (!shadow) throw new Error('effect style missing');
const icon = await loadIcons(['Icon/Sun']), ring = await main('Focus Ring', 'Focus Ring');
const G = { colW: 160, rowH: 64, pad: 32 }, STATE = ['Default', 'Hovered', 'Focused', 'Disabled'], items = []; let row = 0;
for (const size of Object.keys(SIZES)) for (const shape of SHAPES) for (const content of ['Label', 'Icon Only']) for (const selected of ['False', 'True']) {
  STATE.forEach((state, ci) => {
    if (selected === 'True' && state === 'Hovered') return;
    const layers = ['Icon', ...(content === 'Label' ? ['Label'] : []), ...(state === 'Focused' ? ['Focus Ring'] : [])];
    items.push({ name: 'Size=' + size + ', Shape=' + shape + ', Content=' + content + ', Selected=' + selected + ', State=' + state, x: G.pad + ci * G.colW, y: G.pad + row * G.rowH, size, shape, content, selected, state, layers });
  });
  row += 1;
}
const ink = (i) => (i.state === 'Disabled' ? 'Disabled' : i.selected === 'True' || i.state === 'Hovered' ? 'Default' : 'Subtle');
const create = (i) => {
  const S = SIZES[i.size], c = figma.createComponent();
  c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER'; c.fills = []; c.strokes = []; c.clipsContent = false;
  c.resize(S.px, S.px); c.counterAxisSizingMode = 'FIXED';
  const mark = icon(S.icon, 'Icon/Sun', 'Icon', 'Color/Icon/' + ink(i)); c.appendChild(mark); mark.isExposedInstance = true;
  if (i.content === 'Label') c.appendChild(text('Label', S.style, LABEL, 'Color/Text/' + ink(i)));
  c.primaryAxisSizingMode = i.content === 'Label' ? 'AUTO' : 'FIXED';
  if (i.state === 'Focused') { // over the item, 2px larger on every side
    const r = ring.createInstance(); r.name = 'Focus Ring'; r.cornerRadius = i.shape === 'Pill' ? 9999 : S.ring; r.cornerSmoothing = i.shape === 'Pill' ? 0 : 0.6; c.appendChild(r);
    r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, c.height + 4); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  }
  return c;
};
// Figma bug (see lib/label-set.js): a Text Style write on one linked label is copied to all of them. So when a label needs a write,
// the property is deleted, the labels are written, and buildField links them all to a new one. Deleting drops the texts that the
// instances set, also those inside Segmented Control and the instances of it: they are read here and put back at the end.
const LABEL = 'ライト', set = await findLabelSet({ name: 'Segmented Control Item', variant: true }), labelKey = set && key(set.componentPropertyDefinitions, 'Label'), saved = [];
const linked = (c) => c.children.find((n) => n.componentPropertyReferences?.characters === labelKey), before = labelKey ? set.children.filter(linked).map((c) => [c, linked(c)]) : [];
const inked = (t, i) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v('Color/Text/' + ink(i)).id;
const wrong = (i) => { const c = set.children.find((x) => x.name.split(', ').sort().join() === i.name.split(', ').sort().join()), t = c && layer(c, 'Label'); return t && (t.textStyleId !== styles[SIZES[i.size].style].id || !inked(t, i) || t.componentPropertyReferences?.characters !== labelKey); };
let relabel = !!labelKey && items.some((i) => i.content === 'Label' && wrong(i));
if (relabel) {
  const old = set.componentPropertyDefinitions[labelKey].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[labelKey]?.value; if (x !== undefined) saved.push({ inst, value: x === old ? LABEL : x }); }
  saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
}
const update = (c, i) => {
  if (relabel) { relabel = false; write(set, 'Label is linked again', () => set.deleteComponentProperty(labelKey)); } // here, because buildField has checked everything by now
  const S = SIZES[i.size], on = i.selected === 'True', lifted = on && i.state !== 'Disabled';
  bind(c, { height: S.item, ...(i.content === 'Label' ? { paddingLeft: S.pad, paddingRight: S.pad, itemSpacing: S.gap } : { width: S.item }) });
  corners(c, S.inner, i.shape); color(c, 'fills', on ? 'Elevation/Surface/Overlay' : undefined);
  put(c, 'effectStyleId', lifted ? shadow.id : '');
  inkIcon(layer(c, 'Icon'), 'Color/Icon/' + ink(i));
  if (i.content === 'Label') { const t = layer(c, 'Label'); put(t, 'textStyleId', styles[S.style].id); color(t, 'fills', 'Color/Text/' + ink(i)); }
};
out.item = await buildField({ page: 'Segmented Control', name: 'Segmented Control Item', description: DESCRIPTION.item, x: 0, y: 1200, isSet: true, size: [G.pad * 2 + 4 * G.colW, G.pad * 2 + row * G.rowH], items, create, update,
  links: [['Icon', 'Show Icon', 'visible', true], ['Label', 'Label', 'characters', LABEL]] });
if (labelKey && !CHECK && !set.componentPropertyDefinitions[labelKey]) {
  const now = key(set.componentPropertyDefinitions, 'Label');
  for (const [c, t] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now }; // variants added by hand
  for (const { inst, value } of saved) if (inst.componentProperties[now].value !== value) inst.setProperties({ [now]: value });
}
// the colour of the track, so that the white face can be seen
color(await figma.getNodeByIdAsync(out.item.id), 'fills', 'Color/Background/Neutral/Default');
return report();`;

const CONTROL = String.raw`
const GLYPH = ['Icon/Sun', 'Icon/Moon', 'Icon/Monitor', 'Icon/List'], LABEL = ['ライト', 'ダーク', '自動', '項目4'];
await loadIcons(GLYPH); // fails before anything is made
const glyph = {}; for (const n of GLYPH) glyph[n] = (await main('Icons', n)).id;
const itemSet = await main('Segmented Control', 'Segmented Control Item');
const G = { colW: 352, rowH: 80, pad: 32 }, CONTENT = ['Icon and Label', 'Label', 'Icon Only'], NAMES = ['Item 1', 'Item 2', 'Item 3', 'Item 4'], items = []; let row = 0;
for (const size of Object.keys(SIZES)) for (const shape of SHAPES) for (const state of ['Default', 'Disabled']) {
  CONTENT.forEach((content, ci) => items.push({ name: 'Size=' + size + ', Shape=' + shape + ', Content=' + content + ', State=' + state, x: G.pad + ci * G.colW, y: G.pad + row * G.rowH, size, shape, content, state, layers: NAMES }));
  row += 1;
}
const create = (i) => {
  const c = figma.createComponent(); c.layoutMode = 'HORIZONTAL'; c.counterAxisAlignItems = 'CENTER'; c.strokes = []; c.clipsContent = false;
  NAMES.forEach((name, n) => {
    const only = i.content === 'Icon Only';
    const x = props(variant(itemSet, 'Size=' + i.size + ', Shape=' + i.shape + ', Content=' + (only ? 'Icon Only' : 'Label') + ', Selected=' + (n === 0 ? 'True' : 'False') + ', State=' + i.state).createInstance(), only ? {} : { 'Show Icon': i.content === 'Icon and Label', Label: LABEL[n] });
    props(x.findOne((y) => y.name === 'Icon'), { Glyph: glyph[GLYPH[n]] });
    exposed(c, x, name);
  });
  c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO';
  return c;
};
const update = (c, i) => { padAll(c, 'Dimension/Space/100', 'Dimension/Space/100'); corners(c, SIZES[i.size].outer, i.shape); color(c, 'fills', 'Color/Background/Neutral/Default'); };
out.control = await buildField({ page: 'Segmented Control', name: 'Segmented Control', description: DESCRIPTION.control, x: 0, y: 0, isSet: true, size: [G.pad * 2 + 3 * G.colW, G.pad * 2 + row * G.rowH], items, create, update,
  links: [['Item 3', 'Show Item 3', 'visible', true], ['Item 4', 'Show Item 4', 'visible', false]] });
return report();`;

const fill = (s) => s.replace('__SIZES__', () => JSON.stringify(SIZES)).replace('__DESCRIPTION__', () => JSON.stringify(DESCRIPTION));
process.stdout.write(`${fieldLib()}\n${fill(LIB)}\n${{ item: ITEM, control: CONTROL }[part]}`);
