// Prints the `use_figma` script that lays out the Segmented Control page with the component page template v3 (figma/lib/page.js).
//   node figma/segmented-control-doc-stage.js → use_figma   (run segmented-control-stage.js item and control first)
// Segmented Control Item has no page of its own, so its master lives in Parts.
// Re-run after editing; the previous frame is kept as "Segmented Control (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';

const SPEC = {
  page: 'Segmented Control', set: 'Segmented Control', width: 208 + 64 + 3 * 352,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-segmentedcontrol--default',
    status: 'Ready', title: 'Segmented Control', updated: '2026-12-28',
    summary: '2〜4個から1つを選ぶ切り替えボタン。テーマや一覧の見せ方など、選ぶとすぐ変わるものに使う。いつも1つが選ばれている。5個以上のときや、フォームの中で選ぶときは、RadioかSelectを使う。',
  },
  example: { description: '上から、大きさ3つ（アイコン＋文字、アイコンだけ）、丸い形（Pill）、文字だけ、ホバーとフォーカス、親の幅いっぱい、使えないとき。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全36 variant（Size 3 × Shape 2 × Content 3 × State 2）。溝と面の間は4px。選んだ項目は白い面が浮き、切り替えると面が横に滑る。幅は中身に合わせる。',
    grid: { cols: ['Icon and Label', 'Label', 'Icon Only'], groups: ['Medium', 'Small', 'Large'], sub: ['Rounded', 'Rounded · Disabled', 'Pill', 'Pill · Disabled'].map((s) => [s, 40]), colW: 352, rowH: 80, pad: 32, groupStride: 320 },
  },
};
// { caption, size?, shape?, content, state?, wide?, items: [{ label?, glyph?, on?, state? }] }
const theme = (on, states = []) => [['ライト', 'Icon/Sun'], ['ダーク', 'Icon/Moon'], ['自動', 'Icon/Monitor']].map(([label, glyph], n) => ({ label, glyph, on: n === on, state: states[n] }));
const view = [{ glyph: 'Icon/Layout Grid', on: true }, { glyph: 'Icon/List' }];
const words = (list, on, states = []) => list.map((label, n) => ({ label, on: n === on, state: states[n] }));
const both = 'Icon and Label', off = ['Disabled', 'Disabled', 'Disabled'];
const ROWS = [
  ...[['Small', 0], ['Medium', 1], ['Large', 2]].map(([size, on]) => [{ caption: `${size}・アイコン＋文字`, size, content: both, items: theme(on) }, { caption: 'アイコンだけ', size, content: 'Icon Only', items: theme(on) }]),
  [{ caption: 'Pill・アイコン＋文字', shape: 'Pill', content: both, items: theme(0) }, { caption: 'アイコンだけ', shape: 'Pill', content: 'Icon Only', items: theme(0) }],
  [{ caption: 'Pill・文字だけ', shape: 'Pill', content: 'Label', items: words(['新しい順', '古い順', '名前順'], 0) }, { caption: 'フォーカス', shape: 'Pill', content: 'Icon Only', items: theme(1, ['Default', 'Focused']) }],
  [{ caption: '文字だけ', content: 'Label', items: words(['新しい順', '古い順', '名前順'], 1) }, { caption: '2個', content: 'Icon Only', items: view }],
  [{ caption: 'ホバー（ダーク）', content: both, items: theme(0, ['Default', 'Hovered']) }, { caption: 'フォーカス', content: 'Icon Only', items: theme(1, ['Default', 'Focused']) }],
  [{ caption: '親の幅いっぱい・4個', content: 'Label', wide: true, items: words(['すべて', 'サイト', 'アプリ', '音楽'], 0) }],
  [{ caption: '全体が使えない', content: both, state: 'Disabled', items: theme(0, off) }, { caption: '1つだけ使えない', content: 'Label', items: words(['日', '週', '月'], 0, ['Default', 'Default', 'Disabled']) }],
];
const DOC = String.raw`
async function segmentedSections(out, ROWS) {
  figma.skipInvisibleInstanceChildren = false;
  const P = figma.root.children.find((p) => p.name === 'Segmented Control'), styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Label/LG']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set(['Segmented Control', 'Segmented Control Item', ...ROWS.flat().flatMap((e) => e.items.map((i) => i.glyph)).filter(Boolean)])), doc = await __docIndex(); await figma.setCurrentPageAsync(P);
  const make = (e) => {
    const n = e.items.length, c = __variantInstance(sets['Segmented Control'], 'Size=' + (e.size ?? 'Medium') + ', Shape=' + (e.shape ?? 'Rounded') + ', Content=' + e.content + ', State=' + (e.state ?? 'Default'), { 'Show Item 3': n > 2, 'Show Item 4': n > 3 });
    e.items.forEach((o, k) => {
      const x = c.children[k];
      __setProps(x, { Selected: o.on ? 'True' : 'False', State: o.state ?? 'Default' });
      if (e.content !== 'Icon Only') __setProps(x, { Label: o.label });
      if (o.glyph) __setProps(x.children.find((y) => y.name === 'Icon'), { Glyph: sets[o.glyph].id });
    });
    return c;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ROWS) {
    const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); r.counterAxisAlignItems = 'MAX'; canvas.appendChild(r);
    for (const e of row) {
      const box = __al(e.caption, 'VERTICAL', 'Dimension/Space/200'), c = make(e); r.appendChild(box);
      box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: e.caption })); box.appendChild(c);
      if (e.wide) { r.layoutSizingHorizontal = 'FILL'; box.layoutSizingHorizontal = 'FILL'; c.layoutSizingHorizontal = 'FILL'; for (const x of c.children) x.layoutSizingHorizontal = 'FILL'; }
    }
  }
  const item = sets['Segmented Control Item'], sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'Segmented Controlを組み立てるための部品で、単体では使わない。全84 variant。選んだ項目はホバーで変わらない。地の灰色は溝の色で、部品には入らない。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + item.width, HEAD + item.height); grid.appendChild(item); item.x = GUT; item.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  for (const s of ['Default', 'Hovered', 'Focused', 'Disabled']) cap('_Doc/Caption', s, GUT + item.children.find((c) => c.name.endsWith('State=' + s)).x, null);
  let last; for (const c of item.children) if (c.name.endsWith('State=Default')) {
    const [size, shape, content, selected] = c.name.split(', ').map((p) => p.split('=')[1]), cy = HEAD + c.y + c.height / 2;
    if (size !== last) cap('_Doc/Caption Strong', size, 0, cy); last = size;
    cap('_Doc/Caption', (shape === 'Pill' ? 'Pill · ' : '') + content.replace(' Only', '') + (selected === 'True' ? ' · On' : ''), 96, cy);
  }
  out.parts = sec.id; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn segmentedSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)});`);
