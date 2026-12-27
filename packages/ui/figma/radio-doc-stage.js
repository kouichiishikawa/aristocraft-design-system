// Prints the `use_figma` script that lays out the Radio page (template v3).
//   node figma/radio-doc-stage.js → use_figma   (run radio-stage.js control, option and group first)
// Re-run after editing; the previous frame is kept as "Radio (old)", and the components move to the new one.
import { choicePage } from './lib/choice-doc.js';

const contact = ['メール', '電話', 'オンライン会議'].map((label) => ({ label }));
process.stdout.write(choicePage('Radio', {
  header: { status: 'Ready', title: 'Radio', updated: '2026-12-27', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-radiogroup--states', summary: '1つだけ選ぶ項目。必ずRadio Groupに入れ、まとまりの名前を付ける。初めの値は選んでおかない。いくつでも選べるときはCheckboxを使う。' },
  example: '上から、縦に並べたまとまりとエラー、横に並べた2つの大きさ、丸だけの部品の全状態と説明付きの選択肢。LightとDarkは同じ構成。',
  components: '全28 variant（Size 2 × Checked 2 × State 7）。値や状態が変わっても、文字の位置と行の高さは動かない。選んだあとのInvalidは、青のまま外に赤い線を足す。',
  group: 'Field Label、選択肢を入れるスロット、Support Textでできている。縦が基本で、短い項目が少ないときは横にも並べられる。エラーが出たら、下の説明と入れ替える。',
  parts: '丸だけの部品。文字付きのRadioと、このあと作るSelectの選択肢で同じものを使う。',
}, [
  [
    [{ group: 'ご希望の連絡方法', required: true, support: 'お返事に使います。', options: contact.map((o, i) => (i ? o : { ...o, checked: 'On' })) }],
    [{ group: 'ご希望の連絡方法', required: true, state: 'Invalid', support: '1つ選んでください。', options: contact }],
  ],
  [
    [{ group: 'お返事の言語', orientation: 'Horizontal', options: [{ label: '日本語', checked: 'On' }, { label: 'English' }] }],
    [{ group: '並び順', size: 'Small', orientation: 'Horizontal', options: [{ label: '新しい順', checked: 'On' }, { label: '古い順' }, { label: '名前順' }] }],
  ],
  [[{ states: true }], [{ group: '制作の進め方', options: [{ label: 'おまかせ', support: '方向をこちらで決めて、途中で2回お見せします。', checked: 'On' }, { label: '一緒に決める', support: '週に1回、画面を見ながら話し合って進めます。' }] }]],
]));
