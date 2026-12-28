// Prints the `use_figma` script that lays out the Tooltip page with the component page template v3 (figma/lib/page.js).
//   node figma/tooltip-doc-stage.js → use_figma   (run tooltip-stage.js first)
// A tooltip is shown next to the thing it names, which page.js rows cannot express: ROWS.
// Re-run after editing; the previous frame is kept as "Tooltip (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';

const SPEC = {
  page: 'Tooltip', set: 'Tooltip', width: 1232,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-tooltip--default',
    status: 'Ready', title: 'Tooltip', updated: '2026-12-28',
    summary: 'マウスを乗せたときと、キーボードで選んだときに出る短い説明。アイコンだけのボタンの名前や、短い補足に使う。タッチでは出ない。',
  },
  example: { description: '上から、アイコンだけのボタンの名前（右の1つはキーボードで選んだとき）、出す場所、文字のあるボタンの補足、240pxでの折り返し。LightとDarkは同じ構成で、色はページと逆になる。', rows: [] },
  components: {
    description: '部品は1つ。矢印が無いので、出す場所ごとの種類は持たない。相手との間は8px。幅は文字に合わせて伸び、240pxを超えると折り返す。',
    grid: { cols: ['Default'], groups: ['Tooltip'], sub: [[null, 24]], colW: 240, rowH: 24, pad: 0, groupStride: 0 },
  },
};
// { tip, side, caption?, on: [icon button, …] (the tooltip is at the middle one) | button: label }
const ib = (glyph, state = 'Default', variant = 'Tertiary', shape = 'Rounded') => ({ glyph, variant: `Variant=${variant}, Size=Medium, Shape=${shape}, Selected=False, State=${state}` });
const side = (name, caption) => ({ tip: '共有する', side: name, caption, on: [ib('Icon/Share 2', 'Hovered')] });
const ROWS = [
  [{ tip: '再生する', on: [ib('Icon/Play', 'Hovered', 'Default', 'Circle')] }, { tip: '次の曲', on: [ib('Icon/Skip Back'), ib('Icon/Skip Forward', 'Hovered'), ib('Icon/Volume 2')] }, { tip: '閉じる', on: [ib('Icon/X', 'Focused')] }],
  [side('Top', '上（はじめの設定）'), side('Right', '右'), side('Bottom', '下'), side('Left', '左')],
  [{ tip: 'PDF、2.4MB', button: '資料をダウンロード' }, { tip: 'この作品の音を、ページの下のプレーヤーで続けて流します。', on: [ib('Icon/Headphones', 'Hovered')] }],
];
const DOC = String.raw`
async function tooltipExample(out, ROWS) {
  const P = figma.root.children.find((p) => p.name === 'Tooltip'), styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/SM', 'Font/Label/MD']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const glyphs = [...new Set(ROWS.flat().flatMap((e) => (e.on ?? []).map((b) => b.glyph)))];
  const sets = await __resolveSets(new Set(['Tooltip', 'Icon Button', 'Button', ...glyphs])), doc = await __docIndex(); await figma.setCurrentPageAsync(P);
  const iconButton = (b) => { const i = __variantInstance(sets['Icon Button'], b.variant); __setProps(i.children.find((n) => n.name === 'Icon'), { Glyph: sets[b.glyph].id }); return i; };
  const make = (e) => {
    const s = e.side ?? 'Top', across = s === 'Left' || s === 'Right';
    const box = __al('Tooltip ' + s, across ? 'HORIZONTAL' : 'VERTICAL', 'Dimension/Space/200'); box.counterAxisAlignItems = 'CENTER';
    const target = __al('Target', 'HORIZONTAL', 'Dimension/Space/100');
    for (const n of e.button ? [__variantInstance(sets.Button, 'Variant=Secondary, Size=Medium, Shape=Rounded, Selected=False, State=Hovered', { Label: e.button })] : e.on.map(iconButton)) target.appendChild(n);
    const tip = __setProps(sets.Tooltip.createInstance(), { Label: e.tip });
    for (const n of s === 'Top' || s === 'Left' ? [tip, target] : [target, tip]) box.appendChild(n);
    if (!e.caption) return box;
    const c = __al('Side', 'VERTICAL', 'Dimension/Space/300'); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: e.caption })); c.appendChild(box); return c;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) { canvas.setBoundVariable('itemSpacing', __v('Dimension/Space/1000')); for (const row of ROWS) {
    const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); r.counterAxisAlignItems = row[0].caption ? 'MIN' : 'MAX'; canvas.appendChild(r);
    for (const e of row) r.appendChild(make(e));
  } }
  return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn tooltipExample(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)});`);
