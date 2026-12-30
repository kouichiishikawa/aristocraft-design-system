// Prints the `use_figma` script that lays out the Tabs page with the component page template v3 (figma/lib/page.js).
//   node figma/tabs-doc-stage.js → use_figma   (run tabs-stage.js tab and tabs first)
// Tab has no page of its own, so its master lives in Parts.
// Re-run after editing; the previous frame is kept as "Tabs (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { TAB_STATES, TABS_GRID } from './tabs-grid.js';

const g = TABS_GRID.tabs;
const SPEC = {
  page: 'Tabs', set: 'Tabs', width: 208 + g.pad * 2 + 2 * g.colW,
  header: {
    status: 'Ready', title: 'Tabs', updated: '2026-12-30', 
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-tabs--default',
    summary: '同じ場所の中身を切り替える見出し。別々の中身を1つずつ見せるときに使う。同じ中身の見せ方や設定の値を選ぶときは、Segmented Controlを使う。',
  },
  example: { description: '上から、基本・アイコン・件数、大きさ、マウスとキーボード・使えない見出し、幅いっぱい、入りきらないとき。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '大きさは3つ。選んだ見出しは、両端が丸い薄い灰色の面で示す。面と面の間は4で、列の下に線は引かない。中身は部品に入らないので、下に置く。',
    grid: { cols: ['Hug', 'Fill'], groups: ['Medium', 'Small', 'Large'], sub: [['', 48]], colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: g.rowH },
  },
};
// { caption, size?, width?, on, items: [{ label, glyph?, count?, state? }], title?, body?, scroll?: x of the row inside a 343 wide window }
const words = (...labels) => labels.map((label) => ({ label })), base = words('概要', 'ファイル', 'メンバー', '設定');
const state = (at, value) => base.map((i, n) => (n === at ? { ...i, state: value } : i));
const many = words('概要', '制作の過程', 'ファイル', 'メンバー', '公開の設定', '履歴');
const ROWS = [
  { caption: '基本。面の左端が、題と中身の左端にそろう', on: 0, items: base, title: '作品A', body: '公開した日と、使った道具をまとめています。' },
  { caption: 'アイコン。全部に付けるか、どれにも付けない', on: 1, items: [['概要', 'File Text'], ['画像', 'Image'], ['メンバー', 'Users'], ['設定', 'Settings']].map(([label, icon]) => ({ label, glyph: 'Icon/' + icon })) },
  { caption: '件数', on: 1, items: [{ label: '概要' }, { label: 'ファイル', count: '12' }, { label: 'メンバー', count: '3' }] },
  { caption: 'Small', size: 'Small', on: 0, items: base },
  { caption: 'Large', size: 'Large', on: 0, items: base },
  { caption: 'マウスを乗せたとき（メンバー）。文字が濃くなるだけ', on: 0, items: state(2, 'Hovered') },
  { caption: 'キーボードで動かしたとき（ファイル）', on: 1, items: state(1, 'Focused') },
  { caption: '使えない見出し（設定）。件数も薄くなる', on: 0, items: state(3, 'Disabled').map((i, n) => (n % 2 ? { ...i, count: '3' } : i)) },
  { caption: '幅いっぱい', width: 'Fill', on: 0, items: words('作品', '記事', '音楽') },
  { caption: '入りきらないとき（幅343）。続きがある右の端が薄くなる', on: 0, items: many, scroll: 0 },
  { caption: '途中まで動かしたとき。両方の端が薄くなる', on: 2, items: many, scroll: -88 },
];
const DOC = String.raw`
async function tabsSections(out, ROWS, STATES) {
  figma.skipInvisibleInstanceChildren = false;
  const P = figma.root.children.find((p) => p.name === 'Tabs'), styles = await figma.getLocalTextStylesAsync(), style = (n) => styles.find((s) => s.name === n);
  for (const n of ['Font/Label/MD', 'Font/Label/LG', 'Font/Body/MD', 'Font/Heading/SM']) await figma.loadFontAsync(style(n).fontName);
  for (const s of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style: s }); // see lib/field.js
  const S = await __resolveSets(new Set(['Tabs', 'Tab', ...ROWS.flatMap((r) => r.items.map((i) => i.glyph)).filter(Boolean)])), doc = await __docIndex(); await figma.setCurrentPageAsync(P);
  const write = (chars, font, ink) => { const t = figma.createText(); t.textStyleId = style(font).id; t.characters = chars; t.fills = [__paint(ink)]; return t; };
  const make = (r) => {
    const c = __variantInstance(S.Tabs, 'Size=' + (r.size ?? 'Medium') + ', Width=' + (r.width ?? 'Hug'), Object.fromEntries([3, 4, 5, 6].map((n) => ['Show Tab ' + n, r.items.length >= n])));
    r.items.forEach((o, k) => {
      const x = c.children[k];
      __setProps(x, { Selected: k === r.on ? 'True' : 'False', State: o.state ?? 'Default' }); __setProps(x, { Label: o.label, 'Show Icon': !!o.glyph, 'Show Count': !!o.count });
      if (o.glyph) __setProps(x.children.find((y) => y.name === 'Icon'), { Glyph: S[o.glyph].id });
      if (o.count) __setProps(x.children.find((y) => y.name === 'Count'), { Label: o.count });
    });
    return c;
  };
  const windowed = (c, x) => { // the row is cut at the edge, and fades over 32px where it goes on
    const W = 343, f = figma.createFrame(); f.name = 'Window'; f.fills = []; f.clipsContent = true; f.resize(W, c.height);
    const m = figma.createRectangle(), at = 32 / W, stop = (position, a) => ({ position, color: { r: 0, g: 0, b: 0, a } }); m.name = 'Fade'; m.resize(W, c.height); f.appendChild(m); f.appendChild(c); c.x = x; c.y = 0;
    m.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [stop(0, x < 0 ? 0 : 1), stop(at, 1), stop(1 - at, 1), stop(1, x + c.width > W ? 0 : 1)] }]; m.isMask = true; return f;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const r of ROWS) {
    const box = __al(r.caption, 'VERTICAL', 'Dimension/Space/300'), c = make(r); canvas.appendChild(box); box.layoutSizingHorizontal = 'FILL';
    box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: r.caption }));
    if (r.title) box.appendChild(write(r.title, 'Font/Heading/SM', 'Color/Text/Default'));
    box.appendChild(r.scroll === undefined ? c : windowed(c, r.scroll)); if (r.width === 'Fill') c.layoutSizingHorizontal = 'FILL';
    if (r.body) box.appendChild(write(r.body, 'Font/Body/MD', 'Color/Text/Default'));
  }
  const tab = S.Tab, sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'Tabsの中に並べる見出し。単体では使わない。選んだ見出しはホバーで変わらず、使えなくすることもできない。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + tab.width, HEAD + tab.height); grid.appendChild(tab); tab.x = GUT; tab.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  for (const s of STATES) cap('_Doc/Caption', s, GUT + tab.children.find((c) => c.name.endsWith('State=' + s)).x, null);
  let last; for (const c of tab.children) if (c.name.endsWith('State=Default')) {
    const [size, selected] = c.name.split(', ').map((p) => p.split('=')[1]), cy = HEAD + c.y + c.height / 2;
    if (size !== last) cap('_Doc/Caption Strong', size, 0, cy); last = size;
    cap('_Doc/Caption', selected === 'True' ? 'Selected' : 'Default', 96, cy);
  }
  out.parts = sec.id; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn tabsSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)}, ${JSON.stringify(TAB_STATES)});`);
