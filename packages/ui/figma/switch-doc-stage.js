// Prints the `use_figma` script that lays out the Switch page with the component page template v3 (figma/lib/page.js).
//   node figma/switch-doc-stage.js → use_figma   (run switch-stage.js control and switch, and divider-stage.js, first)
// The examples are lists of rows with a Divider between them, which page.js rows cannot express: BLOCKS.
// Re-run after editing; the previous frame is kept as "Switch (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { SWITCH_GRID, SWITCH_STATES } from './switch-stage.js';

const g = SWITCH_GRID.switch, status = process.argv.includes('--draft') ? 'Draft' : 'Ready';
const SPEC = {
  page: 'Switch', set: 'Switch', width: 208 + g.pad * 2 + SWITCH_STATES.length * g.colW,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-switch--default',
    status, title: 'Switch', updated: '2026-12-30',
    summary: '押すとすぐに効く設定の、オンとオフを切り替える。フォームで送る答えや同意はCheckbox、見え方を2つ以上から選ぶときはSegmented Controlを使う。',
  },
  example: { description: '左は、設定の一覧（間の線はDivider）と長い文字。右は、1つだけ、浮いた面の上の小さい大きさ、すべての状態。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全24 variant（Size 2 × Checked 2 × State 6）。文字が左、Switchが右の端で、幅は置いた所に合わせて広がる。説明は「Show Support Text」で出す。オンとオフが変わっても、文字の位置と行の高さは動かない。',
    grid: { cols: SWITCH_STATES, groups: ['Medium', 'Small'], sub: [['Off', 28], ['On', 28]], colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: 2 * g.rowH },
  },
};
// columns of { caption, size?, raised?, rows: [{ label, on?, support?, state? }] } | { caption, states: true }
const BLOCKS = [
  [
    { caption: '設定の一覧', rows: [{ label: '音を出す', on: true, support: '画面を開いたとき、曲を小さな音で流す。' }, { label: '動きを減らす' }, { label: 'Show English titles' }] },
    { caption: '長い文字', rows: [
      { label: '新しい作品を公開したときと、展示やイベントの日程が決まったときに、メールで知らせる', on: true, support: '月に1回ほど届きます。いつでも止められます。' },
      { label: 'Keep playing music in the background when you move to another page of this site' },
    ] },
  ],
  [
    { caption: '1つだけ', rows: [{ label: '動きを減らす', on: true }] },
    { caption: 'Small・浮いた面の上', size: 'Small', raised: true, rows: [{ label: '音を出す', on: true }, { label: '字幕を出す', support: '曲の歌詞を、画面の下に出す。' }, { label: '次の曲を続けて流す' }] },
    { caption: 'すべての状態（左から、ふだん・指す・押す・フォーカス・読み取り専用・無効）', states: true },
  ],
];
const DOC = String.raw`
async function switchSections(out, BLOCKS, STATES) {
  figma.skipInvisibleInstanceChildren = false;
  const P = figma.root.children.find((p) => p.name === 'Switch'), styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Body/MD', 'Font/Body/SM']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set(['Switch', 'Switch Control', 'Divider'])), doc = await __docIndex(); await figma.setCurrentPageAsync(P);
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const row = (o, size) => {
    const i = __variantInstance(sets.Switch, 'Size=' + size + ', Checked=' + (o.on ? 'On' : 'Off') + ', State=' + (o.state ?? 'Default'), { Label: o.label, 'Show Support Text': !!o.support });
    if (o.support) __setProps(i.findOne((n) => n.name === 'Support Text'), { Text: o.support });
    return i;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    const columns = fill(canvas, __al('Columns', 'HORIZONTAL', 'Dimension/Space/1000'));
    for (const blocks of BLOCKS) {
      const column = fill(columns, __al('Column', 'VERTICAL', 'Dimension/Space/800'));
      for (const b of blocks) {
        const box = fill(column, __al(b.caption, 'VERTICAL', 'Dimension/Space/300')); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: b.caption }));
        const list = fill(box, __al(b.states ? 'States' : 'List', 'VERTICAL', b.states ? 'Dimension/Space/400' : 'Dimension/Space/300'));
        if (b.raised) { list.fills = [__paint('Elevation/Surface/Raised')]; __pad(list, 'Dimension/Space/400'); __radius(list, 'Dimension/Radius/400'); list.cornerSmoothing = 0.6; list.effectStyleId = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Rest').id; }
        if (b.states) for (const checked of ['Off', 'On']) {
          const line = __al(checked, 'HORIZONTAL', 'Dimension/Space/500'); list.appendChild(line);
          for (const s of STATES) line.appendChild(__variantInstance(sets['Switch Control'], 'Size=Medium, Checked=' + checked + ', State=' + s));
        }
        else b.rows.forEach((o, n) => { if (n) fill(list, __variantInstance(sets.Divider, 'Orientation=Horizontal')); fill(list, row(o, b.size ?? 'Medium')); });
      }
    }
  }
  const s = sets['Switch Control'], sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: '溝と丸だけの部品。文字付きのSwitchの中に置いてあり、単体では使わない。オフの溝は薄い灰色で、画面との明るさの差は1.27（Light）と1.19（Dark）。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + s.width, HEAD + s.height); grid.appendChild(s); s.x = GUT; s.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  for (const x of STATES) cap('_Doc/Caption', x, GUT + s.children.find((c) => c.name.endsWith('State=' + x)).x, null);
  let last; for (const c of s.children) if (c.name.endsWith('State=Default')) {
    const [size, checked] = c.name.split(', ').map((p) => p.split('=')[1]), cy = HEAD + c.y + c.height / 2;
    if (size !== last) cap('_Doc/Caption Strong', size, 0, cy); last = size; cap('_Doc/Caption', checked, 96, cy);
  }
  out.parts = sec.id; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn switchSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(BLOCKS)}, ${JSON.stringify(SWITCH_STATES)});`);
