// Prints the `use_figma` script of the "Tooltip" page: one component, no variants (there is no arrow, so the side does not show).
//   node figma/tooltip-stage.js → use_figma, then tooltip-doc-stage.js
// The colors are the reverse of the page. The corner is a circular arc: at 24px high the smoothed corner of 8px does not fit
// (packages/ui/src/styles/corner.module.css). An existing component is updated in place (lib/field.js); `--check` only lists differences.
import { fieldLib } from './lib/field.js';

process.stdout.write(`${fieldLib()}${String.raw`
const STYLE = 'Font/Label/SM', INK = 'Color/Text/Inverse', RADIUS = 'Dimension/Radius/200';
await figma.loadFontAsync(styles[STYLE].fontName);
await buildField({ page: 'Tooltip', name: 'Tooltip', x: 0, y: 0, isSet: false, items: [{ name: 'Tooltip', layers: ['Label'] }],
  description: 'マウスを乗せたときと、キーボードで選んだときに出る短い説明。Icon Buttonの名前は自動で出る。タッチでは出ないので、読まないと困ることは書かない。リンクやボタンは入れない。相手との間は8px、はじめの場所は上。幅は240pxまでで、超えると折り返す。実装: <Tooltip content side>',
  create() { const c = figma.createComponent(); c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO'; c.strokes = []; c.appendChild(text('Label', STYLE, '再生', INK)); return c; },
  update(c) {
    color(c, 'fills', 'Color/Background/Neutral/Boldest'); padAll(c, 'Dimension/Space/200', 'Dimension/Space/100'); put(c, 'cornerSmoothing', 0);
    bind(c, { topLeftRadius: RADIUS, topRightRadius: RADIUS, bottomLeftRadius: RADIUS, bottomRightRadius: RADIUS, maxWidth: 'Dimension/Size/6000' });
    const t = layer(c, 'Label'); color(t, 'fills', INK); put(t, 'textStyleId', styles[STYLE].id);
    put(t, 'textAutoResize', 'HEIGHT'); put(t, 'layoutSizingHorizontal', 'FILL'); // the box still hugs a short label, and a long one wraps at the maximum
  },
  links: [['Label', 'Label', 'characters', '再生']] });
return report();`}`);
