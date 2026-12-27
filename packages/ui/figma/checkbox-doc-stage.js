// Prints the `use_figma` script that lays out the Checkbox page (template v3).
//   node figma/checkbox-doc-stage.js → use_figma   (run checkbox-stage.js control, option and group first)
// Re-run after editing; the previous frame is kept as "Checkbox (old)", and the components move to the new one.
import { choicePage } from './lib/choice-doc.js';

const services = [{ label: 'ロゴ・ブランド', checked: 'On' }, { label: 'Webサイト', checked: 'On' }, { label: 'デザインシステム' }];
const small = [{ label: 'ブランド', checked: 'On' }, { label: 'Web' }, { label: 'アプリ' }, { label: '印刷物' }];
process.stdout.write(choicePage('Checkbox', {
  header: { status: 'Ready', title: 'Checkbox', updated: '2026-12-27', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-checkbox--states', summary: 'いくつでも選べる項目と、同意の1つだけの項目。2つ以上並べるときはCheckbox Groupに入れ、まとまりの名前を付ける。1つだけ選ぶときはRadioを使う。' },
  example: '上から、縦に並べたまとまりと同意の1つ、横に並べた小さい大きさとエラー、箱だけの部品の全状態。LightとDarkは同じ構成。',
  components: '全42 variant（Size 2 × Checked 3 × State 7）。値や状態が変わっても、文字の位置と行の高さは動かない。選んだあとのInvalidは、青のまま外に赤い線を足す。',
  group: 'Field Label、選択肢を入れるスロット、Support Textでできている。縦が基本で、短い項目が少ないときは横にも並べられる。エラーが出たら、下の説明と入れ替える。',
  parts: '箱だけの部品。文字付きのCheckboxと、このあと作るSelectの選択肢で同じものを使う。',
}, [
  [
    [{ group: 'お手伝いできること', required: true, support: 'いくつでも選べます。', options: services }],
    [
      { label: 'プライバシーポリシーに同意する', link: 'プライバシーポリシー', required: true, checked: 'On' },
      { label: 'プライバシーポリシーに同意する', link: 'プライバシーポリシー', required: true, state: 'Invalid', support: '送信するには同意が必要です。' },
      { label: 'お知らせのメールを受け取る', support: '月に1回ほど届きます。いつでも止められます。' },
    ],
  ],
  [
    [{ group: '作品をしぼり込む', size: 'Small', orientation: 'Horizontal', options: small }],
    [{ group: 'お手伝いできること', required: true, state: 'Invalid', support: '1つ以上選んでください。', options: services.map(({ label }) => ({ label })) }],
  ],
  [[{ states: true }], [{ group: '受け取る通知', options: [{ label: 'すべて選ぶ', checked: 'Mixed' }, { label: '新しい作品', checked: 'On' }, { label: 'イベントの案内。東京と大阪で開く展示や、オンラインの勉強会の日程が決まったときに送ります。' }] }]],
]));
