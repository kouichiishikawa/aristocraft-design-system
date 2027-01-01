// Prints the `use_figma` script that lays out the Date Field page with the component page template v3 (figma/lib/page.js).
//   node figma/date-field-doc-stage.js → use_figma   (run date-field-stage.js first)
// Re-run after editing; the previous frame is kept as "Date Field (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { DATE_FIELD_GRID, DATE_FIELD_STATES } from './date-field-grid.js';

const COL = DATE_FIELD_STATES.length, { colW, rowH, pad } = DATE_FIELD_GRID;
const SPEC = {
  page: 'Date Field', set: 'Date Field', width: 208 + pad * 2 + COL * colW,
  header: {
    status: 'Ready', title: 'Date Field', updated: '2027-01-01', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-datefield--default',
    summary: '誕生日のような、覚えている遠い日付を、年・月・日の3つの欄で打つ。近い日付や、曜日を見て選ぶ日付にはDate Pickerを使う。',
  },
  example: { description: '上から、日本語と英語（アメリカ・イギリス）、打っている間とエラー、大きさと使えない状態、幅320のスマホ。欄の幅は、置いた場所が広くても変わらない。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全48 variant（Names 2 × Size 3 × Filled 2 × State 4）。Namesは欄の名前の場所で、日本語はInside、英語はAbove。中の3つの欄はText Fieldの実物で、指したときやフォーカスの見た目は、それぞれの欄が持つ。',
    grid: { cols: DATE_FIELD_STATES, groups: ['Inside', 'Above'].flatMap((n) => ['M', 'S', 'L'].map((s) => `${n} · ${s}`)), sub: ['Empty', 'Filled'].map((s) => [s, 120]), colW, rowH, pad, groupStride: 2 * rowH },
  },
};
// { names, size, filled, state } = the variant · parts = props of the three boxes, left to right · names3 = the words above them
const EN = { names: 'Above' }, UK = { ...EN, names3: ['Day', 'Month', 'Year'], parts: [{ Value: '12' }, { Value: '4' }, {}], support: 'Example: 12 April 1990' };
const ROWS = [
  [[{ filled: true }, { required: true }], [{ ...EN, filled: true }, { ...UK, filled: true }]],
  [[{ parts: [{}, { State: 'Focused' }, {}], filled: true }, { state: 'Invalid', filled: true }, { state: 'Invalid', required: true }],
    [{ filled: true, parts: [{ Value: '2090', State: 'Invalid' }, {}, {}], bad: '2027年1月1日以前の日付を入力してください。' }, { filled: true, parts: [{ Value: '90', State: 'Invalid' }, {}, {}], bad: '年は4桁で入力してください。' }, { ...EN, filled: true, state: 'Invalid' }]],
  [[{ size: 'Small', filled: true }, { size: 'Large', filled: true }], [{ state: 'Read Only', filled: true }, { state: 'Disabled', filled: true }]],
];
const PHONES = [{ title: 'お客様の情報', fields: [['お名前', '山田 花子'], ['メールアドレス', 'hanako@example.com']], date: { filled: true } }, { title: 'Your details', fields: [['Name', 'Hanako Yamada'], ['Email', 'hanako@example.com']], date: { ...EN, filled: true } }];
const DOC = String.raw`
async function dateFieldExample(exampleId, rows, phones) {
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD', 'Font/Heading/MD']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set(['Date Field', 'Text Field']));
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Date Field'));
  const child = (n, path) => path.split('/').reduce((x, name) => x.children.find((c) => c.name === name), n);
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const field = (parent, d) => {
    const i = fill(parent, __variantInstance(sets['Date Field'], 'Names=' + (d.names ?? 'Inside') + ', Size=' + (d.size ?? 'Medium') + ', Filled=' + (d.filled ? 'True' : 'False') + ', State=' + (d.state ?? 'Default')));
    if (d.required) __setProps(child(i, 'Field Label'), { Required: true });
    (d.names3 ?? []).forEach((n, k) => __setProps(i, { ['Name ' + (k + 1)]: n }));
    (d.parts ?? []).forEach((p, k) => __setProps(child(i, 'Fields/Part ' + (k + 1) + '/Text Field'), p));
    if (d.bad) __setProps(child(i, 'Support Text'), { State: 'Invalid' });
    if (d.bad ?? d.support) __setProps(child(i, 'Support Text'), { Text: d.bad ?? d.support });
  };
  for (const canvas of (await figma.getNodeByIdAsync(exampleId)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    for (const row of rows) {
      const r = fill(canvas, __al('Row', 'HORIZONTAL', 'Dimension/Space/600'));
      for (const column of row) { const c = fill(r, __al('Column', 'VERTICAL', 'Dimension/Space/600')); for (const d of column) field(c, d); }
    }
    const r = __al('Phones', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r);
    for (const m of phones) {
      const p = __al('Phone', 'VERTICAL', 'Dimension/Space/600'); r.appendChild(p); p.resize(320, p.height); p.counterAxisSizingMode = 'FIXED'; p.primaryAxisSizingMode = 'AUTO';
      p.fills = [__paint('Elevation/Surface/Default')]; p.strokes = [__paint('Color/Border/Subtle')]; p.strokeAlign = 'INSIDE'; __pad(p, 'Dimension/Space/400'); __radius(p, 'Dimension/Radius/400');
      const t = figma.createText(); t.name = 'Page Title'; t.textStyleId = styles['Font/Heading/MD'].id; t.characters = m.title; t.fills = [__paint('Color/Text/Default')]; p.appendChild(t);
      const line = ([label, value]) => { const i = fill(p, __variantInstance(sets['Text Field'], 'Size=Medium, Shape=Rounded, Filled=True, State=Default', { Value: value })); __setProps(child(i, 'Field Label'), { Label: label }); __setProps(i, { 'Show Support Text': false }); };
      line(m.fields[0]); field(p, m.date); line(m.fields[1]);
    }
  }
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});\nawait dateFieldExample(out.example, ${JSON.stringify(ROWS)}, ${JSON.stringify(PHONES)});\nreturn out;`);
