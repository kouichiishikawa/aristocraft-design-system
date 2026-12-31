// Prints the `use_figma` script that lays out the Table page with the component page template v3 (figma/lib/page.js).
//   node figma/table-doc-stage.js → use_figma   (run every stage of table-stage.js first)
// The building blocks have no page of their own, so their masters live in Parts, with the name of each variant above it.
// Re-run after editing; the previous frame is kept as "Table (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { ROWS } from './table-samples.js';

const SPEC = {
  page: 'Table', set: 'Table', width: 1720, // two canvases of 848: a table of 720, or a pair of 360
  header: {
    status: 'Ready', title: 'Table', updated: '2026-12-31', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-table--default',
    summary: '行と列で情報を並べる表。管理画面の一覧、金額や数字の表、読むための表に使う。名前と値の組だけのときや、長い文章には使わない。',
  },
  example: { description: '上から、一覧、行を選んだとき、金額の表、読むための表、狭い幅の2つの形、長い題名、1行で切る列と指したとき、1件も無いとき、最初の読み込み中。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '線のカードと同じ枠と角。中身のRowsはスロットで、Table Rowを部品を外さずに増やしたり減らしたりできる。Scrollは狭い幅で横に動かす形で、題名の列がPinnedに残る。',
    grid: { cols: [], groups: ['Table'], sub: [['', 56]], colW: 0, rowH: 0, pad: 32, groupStride: 0 },
  },
};
const PARTS = ['Table Row', 'Table Header Cell', 'Table Cell', 'Table Selection Bar', 'Table Stacked Header', 'Table Record', 'Table Field', 'Table Empty'];
const DOC = String.raw`
async function tableSections(out, ROWS, PARTS) {
  figma.skipInvisibleInstanceChildren = false;
  const styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Label/MD Underlined', 'Font/Body/SM', 'Font/Body/MD']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const doc = await __docIndex(), S = await __resolveSets(new Set(['Table', 'Badge', ...PARTS])), made = [];
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Table'));
  const slot = (i, name) => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name), clear = (i, name) => { for (const old of [...slot(i, name).children]) old.remove(); return () => slot(i, name); };
  const fill = (at, n) => { at().appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const badge = (at, [Label, status]) => { for (const old of [...at().children]) old.remove(); at().appendChild(__variantInstance(S.Badge, 'Status=' + status + ', Emphasis=Subtle, Size=Small', { Label })); };
  // a cell: 'words' | { title, state } | { head, sort, state } | { total } | { badge: [label, status] } | { load: true }
  const cell = (x, col) => {
    const align = 'Align=' + (col.end ? 'End' : 'Start'), o = typeof x === 'string' ? { text: x } : x, state = ', State=' + (o.state ?? 'Default');
    if (o.head !== undefined) return __variantInstance(S['Table Header Cell'], align + ', Sort=' + (o.sort ?? 'Off') + state, { Label: o.head });
    const type = o.title ? 'Title' : o.total !== undefined ? 'Total' : o.badge ? 'Custom' : o.load ? 'Loading' : 'Text';
    const i = __variantInstance(S['Table Cell'], 'Type=' + type + ', ' + align + state, o.badge || o.load ? {} : { Value: o.title ?? o.total ?? o.text });
    if (o.badge) badge(() => slot(i, 'Content'), o.badge);
    if (o.cut) { const t = i.findOne((n) => n.type === 'TEXT'); t.textTruncation = 'ENDING'; t.maxLines = 1; }
    return i;
  };
  const row = (r, b, cols, from, ends) => {
    if (r.bar) return __variantInstance(S['Table Selection Bar'], null, { Label: r.bar });
    if (r.top) return __variantInstance(S['Table Stacked Header'], null, { Label: r.top });
    if (r.empty) return __variantInstance(S['Table Empty'], null, {});
    if (r.record) {
      const i = __variantInstance(S['Table Record'], 'Selected=' + (r.sel ? 'True' : 'False'), { Title: r.record, 'Show Checkbox': !!b.check, 'Show Menu': !!b.menu }), at = clear(i, 'Fields');
      for (const [Label, x] of r.fields) { const f = __variantInstance(S['Table Field'], 'Type=' + (Array.isArray(x) ? 'Custom' : 'Text'), { Label, ...(Array.isArray(x) ? {} : { Value: x }) }); if (Array.isArray(x)) badge(() => slot(f, 'Content'), x); fill(at, f); }
      return i;
    }
    const i = __variantInstance(S['Table Row'], 'Type=' + (r.type ?? 'Body') + ', Selected=' + (r.sel ? 'True' : 'False'), { 'Show Checkbox': !!b.check && ends[0], 'Show Menu': !!b.menu && ends[1] }), at = clear(i, 'Cells');
    r.cells.slice(from, from + cols.length).forEach((x, n) => { const c = cell(x, cols[n]); at().appendChild(c); if (cols[n].w) { c.resize(cols[n].w, c.height); c.layoutSizingHorizontal = 'FIXED'; c.layoutSizingVertical = 'HUG'; } else c.layoutSizingHorizontal = 'FILL'; });
    return i;
  };
  const box = (b) => {
    const c = __al(b.caption, 'VERTICAL', 'Dimension/Space/300'); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: b.caption }));
    const a = __variantInstance(S.Table, 'Layout=' + (b.scroll ? 'Scroll' : 'Rows')); c.appendChild(a); a.resize(b.w, a.height); a.layoutSizingVertical = 'HUG';
    const pinned = b.scroll ? 1 : 0; if (pinned) { const p = clear(a, 'Pinned'); for (const r of b.rows) fill(p, row(r, b, b.cols.slice(0, 1), 0, [true, false])); }
    const at = clear(a, 'Rows'); for (const r of b.rows) fill(at, row(r, b, (b.cols ?? []).slice(pinned), pinned, [!pinned, true]));
    if (b.scroll) at().resize(b.scroll, at().height), at().layoutSizingVertical = 'HUG';
    made.push([a.id, b.caption, Math.round(a.width) + 'x' + Math.round(a.height)]); return c;
  };
  const [light, dark] = (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas');
  for (const list of ROWS) { const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/1000'); light.appendChild(r); for (const b of list) r.appendChild(box(b)); dark.appendChild(r.clone()); } // a copy takes the mode of its canvas
  const sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: '表を組み立てる部品。マス（Table CellとTable Header Cell）をTable Rowに並べ、Table Rowを表に並べる。Table RecordとTable Fieldは、1件ずつ並べる形で使う。' }));
  for (const name of PARTS) {
    const set = S[name], p = __al(name, 'VERTICAL', 'Dimension/Space/200'); sec.appendChild(p); p.appendChild(__instance(doc, '_Doc/Caption Strong', null, { Text: name }));
    const g = figma.createFrame(); g.name = 'Grid'; g.fills = []; g.clipsContent = false; p.appendChild(g); g.resize(set.width, set.height); g.appendChild(set); set.x = 0; set.y = 0;
    if (set.type === 'COMPONENT_SET') for (const c of set.children) { const t = __instance(doc, '_Doc/Caption', null, { Text: c.name.split(', ').map((x) => x.split('=')).filter(([k, x]) => !((k === 'State' && x === 'Default') || (k === 'Selected' && x === 'False' && name === 'Table Row') || (k === 'Sort' && x === 'Off'))).map(([k, x]) => (k === 'Selected' ? k + ' ' + x : x)).join(' · ') }); g.appendChild(t); t.x = c.x; t.y = c.y - 24; }
  }
  out.parts = sec.id; return { ...out, made };
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn tableSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)}, ${JSON.stringify(PARTS)});`);
