// Prints the `use_figma` script that builds or updates the component of the "Banner" page.
//   node figma/banner-stage.js → use_figma   (run icons-stage.js, button-stage.js and icon-button-stage.js first; add --check to see the differences without writing)
// Banner — Status 5 × Titled 2 × Layout 2 = 20. Design: docs/components/banner.md
//
//   Icon Area > Icon      fixed by Status, so it has no property
//   Main > Text > Title Area > Title, Message      the first line is 24 high with or without a title, so the icon and the buttons sit at the same place
//                         (a layer called "Text" would take the text itself as its name: that is Figma's default name)
//   Main > Actions        Narrow: below the text        Actions   Wide: at the right. A slot, for one or two buttons
//   Close Area > Close    24 wide; the 32px button overflows it by 4 on each side, so its icon ends at 16 from the edge
import { fieldLib } from './lib/field.js';
import { BANNER_GRID } from './banner-grid.js';

const STATUS = { // [icon, its color, face]; default first: Figma takes the top-left variant as the default
  Info: ['Icon/Info', 'Color/Icon/Status/Info', 'Color/Background/Status/Info/Subtlest'],
  Success: ['Icon/Circle Check', 'Color/Icon/Status/Success', 'Color/Background/Status/Success/Subtlest'],
  Warning: ['Icon/Triangle Alert', 'Color/Icon/Status/Warning', 'Color/Background/Status/Warning/Subtlest'],
  Error: ['Icon/Circle Alert', 'Color/Icon/Status/Error', 'Color/Background/Status/Error/Subtlest'],
  Neutral: ['Icon/Info', 'Color/Icon/Subtle', 'Color/Background/Neutral/Subtlest'],
};
const DESCRIPTION = '消すか、直るまで残るお知らせの箱。中身の中に置く。種類（Status）でアイコンと地の色が決まり、アイコンは変えることも消すこともできない。1文で済むときは題名なし（Titled=False）。ボタン（Show Actions）は小さいButtonを2つまで、1つ目はDefault、2つ目はTertiary。部品を外さずに入れ替えられる。箱の幅が480以上ならLayout=Wide（ボタンは右）、狭ければNarrow（ボタンは文の下）を使う。閉じるボタン（Show Close）は、対応が必要な注意とエラーには付けない。長い文は折り返し、省略しない。数秒で消える通知はToast、答えるまで進めない確認はDialog、1つの欄の間違いは欄の下のエラーを使う。実装: <Banner status title actions onClose>';

const BODY = String.raw`
const STATUS = __STATUS__, G = __GRID__, S = (n) => 'Dimension/Space/' + n, TITLE = '題名', TEXT = 'お知らせを1〜2文で書きます。';
const icon = await loadIcons([...new Set(Object.values(STATUS).map((x) => x[0]))]), buttons = await main('Button', 'Button'), iconButtons = await main('Icon Button', 'Icon Button'), iconX = await main('Icons', 'Icon/X');
const items = Object.keys(STATUS).flatMap((status, g) => ['False', 'True'].flatMap((titled, r) => ['Wide', 'Narrow'].map((layout, c) => {
  const wide = layout === 'Wide', [glyph, ink, face] = STATUS[status];
  return { status, titled: titled === 'True', wide, glyph, ink, face, w: G.width[layout], x: G.pad + c * G.colW, y: G.pad + g * G.groupStride + r * G.rowH, name: 'Status=' + status + ', Titled=' + titled + ', Layout=' + layout,
    layers: ['Icon Area/Icon', 'Main/Text/Message', ...(titled === 'True' ? ['Main/Text/Title Area/Title'] : []), wide ? 'Actions' : 'Main/Actions', 'Close Area/Close'] };
})));
const fillW = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const create = (i) => {
  const c = component('HORIZONTAL'); c.resize(i.w, 56); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'AUTO';
  const area = auto('Icon Area', 'HORIZONTAL'); c.appendChild(area); area.appendChild(icon('Medium', i.glyph, 'Icon', i.ink));
  const box = fillW(c, auto('Main', 'VERTICAL')), words = fillW(box, auto('Text', 'VERTICAL'));
  if (i.titled) { const t = text('Title', 'Font/Label/MD', TITLE, 'Color/Text/Default'), line = fillW(words, auto('Title Area', 'VERTICAL')); line.appendChild(t); fillText(t); }
  const copy = text('Message', 'Font/Body/SM', TEXT, 'Color/Text/' + (i.titled ? 'Subtle' : 'Default')); words.appendChild(copy); fillText(copy);
  const actions = slot(c, i.wide ? c : box, 'Actions');
  actions.appendChild(props(variant(buttons, 'Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label: 'ボタン' }));
  const close = auto('Close Area', 'HORIZONTAL'); c.appendChild(close); close.resize(24, 32); close.primaryAxisSizingMode = 'FIXED'; close.counterAxisSizingMode = 'AUTO'; close.primaryAxisAlignItems = 'CENTER';
  const x = variant(iconButtons, 'Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(); x.name = 'Close'; props(x.children.find((n) => n.name === 'Icon'), { Glyph: iconX.id }); close.appendChild(x);
  return c;
};
// Figma bug (see lib/label-set.js): a write on one linked text is copied to all of them, and Message has two colors. So when a text needs a write,
// the properties are deleted, the texts are written, and buildField links them to new ones. Deleting drops the texts that the instances set:
// they are read here and put back at the end. As in tabs-stage.js.
const LINKED = [['Title', TITLE, 'Main/Text/Title Area/Title', 'Font/Label/MD', () => 'Color/Text/Default'], ['Message', TEXT, 'Main/Text/Message', 'Font/Body/SM', (i) => 'Color/Text/' + (i.titled ? 'Subtle' : 'Default')]];
const set = await findLabelSet({ name: 'Banner', variant: true }), pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), saved = [];
const keys = Object.fromEntries(LINKED.map(([name]) => [name, set && key(set.componentPropertyDefinitions, name)]));
const inked = (t, name) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v(name).id;
const wrong = ([name, , path, style, ink]) => items.some((i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), t = c && layer(c, path); return t && (t.textStyleId !== styles[style].id || !inked(t, ink(i)) || t.componentPropertyReferences?.characters !== keys[name]); });
let relink = set ? LINKED.filter((l) => keys[l[0]] && wrong(l)) : []; const relinked = relink;
const linked = (c, k) => c.findOne((n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === k), before = relink.flatMap(([name]) => set.children.map((c) => [c, linked(c, keys[name]), name]).filter((x) => x[1]));
for (const [name, def] of relink) {
  const old = set.componentPropertyDefinitions[keys[name]].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[keys[name]]?.value; if (x !== undefined) saved.push({ inst, name, value: x === old ? def : x }); }
}
saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
const update = (c, i) => {
  for (const [name] of relink) write(set, name + ' is linked again', () => set.deleteComponentProperty(keys[name])); // here, because buildField has checked everything by now
  relink = [];
  bind(c, { paddingLeft: S(400), paddingTop: S(300), paddingBottom: S(300), paddingRight: S(300), itemSpacing: S(300), topLeftRadius: 'Dimension/Radius/400', topRightRadius: 'Dimension/Radius/400', bottomLeftRadius: 'Dimension/Radius/400', bottomRightRadius: 'Dimension/Radius/400' }); put(c, 'cornerSmoothing', 0.6); color(c, 'fills', i.face);
  bind(layer(c, 'Icon Area'), { paddingTop: S(150) }); // 4 + 2: the icon (20) is centered on the first line (24)
  for (const s of layer(c, 'Icon Area/Icon').findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', i.ink);
  bind(layer(c, 'Main'), { paddingTop: S(100), paddingBottom: S(100), paddingRight: S(100), itemSpacing: S(300) });
  if (i.titled) bind(layer(c, 'Main/Text/Title Area'), { paddingTop: S('050'), paddingBottom: S('050') });
  for (const [, , path, style, ink] of LINKED) { const t = layer(c, path); if (!t) continue; put(t, 'textStyleId', styles[style].id); color(t, 'fills', ink(i)); }
  bind(layer(c, i.wide ? 'Actions' : 'Main/Actions'), { itemSpacing: S(200) }); if (!i.wide) put(layer(c, 'Main/Actions'), 'layoutWrap', 'WRAP');
  if (!i.wide) bind(layer(c, 'Main/Actions'), { counterAxisSpacing: S(200) });
  bind(layer(c, 'Close Area'), { width: S(600) });
};
const { id } = await buildField({ page: 'Banner', name: 'Banner', x: 0, y: 0, isSet: true, description: __DESCRIPTION__, items, size: [G.pad * 2 + G.colW + G.width.Narrow, G.pad * 2 + 4 * G.groupStride + G.rowH + 80], create, update, links: [
  ['Actions', 'Show Actions', 'visible', false], ['Main/Actions', 'Show Actions', 'visible', false], ['Close Area', 'Show Close', 'visible', false], ...LINKED.map(([name, def, path]) => [path, name, 'characters', def])] });
if (!CHECK && relinked.length) {
  const owner = await figma.getNodeByIdAsync(id), now = (name) => key(owner.componentPropertyDefinitions, name);
  for (const [c, t, name] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now(name) }; // variants added by hand
  for (const { inst, name, value } of saved) if (inst.componentProperties[now(name)].value !== value) inst.setProperties({ [now(name)]: value });
}
{ const owner = await figma.getNodeByIdAsync(id), note = { description: 'ボタン。小さいButtonを2つまで。1つ目はDefault、2つ目はTertiary', preferredValues: [{ type: 'COMPONENT_SET', key: buttons.key }] };
  for (const [k, d] of Object.entries(owner.componentPropertyDefinitions)) if (d.type === 'SLOT' && (d.description !== note.description || (d.preferredValues ?? []).map((x) => x.key).join() !== buttons.key)) write(owner, 'slot ' + k, () => owner.editComponentProperty(k, note)); }
return { ...report(), changes: out.changes.length > 60 ? out.changes.length : out.changes, id, at: items.map((i) => [i.c.id, i.name, i.c.width, i.c.height]) };`;

export const bannerScript = (check) => `${fieldLib(check)}${BODY}`.replace('__STATUS__', () => JSON.stringify(STATUS)).replace('__GRID__', () => JSON.stringify(BANNER_GRID)).replace('__DESCRIPTION__', () => JSON.stringify(DESCRIPTION));
if (process.argv[1]?.endsWith('banner-stage.js')) process.stdout.write(bannerScript());
