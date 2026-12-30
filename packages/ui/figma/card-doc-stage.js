// Prints the `use_figma` script that lays out the Card page with the component page template v3 (figma/lib/page.js).
//   node figma/card-doc-stage.js → use_figma   (run card-stage.js first)
// Re-run after editing; the previous frame is kept as "Card (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { CARD_EXAMPLE_LIB } from './lib/card-example.js';
import { VARIANTS, PICTURES, COL, ROW, PAD } from './card-spec.js';

const SPEC = {
  page: 'Card', set: 'Card', width: 2160,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-card--variants',
    status: 'Ready', title: 'Card', updated: '2026-12-30',
    summary: '作品や音楽を並べるカード。画像・中身・下の段は、部品を外さずに入れ替えられる。背景が画像のカードには、白に近い画像を使わない。使うなら暗めに直してから入れる。',
  },
  example: { description: '上から、作品の3つの見た目、背景が画像のカード、音楽と題名だけと長い文、幅が広いときと狭いとき。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '見た目は4つ。はじめは枠なし（Plain）。幅が480px以上のときは横に並ぶ（Horizontal）。HoveredとFocusedは、リンクのあるカードだけで使う。',
    grid: { cols: ['Default', 'Hovered', 'Focused', '横（Horizontal）'], groups: VARIANTS, sub: [['', 340]], colW: COL, rowH: ROW, pad: PAD, groupStride: ROW },
  },
};
const v = (variant, orientation = 'Vertical') => `Variant=${variant}, Orientation=${orientation}, State=Default`;
const works = (year, ...tags) => [{ note: year }, ...tags.map((tag) => ({ tag }))];
const play = [{ note: '3分42秒', fill: true }, { button: 'Icon/Play' }];
const top = [{ avatar: 'M' }, { name: 'Mika Sato', fill: true }, { button: 'Icon/Heart' }];
const LONG = '3日間の出演者と時間割を、スマホで見やすくまとめた。出演者の名前、時間、会場のどれからでも探せて、気になる出演を保存しておける。電波が弱い場所でも、一度開いた時間割は見られる。';
const ROWS = [
  [{ caption: '枠なし（Plain）', variant: v('Plain'), picture: 'festival', title: '音楽フェスのサイト', text: '3日間の出演者と時間割を、スマホで見やすくまとめた。', footer: works('2026年', 'Web', '音楽') },
    { caption: '枠線（Outlined）', variant: v('Outlined'), picture: 'plants', title: '植物図鑑のアプリ', text: '写真から名前を調べて、育て方を記録できる。', footer: works('2025年', 'アプリ') },
    { caption: '影（Elevated）', variant: v('Elevated'), picture: 'print', title: 'A small print shop', text: 'A shop for posters and zines, in two languages.', footer: works('2025年', 'Web', 'ブランド') }],
  [{ caption: '背景が画像（Cover）', variant: v('Cover'), picture: 'city', title: '街の明かりの地図', text: '夜の街を、明るさで歩いてみる地図。', footer: works('2026年', 'Web') },
    { caption: '上のスロットを使う', variant: v('Cover'), picture: 'city', title: '夕方の街', footer: works('2026年', 'イラスト'), top },
    { caption: '長い文', variant: v('Cover'), picture: 'city', title: '音楽フェスのサイトと、当日に使う時間割のアプリ', text: LONG, footer: works('2026年', 'Web', 'アプリ', '音楽') }],
  [{ caption: '音楽（ボタンあり、リンクなし）', variant: v('Elevated'), picture: 'record', title: '夜の散歩', text: 'ピアノと環境音の小さな曲。', footer: play },
    { caption: '題名だけ', variant: v('Outlined'), picture: 'plants', title: '植物図鑑のアプリ' },
    { caption: '長い文', variant: v('Plain'), picture: 'festival', title: '音楽フェスのサイトと、当日に使う時間割のアプリ', text: LONG, footer: works('2026年', 'Web', 'アプリ', '音楽') }],
  [{ caption: '広い幅（640）', w: 640, variant: v('Outlined', 'Horizontal'), picture: 'record', title: '夜の散歩', text: 'ピアノと環境音の小さな曲。', footer: play },
    { caption: '狭い幅（240）', w: 240, variant: v('Outlined'), picture: 'record', title: '夜の散歩', text: 'ピアノと環境音の小さな曲。', footer: play }],
  [{ caption: '広い幅（640）', w: 640, variant: v('Cover', 'Horizontal'), picture: 'city', title: '夕方の街', text: '仕事帰りに見た空の色を残した。', footer: works('2026年', 'イラスト'), top },
    { caption: '狭い幅（240）', w: 240, variant: v('Cover'), picture: 'city', title: '夕方の街', footer: works('2026年', 'イラスト'), top }],
];
process.stdout.write(`${PAGE_LIB}\n${CARD_EXAMPLE_LIB}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});\nreturn cardExample(out, ${JSON.stringify(ROWS)}, ${JSON.stringify(PICTURES)});`);
