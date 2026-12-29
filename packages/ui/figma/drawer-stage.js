// Prints the `use_figma` script that builds "Drawer" on its own page: Side 2 (Bottom, Right) × Layout 3.
//   node figma/drawer-stage.js → use_figma
// Only the corners away from the edge of the screen are round. An existing set is updated in place (lib/field.js); `--check` only lists.
import { fieldLib } from './lib/field.js';
import { OVERLAY_LIB } from './lib/overlay.js';

const COL = 592, HEIGHT = 480, R = 'Dimension/Radius/600', NONE = 'Dimension/Radius/None';
const SIDES = {
  Bottom: { y: 32, handle: true, w: { Narrow: 375, Wide: 560, Stacked: 375 }, radius: { topLeftRadius: R, topRightRadius: R, bottomLeftRadius: NONE, bottomRightRadius: NONE } },
  Right: { y: 368, h: HEIGHT, w: { Narrow: 319, Wide: 400, Stacked: 319 }, radius: { topLeftRadius: R, topRightRadius: NONE, bottomLeftRadius: R, bottomRightRadius: NONE } },
};
export const ITEMS = Object.entries(SIDES).flatMap(([side, { w, ...rest }]) => ['Narrow', 'Wide', 'Stacked'].map((layout, n) => ({
  ...rest, name: `Side=${side}, Layout=${layout}`, x: 32 + n * COL, w: w[layout], layout, close: true, pad: 'Dimension/Space/600',
  title: '題名', body: 'ここに中身を入れます。メニューや入力欄も入れられます。', actions: [['Default', 'キャンセル'], ['Primary', '保存する']],
})));
const description = 'ページの端から出る面。中身とボタンはスロットなので、部品を外さずに入れ替えられる。Bottomは中身の高さまで（画面の88%まで）で、上の短い線は払って閉じられる印。Rightは幅400で、スマホでは左に56pxを残す。×は必ず付く。LayoutはWide（ボタンを右寄せ）、Narrow（スマホ。同じ幅で2つ）、Stacked（入らないときに縦）。中身が長いときは面の高さを決めてBodyの縦を「コンテナに合わせる」にすると、中身だけが縮む。隠れている側はShow Top Line / Show Bottom Lineで線を出す。実装: <Drawer title side actions>';
process.stdout.write(`${fieldLib()}${OVERLAY_LIB}
await buildOverlay({ page: 'Drawer', name: 'Drawer', size: [${32 + COL * 3}, ${368 + HEIGHT + 32}], description: ${JSON.stringify(description)}, items: ${JSON.stringify(ITEMS)} });
return report();`);
