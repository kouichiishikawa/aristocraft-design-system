// Prints the `use_figma` script that lays out the Text Field page with the component page template v3 (figma/lib/page.js).
//   node figma/text-field-doc-stage.js → use_figma   (run field-parts-stage.js and text-field-stage.js first)
// Field Label and Support Text are building blocks without a page of their own, so their masters live in Parts.
// Re-run after editing SPEC; the previous frame is kept as "Text Field (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { FIELD_EXAMPLE_LIB } from './lib/field-example.js';

const STATES = ['Default', 'Hovered', 'Focused', 'Invalid', 'Disabled', 'Read Only'];
const f = (label, more = {}, { size = 'Medium', shape = 'Rounded', filled = true, state = 'Default' } = {}) => ({ set: 'Text Field', variant: `Size=${size}, Shape=${shape}, Filled=${filled ? 'True' : 'False'}, State=${state}`, ...more, label: { Label: label, ...more.label } });
const button = (label, shape) => ({ slots: { After: [{ button: label, variant: `Variant=Primary, Size=Small, Shape=${shape}, Selected=False, State=Default` }] }, tight: 'Right' });
const SPEC = {
  page: 'Text Field', set: 'Text Field', width: 1856,
  header: {
    status: 'Ready', title: 'Text Field', updated: '2026-12-26', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-textfield--states',
    summary: '1行の入力欄。ラベルは必ず付ける。フォームはRounded、検索のように単独で置く欄はPill。左右のスロットに、アイコン・単位・ボタンを置ける。長い文を書く欄にはText Areaを使う。',
  },
  example: { description: '上から、フォーム（左）とスロットの例（右）、Pillの例、大きさ、状態。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全72 variant（Size 3 × Shape 2 × Filled 2 × State 6）。フォームはRounded、検索のように単独で置く欄はPill。Focusedは枠そのものが2pxになり、文字の位置は動かない。エラーのある欄に入力している間は、枠をFocusedにして赤い文を残す。',
    grid: { cols: STATES, groups: ['Medium', 'Small', 'Large'], sub: ['Rounded · Empty', 'Rounded · Filled', 'Pill · Empty', 'Pill · Filled'].map((s) => [s, 96]), colW: 264, rowH: 136, pad: 32, groupStride: 4 * 136 },
  },
  parts: [],
};
const ROWS = [
  [
    [
      { note: '* は必須の項目' },
      f('お名前', { props: { Value: '山田 花子', 'Show Support Text': false }, label: { Required: true } }),
      f('メールアドレス', { props: { Value: 'hanako.example.com' }, label: { Required: true }, support: { Text: '「@」を含むメールアドレスを入力してください。' } }, { state: 'Invalid' }),
      f('会社名', { props: { Placeholder: '個人の場合は空欄で構いません', 'Show Support Text': false } }, { filled: false }),
    ],
    [
      f('サイトのURL', { props: { Value: 'example.com', 'Show Before': true, 'Show Support Text': false }, slots: { Before: [{ text: 'https://' }] } }),
      f('予算', { props: { Value: '80', 'Show After': true }, slots: { After: [{ text: '万円' }] }, support: { Text: 'おおよそで構いません。' } }),
      f('件名', { props: { Value: 'サイトの制作について' }, support: { Text: '短くて構いません。', 'Show Count': true, Count: '10 / 40' } }),
      f('招待する人', { props: { 'Show After': true, 'Show Support Text': false }, ...button('招待', 'Rounded') }, { filled: false }),
    ],
  ],
  [
    [f('作品を探す', { props: { Value: 'ブランド', 'Show Before': true, 'Clear Button': true, 'Show Support Text': false } }, { shape: 'Pill' })],
    [f('お知らせを受け取る', { props: { 'Show After': true, 'Show Support Text': false }, ...button('登録', 'Pill') }, { shape: 'Pill', filled: false })],
  ],
  ['Small', 'Medium', 'Large'].map((size) => ['Rounded', 'Pill'].map((shape) => f(shape === 'Pill' ? `${size} · Pill` : size, { props: { 'Show Before': true, 'Show Support Text': false } }, { size, shape, filled: false }))),
  [0, 1, 2].map((c) => [STATES[c], STATES[c + 3]].map((state) => f(state, {}, { state }))),
];
const PARTS = String.raw`
async function fieldParts(docId, { 'Field Label': label, 'Support Text': support }) {
  const page = figma.root.children.find((p) => p.name === 'Text Field'), doc = await __docIndex(); await figma.setCurrentPageAsync(page);
  const ps = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(docId)).appendChild(ps);
  ps.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: '入力欄を組み立てるための部品。単体では使わない。Text Areaと、このあと作るSelect・Checkbox・Radioでも同じものを使う。' }));
  const cap = (t) => __instance(doc, '_Doc/Caption', null, { Text: t });
  const row = __al('Items', 'HORIZONTAL', 'Dimension/Space/1000'); ps.appendChild(row);
  const col = (name, node) => { const c = __al(name, 'VERTICAL', 'Dimension/Space/300'); row.appendChild(c); c.appendChild(cap(name)); c.appendChild(node); };
  col('Field Label', label); col('Field Label · Required', __setProps(label.createInstance(), { Required: true }));
  support.children.forEach((c, i) => { c.x = i * 264; c.y = 0; }); support.resizeWithoutConstraints(504, 24);
  col('Support Text · Default / Invalid', support); col('Support Text · Count', __variantInstance(support, 'State=Default', { 'Show Count': true }));
  return ps.id;
}`;
// The parts are looked up first, also by their "(old)" names, so that two candidates stop the script before the page is made.
process.stdout.write(`${PAGE_LIB}\n${FIELD_EXAMPLE_LIB}\n${PARTS}\nconst parts = await __resolveSets(new Set(['Field Label', 'Support Text']));\nconst out =await buildComponentPage(${JSON.stringify(SPEC)});\nout.made = await fieldExample(out.example, ${JSON.stringify(ROWS)}, 'Text Field');\nout.partsId = await fieldParts(out.doc, parts);\nreturn out;`);
