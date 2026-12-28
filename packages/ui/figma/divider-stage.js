// Prints the `use_figma` script of the "Divider" page: Orientation 2.
//   node figma/divider-stage.js → use_figma, then divider-doc-stage.js
// The component itself is the line: its fill is the color and its short side is the width of the line. No padding, so the
// space around it belongs to the layout it is put in. An existing set is updated in place (lib/field.js); `--check` only
// lists differences.
import { fieldLib } from './lib/field.js';

process.stdout.write(`${fieldLib()}${String.raw`
const LONG = { Horizontal: [240, 1], Vertical: [1, 40] }; // the length when dropped on the canvas; the place it is put in decides the real one
await buildField({ page: 'Divider', name: 'Divider', x: 0, y: 0, isSet: true, size: [400, 104],
  items: Object.keys(LONG).map((o, i) => ({ o, name: 'Orientation=' + o, x: 32 + i * 272, y: o === 'Horizontal' ? 52 : 32, layers: [] })), links: [],
  description: '内容を分ける線。Horizontalは上下、Verticalは左右を分ける。余白は持たないので、置く側の間隔（Auto LayoutのGap）で空ける。長さは、置いた所でFillにして決める。余白だけで分かれて見えるときは使わない。中に文字は入れない。実装: <Divider orientation role>',
  create(i) { const c = figma.createComponent(); c.strokes = []; c.resize(...LONG[i.o]); return c; },
  update(c, i) { color(c, 'fills', 'Color/Border/Subtle'); bind(c, { [i.o === 'Horizontal' ? 'height' : 'width']: 'Border/Width/Default' }); } });
return report();`}`);
