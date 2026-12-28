// Prints the `use_figma` script that lays out the Avatar or the Avatar Group page (template v3, lib/page.js):
//   node figma/avatar-doc-stage.js avatar | group → use_figma   (run avatar-stage.js and avatar-group-stage.js first)
// The rows of the example set properties of nested instances (photo, status, count), so they are made here and not by page.js.
// The previous frame is kept as "… (old)".
import { PAGE_LIB } from './lib/page.js';
import { COLORS, GRID, SHAPES, SIZES } from './avatar-spec.js';

const kind = process.argv[2], sizes = Object.keys(SIZES), order = [...sizes].sort((a, b) => SIZES[a].px - SIZES[b].px);
const L = 'Large', S = 'Small';
// { s: size, h: shape, c: colour, p: photo, t: initials, i: glyph, st: status, b: glyph of the icon badge, n: count, k: stacked } | { g: size, n: how many people, more: '+3' }
const EXAMPLE = {
  avatar: [
    [{ s: L, p: 1, st: 'Online' }, { s: L, p: 2, n: '3' }, { s: L, p: 4, b: 'Icon/Check' }, { s: L, c: 'Blue', t: 'KI' }, { s: L, c: 'Amber', t: '田' }, { s: L, i: 'Icon/User' }, { s: L, h: 'Rounded', i: 'Icon/Briefcase' }],
    order.map((s, i) => ({ s, p: (i % 4) + 1, st: 'Online' })),
    ['Online', 'Away', 'Busy', 'Offline'].map((st, i) => ({ s: L, p: i + 1, st })),
    [{ s: L, c: 'Teal', t: 'MS', n: '3', st: 'Online' }, { s: L, c: 'Violet', t: '林', n: '12' }, { s: L, i: 'Icon/User', n: '99+' }, { s: L, h: 'Rounded', c: 'Green', t: 'HS', n: '12', b: 'Icon/Star' }],
    Object.keys(COLORS).map((c) => ({ s: S, c, t: 'KI' })),
  ],
  group: [...order.slice(0, 4).map((g) => [{ g, n: 4, more: '+3' }]), [{ g: L, n: 1 }, { g: L, n: 2 }, { g: L, n: 5 }], [{ g: L, n: 4, more: '+99' }]],
}[kind];
const STORYBOOK = 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/';
const HEADER = { status: 'Ready', updated: '2026-12-28' };
const SPEC = {
  avatar: {
    page: 'Avatar', set: 'Avatar', width: 1232, header: { ...HEADER, storybook: STORYBOOK + 'components-avatar--marks', title: 'Avatar', summary: '人や会社、プロジェクト、作品を表す小さな画像。画像が無いときは、文字かアイコンを出す。' },
    example: { description: '人は丸、会社やプロジェクト、作品は角丸の四角。印は、状態とアイコンが右下、件数が右上。', rows: [] },
    components: { description: '縦は画像が無いときの地の色と形、横は大きさ。画像、文字、アイコンと印は、プロパティで切り替える。', grid: { cols: sizes.map((s) => `${s} ${SIZES[s].px}`), groups: Object.keys(COLORS), sub: SHAPES.map((s) => [s, 40]), colW: GRID.colW, rowH: GRID.rowH, pad: GRID.pad, groupStride: GRID.rowH * 2 } },
  },
  group: {
    page: 'Avatar Group', set: 'Avatar Group', width: 1232, header: { ...HEADER, storybook: STORYBOOK + 'components-avatargroup--sizes', title: 'Avatar Group', summary: '複数の人をまとめて見せる。左の人が手前で、見せきれない人は「+3」のようにまとめる。' },
    example: { description: '大きさは4つ。見せる人数は4人までが既定で、変えてよい。すき間は後ろの背景が見える。', rows: [] },
    components: { description: '人はAvatarsのスロットに入れる。残りの人数は、OverflowのInitialsで変える。', grid: { cols: sizes.slice(0, 4).map((s) => `${s} ${SIZES[s].px}`), groups: ['Circle'], sub: [['', 40]], colW: 240, rowH: 48, pad: 32, groupStride: 48 } },
  },
}[kind];
if (!SPEC) throw new Error('usage: node figma/avatar-doc-stage.js avatar | group');

process.stdout.write(`${PAGE_LIB}${String.raw`
const styles = await figma.getLocalTextStylesAsync();
for (const s of styles.filter((x) => /^Font\/(Label\/(XS|SM|MD|LG)|Heading\/(MD|XXL))$/.test(x.name))) await figma.loadFontAsync(s.fontName);
for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style });
const sets = await __resolveSets(new Set(['Avatar', 'Avatar Group', 'Icon/User', 'Icon/Check', 'Icon/Star', 'Icon/Briefcase']));
const out = await buildComponentPage(${JSON.stringify(SPEC)});
const child = (n, name) => n.children.find((x) => x.name === name);
const avatar = (o) => {
  const show = o.p ? 'Image' : o.i ? 'Icon' : 'Initials', props = { 'Show Image': false, 'Show Initials': false, ['Show ' + show]: true };
  if (o.t) props.Initials = o.t; if (o.st) props['Show Status'] = true; if (o.b) props['Show Icon Badge'] = true; if (o.k) props.Stacked = true;
  if (o.n) Object.assign(props, { 'Show Count': true, 'Wide Count': o.n.length > 1 });
  const i = __variantInstance(sets.Avatar, 'Color=' + (o.c ?? 'Neutral') + ', Size=' + o.s + ', Shape=' + (o.h ?? 'Circle'), props), face = child(i, 'Face');
  if (o.p) __setProps(child(face, 'Image'), { Photo: 'Person ' + o.p });
  if (o.i) __setProps(child(child(face, 'Fallback'), 'Icon'), { Glyph: sets[o.i].id });
  if (o.st) __setProps(child(i, 'Status'), { Status: o.st });
  if (o.b) __setProps(child(child(i, 'Icon Badge'), 'Icon'), { Glyph: sets[o.b].id });
  if (o.n) __setProps(child(i, 'Count'), { Label: o.n });
  return i;
};
const PEOPLE = [{ p: 1 }, { p: 2 }, { c: 'Amber', t: 'MS' }, { p: 3 }, { p: 4 }];
const group = (o) => {
  const i = __variantInstance(sets['Avatar Group'], 'Size=' + o.g, { 'Show Overflow': !!o.more }), slot = () => i.findAllWithCriteria({ types: ['SLOT'] })[0];
  if (o.n !== 4) { for (const x of [...slot().children]) x.remove(); PEOPLE.slice(0, o.n).forEach((p, k) => slot().appendChild(avatar({ ...p, s: o.g, k: k > 0 }))); }
  if (o.more) __setProps(child(i, 'Overflow'), { Initials: o.more });
  return i;
};
for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ${JSON.stringify(EXAMPLE)}) {
  const r = __al('Row', 'HORIZONTAL', row.length > 9 ? 'Dimension/Space/200' : 'Dimension/Space/600'); r.counterAxisAlignItems = 'CENTER'; canvas.appendChild(r);
  for (const o of row) r.appendChild(o.g ? group(o) : avatar(o));
}`}${kind === 'group' ? '' : String.raw`
// Parts: the sets that only Avatar uses, each in a grid. Captions come from the variant names (last property = column, the first = row).
const doc = await __docIndex(), page = figma.root.children.find((p) => p.name === 'Avatar'); await figma.setCurrentPageAsync(page);
const parts = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(parts); out.parts = parts.id;
parts.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'Avatarの中で使うFigma専用の部品。単体では置かない。' }));
for (const name of ['Avatar Photo', 'Avatar Status', 'Avatar Icon Badge']) {
  const s = page.findOne((n) => n.type === 'COMPONENT_SET' && n.name === name), g = figma.createFrame(); g.name = name; g.fills = []; g.clipsContent = false; parts.appendChild(g); g.resize(208 + s.width, 32 + s.height); g.appendChild(s); s.x = 208; s.y = 32;
  const cap = (kind, text, x, y) => { const t = __instance(doc, kind, null, { Text: text }); g.appendChild(t); t.x = x; t.y = y; return t; };
  cap('_Doc/Caption Strong', name, 0, 0); const top = Math.min(...s.children.map((c) => c.y)), left = Math.min(...s.children.map((c) => c.x));
  for (const c of s.children) { const values = c.name.split(', ').map((p) => p.split('=')[1]); if (c.y === top) cap('_Doc/Caption', values.at(-1), 208 + c.x, 0); if (values.length > 1 && c.x === left) { const t = cap('_Doc/Caption', values[0], 96, 0); t.y = Math.round(32 + c.y + c.height / 2 - t.height / 2); } }
}`}
return out;`);
