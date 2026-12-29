// Prints the `use_figma` script that lays out the Dialog page with the component page template v3 (figma/lib/page.js).
//   node figma/dialog-doc-stage.js → use_figma   (run dialog-stage.js first)
// Re-run after editing; the previous frame is kept as "Dialog (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { OVERLAY_EXAMPLE_LIB } from './lib/overlay-example.js';

const SPEC = {
  page: 'Dialog', set: 'Dialog', width: 1760,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-dialog--default',
    status: 'Ready', title: 'Dialog', updated: '2026-12-29',
    summary: 'ページの中央に出る窓。確認や短い入力など、終わるまでほかの操作を止めたいときに使う。中身とボタンは、部品を外さずに入れ替えられる。',
  },
  example: { description: '上から、パソコンでの確認と入力、スマホでの送信と削除の確認、ボタンが横に入らないときと長い文。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '幅は400・560・720。確認（Confirmation）は400で、×が無い。スマホ（Narrow・Stacked）は、左右に16pxを残した幅になる。',
    grid: { cols: [], groups: [], sub: [], colW: 0, rowH: 0, pad: 0, groupStride: 0 },
  },
};
const cancel = { button: 'キャンセル', look: 'Default' }, send = { button: '送信する', look: 'Primary' };
const confirm = (layout) => `Variant=Confirmation, Size=Small, Layout=${layout}`;
const LONG = ['このサイトでは、見やすくするために、選んだテーマと言語をブラウザーに保存します。', '保存したものは、この端末の中だけで使います。ほかの人やサービスには送りません。', 'お問い合わせで受け取った名前とメールアドレスは、返事をするためだけに使います。', '1年たったものは消します。早く消したいときは、同じフォームから知らせてください。', '内容を変えるときは、このページに日付と一緒に書きます。'];
const ROWS = [
  [{ caption: '送信の確認（パソコン）', variant: confirm('Wide'), title: 'メッセージを送信しますか？', content: [{ text: '返事は、入力したメールアドレスに届きます。' }], actions: [cancel, send] }],
  [{ caption: '入力欄を入れた窓（パソコン）', variant: 'Variant=Default, Size=Medium, Layout=Wide', title: '連絡先を編集', content: [{ field: {}, filled: true, label: 'メールアドレス' }], actions: [cancel, { button: '保存する', look: 'Primary' }] }],
  [{ caption: '送信の確認（スマホ）', phone: true, variant: confirm('Narrow'), title: 'メッセージを送信しますか？', content: [{ text: '返事は、入力したメールアドレスに届きます。' }], actions: [cancel, send] },
    { caption: '削除の確認', phone: true, variant: confirm('Narrow'), title: '「春の作品」を削除しますか？', content: [{ text: '中の画像12枚も削除されます。元に戻せません。' }], actions: [cancel, { button: '削除する', look: 'Danger' }] }],
  [{ caption: 'ボタンが横に入らないとき', phone: true, variant: confirm('Stacked'), title: 'この内容で送信しますか？', content: [{ text: '返事は、入力したメールアドレスに届きます。' }], actions: [{ button: '相談の内容を送信する', look: 'Primary' }, cancel] },
    { caption: '長い文（中身だけがスクロールする）', phone: true, h: 480, variant: 'Variant=Default, Size=Small, Layout=Narrow', title: '保存する情報について', content: LONG.map((text) => ({ text })), actions: [{ button: '閉じる', look: 'Default' }] }],
];
// The rows of the set differ in width and height, so each gets its own caption instead of the regular grid of page.js
const CAPTIONS = String.raw`
const captions = async (out) => { const doc = await __docIndex(), grid = await figma.getNodeByIdAsync(out.grid); await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Dialog'));
  const set = grid.children.find((n) => n.type === 'COMPONENT_SET');
  for (const c of set.children) { const [kind, size, layout] = c.name.split(', ').map((x) => x.split('=')[1]), box = __al('Caption', 'VERTICAL', 'Dimension/Space/100'); grid.appendChild(box); box.x = 0; box.y = set.y + c.y + 16; box.appendChild(__instance(doc, '_Doc/Caption Strong', null, { Text: kind })); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: size + ' / ' + layout })); } };`;
process.stdout.write(`${PAGE_LIB}\n${OVERLAY_EXAMPLE_LIB}\n${CAPTIONS}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});\nawait captions(out);\nreturn overlayExample(out, 'Dialog', 'Dialog', ${JSON.stringify(ROWS)});`);
