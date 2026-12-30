// Prints the `use_figma` script that lays out the Select page with the component page template v3 (figma/lib/page.js).
//   node figma/select-doc-stage.js → use_figma   (run select-stage.js all first)
// Select Item, Select Group Label and Select Popup have no page of their own, so their masters live in Parts.
// Re-run after editing; the previous frame is kept as "Select (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { SELECT_GRID, SELECT_STATES, ITEM_STATES } from './select-grid.js';

const g = SELECT_GRID.select;
const SPEC = {
  page: 'Select', set: 'Select', width: 208 + g.pad * 2 + SELECT_STATES.length * g.colW,
  header: {
    status: 'Ready', title: 'Select', updated: '2026-12-30', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-select--states',
    summary: '選択肢の一覧から選ぶ欄。1つだけ選ぶ形と、いくつも選べる形がある。項目が少なく場所があるときは、全部が見えるRadioかCheckboxを使う。',
  },
  example: { description: '上から、開いた一覧の基本（1つだけ・いくつも・説明つき）、使いたいときだけ足すもの（アイコン・見出し・240を超える一覧）、閉じた欄。輪の付いた項目は、キーボードで動かしたとき。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全84 variant（Size 3 × Shape 2 × Filled 2 × State 7）。枠・エラー・説明はText Fieldと同じ。FocusedとOpenは枠そのものが2pxになり、文字の位置は動かない。Read Onlyは開かないので、矢印を出さない。',
    grid: { cols: SELECT_STATES, groups: ['Medium', 'Small', 'Large'], sub: ['Rounded · Empty', 'Rounded · Filled', 'Pill · Empty', 'Pill · Filled'].map((s) => [s, 96]), colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: 4 * g.rowH },
  },
};
// field: { label, value | placeholder, size, shape, state, required, icon, support }  ·  items: [{ group } | { label, on, state, icon, detail }]
const type = 'ご相談の種類', help = 'お手伝いできること';
const ROWS = [
  [
    { label: type, value: 'デザインシステム', state: 'Open', required: true, items: [{ label: 'Webサイトの制作' }, { label: 'デザインシステム', on: true }, { label: '音楽の制作', state: 'Highlighted' }, { label: 'そのほか' }] },
    { label: help, value: 'デザインシステム、音楽の制作', state: 'Open', required: true, multiple: true, items: [{ label: 'Webサイトの制作', state: 'Focused' }, { label: 'デザインシステム', on: true }, { label: '音楽の制作', on: true }, { label: 'そのほか' }] },
    { label: type, value: 'お仕事の依頼', state: 'Open', items: [{ label: 'お仕事の依頼', detail: 'サイト、アプリ、ブランドなど', on: true }, { label: '取材・登壇', detail: 'インタビュー、イベントなど', state: 'Highlighted' }, { label: '作品について', detail: '感想や質問' }] },
  ],
  [
    { label: type, value: 'デザインシステム', icon: 'Icon/Layers', state: 'Open', items: [{ label: 'Webサイトの制作', icon: 'Icon/Monitor' }, { label: 'デザインシステム', icon: 'Icon/Layers', on: true, state: 'Focused' }, { label: '音楽の制作', icon: 'Icon/Music', state: 'Disabled' }, { label: 'そのほか', icon: 'Icon/Mail' }] },
    { label: help, value: 'Webサイトの制作', state: 'Open', multiple: true, items: [{ group: 'お仕事' }, { label: 'Webサイトの制作', on: true }, { label: 'デザインシステム', state: 'Highlighted' }, { group: 'そのほか' }, { label: '取材・登壇' }, { label: '作品について', state: 'Disabled' }] },
    { label: '作品の年', value: '2026年', state: 'Open', more: true, items: ['2026年', '2025年', '2024年', '2023年', '2022年', '2021年', '2020年'].map((label, i) => ({ label, on: i === 0, state: i === 1 ? 'Highlighted' : 'Default' })) },
  ],
  [
    [{ label: type, placeholder: '選んでください', required: true, support: '内容に近いものを選んでください。' }, { label: type, placeholder: '選んでください', required: true, state: 'Invalid', support: 'ご相談の種類を選んでください。' }],
    [{ label: help, value: 'Webサイトの制作、デザインシステム、音楽の制作', support: 'いくつでも選べます。' }, { label: help, value: 'デザインシステム', state: 'Read Only' }],
    [{ label: '並べ替え', value: '新しい順', shape: 'Pill' }, { label: '並べ替え', value: '新しい順', shape: 'Pill', size: 'Small' }],
  ],
];
const DOC = String.raw`
async function selectSections(out, ROWS, ITEM_STATES) {
  const P = figma.root.children.find((p) => p.name === 'Select'), styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const doc = await __docIndex(), glyphs = await __resolveSets(new Set(['Icon/Layers', 'Icon/Monitor', 'Icon/Music', 'Icon/Mail'])); await figma.setCurrentPageAsync(P);
  const find = (name) => P.findOne((n) => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && n.name === name);
  const S = find('Select'), item = find('Select Item'), group = find('Select Group Label'), popup = find('Select Popup');
  const setIcon = (inst, glyph) => __setProps(inst.findOne((n) => n.name === 'Icon'), { Glyph: glyphs[glyph].id });
  const field = (f) => {
    const filled = f.value !== undefined, i = __variantInstance(S, 'Size=' + (f.size ?? 'Medium') + ', Shape=' + (f.shape ?? 'Rounded') + ', Filled=' + (filled ? 'True' : 'False') + ', State=' + (f.state ?? 'Default'), filled ? { Value: f.value, 'Show Icon': !!f.icon } : { Placeholder: f.placeholder });
    __setProps(i.children.find((n) => n.name === 'Field Label'), { Label: f.label, Required: !!f.required });
    if (f.icon) setIcon(i, f.icon);
    if (f.support) __setProps(i.children.find((n) => n.name === 'Support Text'), { Text: f.support }); else __setProps(i, { 'Show Support Text': false });
    return i;
  };
  const list = (f) => {
    const p = __setProps(popup.createInstance(), { 'Show Scroll Down': !!f.more }), slot = () => p.findAllWithCriteria({ types: ['SLOT'] })[0], size = 'Size=' + (f.size ?? 'Medium');
    for (const old of [...slot().children]) old.remove();
    for (const o of f.items) {
      const i = o.group ? __variantInstance(group, size, { Label: o.group }) : __variantInstance(item, size + ', Multiple=' + (f.multiple ? 'True' : 'False') + ', Selected=' + (o.on ? 'True' : 'False') + ', State=' + (o.state ?? 'Default'), { Label: o.label, 'Show Icon': !!o.icon, 'Show Description': !!o.detail, ...(o.detail ? { Description: o.detail } : {}) });
      if (o.icon) setIcon(i, o.icon);
      slot().appendChild(i); i.layoutSizingHorizontal = 'FILL';
    }
    return p;
  };
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ROWS) {
    const r = fill(canvas, __al('Row', 'HORIZONTAL', 'Dimension/Space/600'));
    for (const column of row) {
      const c = fill(r, __al('Column', 'VERTICAL', 'Dimension/Space/600'));
      for (const f of [column].flat()) { const box = fill(c, __al(f.items ? 'Open' : 'Closed', 'VERTICAL', 'Dimension/Space/100')); fill(box, field(f)); if (f.items) fill(box, list(f)); }
    }
  }
  const sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: '一覧を組み立てるための部品。1つだけ選ぶ形は右の青いチェック、いくつも選べる形は左の四角で、選んだことを示す。地の色が付くのは、今指している項目だけ。マウスで指したとき（Highlighted）は地だけ、キーボードで動かしたとき（Focused）は地に2pxの輪も付く。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + item.width, HEAD + item.height); grid.appendChild(item); item.x = GUT; item.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  const left = Math.min(...item.children.map((c) => c.x)); let last;
  ITEM_STATES.forEach((s) => cap('_Doc/Caption', s, GUT + item.children.find((c) => c.name.endsWith('State=' + s)).x, null));
  for (const c of item.children) if (c.x === left) {
    const [size, multiple, selected] = c.name.split(', ').map((p) => p.split('=')[1]), cy = HEAD + c.y + c.height / 2;
    if (size !== last) cap('_Doc/Caption Strong', size, 0, cy); last = size;
    cap('_Doc/Caption', (multiple === 'True' ? 'Multiple' : 'Single') + (selected === 'True' ? ' · On' : ''), 96, cy);
  }
  const row = __al('Items', 'HORIZONTAL', 'Dimension/Space/1000'); sec.appendChild(row);
  for (const [name, node] of [['Select Popup', popup], ['Select Group Label · Medium / Small / Large', group]]) { const c = __al(name, 'VERTICAL', 'Dimension/Space/300'); row.appendChild(c); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: name })); c.appendChild(node); }
  out.parts = sec.id; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn selectSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)}, ${JSON.stringify(ITEM_STATES)});`);
