// Prints the `use_figma` script that builds "Dialog" on its own page.
//   node figma/dialog-stage.js → use_figma
// Not every combination exists: the narrow layouts are the phone (the width is the screen less 16px on each side, so Size makes
// no difference), and a confirmation is always 400 wide. An existing set is updated in place (lib/field.js); `--check` only lists.
import { fieldLib } from './lib/field.js';
import { OVERLAY_LIB } from './lib/overlay.js';

const WIDTH = { Medium: 560, Small: 400, Large: 720 }, PHONE = 343, ROW = 280;
const radius = Object.fromEntries(['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].map((k) => [k, 'Dimension/Radius/600']));
const COPY = {
  Default: { title: '題名', body: 'ここに中身を入れます。文章のほか、入力欄や画像も入れられます。', actions: [['Default', 'キャンセル'], ['Primary', '保存する']] },
  Confirmation: { title: '題名', body: 'ここに、実行すると何が起きるかを書きます。', actions: [['Default', 'キャンセル'], ['Primary', '保存する']] },
};
export const ITEMS = [
  ['Default', 'Medium', 'Wide'], ['Default', 'Small', 'Wide'], ['Default', 'Large', 'Wide'], ['Default', 'Small', 'Narrow'], ['Default', 'Small', 'Stacked'],
  ['Confirmation', 'Small', 'Wide'], ['Confirmation', 'Small', 'Narrow'], ['Confirmation', 'Small', 'Stacked'],
].map(([kind, size, layout], n) => ({ name: `Variant=${kind}, Size=${size}, Layout=${layout}`, x: 32, y: 32 + n * ROW, w: layout === 'Wide' ? WIDTH[size] : PHONE, layout, close: kind === 'Default', pad: 'Dimension/Space/500', inset: 'Dimension/Space/200', radius, ...COPY[kind] }));
const description = 'ページの中央に出る窓。中身とボタンはスロットなので、部品を外さずに入れ替えられる。Confirmationは実行するかやめるかを選ぶ確認で、×が無い。幅は400・560・720（はじめは560、確認は400）。スマホでは左右に16pxを残し、LayoutをNarrow（ボタンを同じ幅で2つ）かStacked（入らないときに縦）にする。中身が長いときは窓の高さを決めてBodyの縦を「コンテナに合わせる」にすると、中身だけが縮む。隠れている側はShow Top Line / Show Bottom Lineで線を出す。実装: <Dialog title size actions>';
process.stdout.write(`${fieldLib()}${OVERLAY_LIB}
await buildOverlay({ page: 'Dialog', name: 'Dialog', size: [784, ${32 + ITEMS.length * ROW}], description: ${JSON.stringify(description)}, items: ${JSON.stringify(ITEMS)} });
return report();`);
