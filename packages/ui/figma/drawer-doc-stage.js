// Prints the `use_figma` script that lays out the Drawer page with the component page template v3 (figma/lib/page.js).
//   node figma/drawer-doc-stage.js → use_figma   (run drawer-stage.js first)
// Re-run after editing; the previous frame is kept as "Drawer (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { OVERLAY_EXAMPLE_LIB } from './lib/overlay-example.js';

const SPEC = {
  page: 'Drawer', set: 'Drawer', width: 1760,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-drawer--default',
    status: 'Ready', title: 'Drawer', updated: '2026-12-29',
    summary: 'ページの端から出る面。スマホのメニュー、補助AI、条件の選択など、ページに戻る前提の操作に使う。中身とボタンは、部品を外さずに入れ替えられる。',
  },
  example: { description: '上から、スマホの下から出るメニューと補助AI、条件を選ぶ面と右から出るメニュー、パソコンの右から出る補助AI。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '出す向きは下（Bottom）と右（Right）。画面の端から8px離して浮かせる。下から出るものの上の線は、払って閉じられる印。',
    grid: { cols: ['Narrow', 'Wide', 'Stacked'], groups: ['Bottom', 'Right'], sub: [[null, 336]], colW: 592, rowH: 336, pad: 32, groupStride: 336 },
  },
};
const chat = { chat: [[false, '作品やできることについて答えます。'], [true, 'デザインシステムの仕事はありますか？'], [false, 'あります。このサイトの部品も、自分で作ったものです。']] };
const ask = [{ field: { 'Show Label': false, 'Show Support Text': false, Placeholder: '質問を入力' } }, { button: '送信', look: 'Primary', hug: true }];
const menu = { nav: ['Works', 'Music', 'About', 'Contact'] };
const ROWS = [
  [{ caption: 'メニュー（下から）', phone: true, variant: 'Side=Bottom, Layout=Narrow', title: 'メニュー', content: [menu] },
    { caption: '補助AI（下から）', phone: true, variant: 'Side=Bottom, Layout=Narrow', title: 'AIに質問する', content: [chat], actions: ask }],
  [{ caption: '条件を選ぶ', phone: true, variant: 'Side=Bottom, Layout=Narrow', title: '作品をしぼり込む', content: [{ check: 'デザインシステム', on: true }, { check: 'ブランド' }, { check: 'Webサイト', on: true }, { check: '音楽' }], actions: [{ button: '条件を外す', look: 'Default' }, { button: '12件を表示する', look: 'Primary' }] },
    { caption: 'メニュー（右から）', phone: true, variant: 'Side=Right, Layout=Narrow', title: 'メニュー', content: [menu] }],
  [{ caption: '補助AI（パソコン、右から）', variant: 'Side=Right, Layout=Wide', title: 'AIに質問する', content: [chat], actions: ask }],
];
process.stdout.write(`${PAGE_LIB}\n${OVERLAY_EXAMPLE_LIB}\nreturn overlayExample(await buildComponentPage(${JSON.stringify(SPEC)}), 'Drawer', 'Drawer', ${JSON.stringify(ROWS)});`);
