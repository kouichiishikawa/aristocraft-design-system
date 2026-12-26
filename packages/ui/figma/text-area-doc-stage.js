// Prints the `use_figma` script that lays out the Text Area page with the component page template v3 (figma/lib/page.js).
//   node figma/text-area-doc-stage.js → use_figma   (run text-area-stage.js first)
// Re-run after editing SPEC; the previous frame is kept as "Text Area (old)", and the set moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { FIELD_EXAMPLE_LIB } from './lib/field-example.js';

const STATES = ['Default', 'Hovered', 'Focused', 'Invalid', 'Disabled', 'Read Only'];
const a = (label, more = {}, { shape = 'Rounded', filled = true, state = 'Default' } = {}) => ({ set: 'Text Area', variant: `Shape=${shape}, Filled=${filled ? 'True' : 'False'}, State=${state}`, ...more, label: { Label: label, ...more.label } });
// The input of a chat: Pill, starts at one line, buttons below the text
const REST = 'Selected=False, State=Default';
const BOTTOM = [{ iconButton: 'Icon/Plus', variant: `Variant=Tertiary, Size=Small, Shape=Circle, ${REST}` }, { button: '送信', variant: `Variant=Primary, Size=Small, Shape=Pill, ${REST}` }];
const chat = (props, look, slots = {}) => a('質問', { props: { ...props, 'Min 3 Rows': false, 'Show Label': false, 'Show Support Text': false, 'Show Bottom': true }, slots: { ...slots, Bottom: BOTTOM } }, { shape: 'Pill', ...look });
const card = (name, meta) => ({ card: name, meta, radius: 'Dimension/Radius/400' }); // 24 - 8
const SPEC = {
  page: 'Text Area', set: 'Text Area', width: 1856,
  header: {
    status: 'Ready', title: 'Text Area', updated: '2026-12-26', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-textarea--states',
    summary: '複数行の入力欄。3行から始まり、書いた分だけ伸びる。フォームはRounded、チャットの入力欄はPillで、1行から始められる。上下のスロットに、添付のカードや送信ボタンを置ける。',
  },
  example: { description: '上から、Contactの相談内容（左）とチャットの入力欄（右）、状態。チャットはPillで、1行から始まり、書いた分だけ伸びる。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全24 variant（Shape 2 × Filled 2 × State 6）。大きさは1つ。フォームはRounded、チャットの入力欄はPill。Pillの角丸は24で、行が増えても変わらない。枠・地・文字の色はText Fieldと同じ。',
    grid: { cols: STATES, groups: ['Rounded', 'Pill'], sub: [['Empty', 152], ['Filled', 152]], colW: 264, rowH: 184, pad: 32, groupStride: 2 * 184 },
  },
  parts: [],
};
const ROWS = [
  [
    [
      { note: '* は必須の項目' },
      a('ご相談の内容', { label: { Required: true }, support: { 'Show Count': true, Count: '32 / 1000' } }),
      a('ご相談の内容', { label: { Required: true }, support: { Text: '目的を1行だけでも書いてください。' } }, { filled: false, state: 'Invalid' }),
    ],
    [
      chat({ Placeholder: '作品や進め方について質問できます。' }, { filled: false }),
      chat({ Value: 'この資料に近い作品を教えてください。', 'Show Top': true }, { state: 'Focused' }, { Top: [card('提案依頼書.pdf', '1.2 MB'), card('参考資料.pdf', '860 KB')] }),
      chat({ Value: '小さな会社のサイトを作り直したいです。日本語と英語の両方で公開する予定で、公開したあとは自分たちで更新したいと考えています。どのくらいの期間がかかりますか。' }),
    ],
  ],
  [0, 1, 2].map((c) => [STATES[c], STATES[c + 3]].map((state) => a(state, {}, { state }))),
];
process.stdout.write(`${PAGE_LIB}\n${FIELD_EXAMPLE_LIB}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});\nout.made = await fieldExample(out.example, ${JSON.stringify(ROWS)}, 'Text Area');\nreturn out;`);
