// Prints the `use_figma` script that builds the Text Field component set on the "Text Field" page.
//   node figma/text-field-stage.js [--check] → use_figma   (run field-parts-stage.js first)
// Design: docs/components/text-field.md. Size 3 × Shape 2 × Filled 2 × State 6 = 72. Colours of the box: lib/field.js FIELD_LOOK.
// An existing set is updated in place; --check only lists the differences (lib/field.js).
import { fieldLib } from './lib/field.js';

const FULL = 'Dimension/Radius/Full';
const SPEC = {
  // default first: Figma takes the top-left variant as the default. icon = its size in the slots, shapes = [side padding, radius]
  sizes: {
    Medium: { height: 'Dimension/Size/1000', icon: 'Small', shapes: { Rounded: ['Dimension/Space/300', 'Dimension/Radius/300'], Pill: ['Dimension/Space/400', FULL] } },
    Small: { height: 'Dimension/Size/800', icon: 'Small', shapes: { Rounded: ['Dimension/Space/300', 'Dimension/Radius/200'], Pill: ['Dimension/Space/400', FULL] } },
    Large: { height: 'Dimension/Size/1200', icon: 'Medium', shapes: { Rounded: ['Dimension/Space/400', 'Dimension/Radius/300'], Pill: ['Dimension/Space/500', FULL] } },
  },
  grid: { colW: 264, rowH: 136, pad: 32 }, // the same numbers as in text-field-doc-stage.js
  placeholder: 'name@example.com', value: 'hello@example.com', error: '入力内容を確かめてください。',
  slot: 'アイコン・文字・Button・Icon Buttonなどを置ける。Buttonを置いたら、その側のFieldの余白を4（Dimension/Space/100）にし、欄より1段小さい大きさを使う（Medium 40にはSmall 32、Large 48にはMedium 40）。Small 32の欄にはボタンを置かない。ShapeがPillの欄には、PillのButtonかCircleのIcon Buttonを置く。',
  description: '1行の入力欄。Size Small 32 · Medium 40 · Large 48。Shape は Rounded（既定。縦に並ぶフォーム）と Pill（両端が半円。検索やメール登録のように単独で置く欄）。枠は薄い線だけで、Focusedは枠そのものが2pxの黒と白になる（外にFocus Ringは出さない）。ラベルは必須で、見た目で隠しても読み上げには残す。Before と After はスロットで、中身を差し替えられる。Clear Button は入力があるときだけ出る。エラーは下の説明と入れ替わる。幅は親いっぱい。実装: <TextField label size shape description error required clearable before after maxLength showCount disabled readOnly>',
};
const script = String.raw`${fieldLib()}
const SPEC = __SPEC__, G = SPEC.grid;
const icon = await loadIcons(['Icon/Search', 'Icon/Info', 'Icon/X']);
const preferredValues = [];
for (const n of ['Icon', 'Icon Button', 'Button']) preferredValues.push({ type: 'COMPONENT_SET', key: (await main(n === 'Icon' ? 'Icons' : n, n)).key });
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text');
const rows = Object.entries(SPEC.sizes).flatMap(([size, s]) => Object.entries(s.shapes).flatMap(([shape, [pad, radius]]) => [false, true].map((filled) => ({ ...s, size, shape, pad, radius, filled }))));
const items = rows.flatMap((row, r) => STATES.map((state, ci) => ({
  ...row, state, x: G.pad + ci * G.colW, y: G.pad + r * G.rowH, value: row.filled ? 'Value' : 'Placeholder', clear: row.filled && state !== 'Disabled' && state !== 'Read Only',
  name: 'Size=' + row.size + ', Shape=' + row.shape + ', Filled=' + (row.filled ? 'True' : 'False') + ', State=' + state,
})));
for (const i of items) i.layers = ['Field Label', 'Field/Before', 'Field/' + i.value, ...(i.clear ? ['Field/Clear Button'] : []), 'Field/After', 'Support Text'];
out.set = await buildField({
  page: 'Text Field', name: 'Text Field', x: 0, y: 0, isSet: true, description: SPEC.description, items, size: [G.pad * 2 + STATES.length * G.colW, G.pad * 2 + rows.length * G.rowH],
  create: (i) => {
    const c = component('VERTICAL'); exposed(c, label.createInstance(), 'Field Label');
    const f = auto('Field', 'HORIZONTAL'); c.appendChild(f); f.counterAxisAlignItems = 'CENTER'; f.layoutSizingHorizontal = 'FILL'; f.layoutSizingVertical = 'FIXED';
    const ink = i.state === 'Disabled' ? 'Color/Icon/Disabled' : 'Color/Icon/Subtle';
    slot(c, f, 'Before').appendChild(icon(i.icon, 'Icon/Search', 'Icon', ink));
    const t = text(i.value, 'Font/Body/MD', i.filled ? SPEC.value : SPEC.placeholder, valueColor(i.state, i.filled)); f.appendChild(t); fillText(t); t.textTruncation = 'ENDING'; t.maxLines = 1;
    if (i.clear) f.appendChild(icon(i.icon, 'Icon/X', 'Clear Button', 'Color/Icon/Subtle'));
    slot(c, f, 'After').appendChild(icon(i.icon, 'Icon/Info', 'Icon', ink));
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150', width: 'Dimension/Size/6000' });
    const f = layer(c, 'Field'); bind(f, { itemSpacing: 'Dimension/Space/200', height: i.height, paddingLeft: i.pad, paddingRight: i.pad }); dress(f, i.state, i.radius, i.shape === 'Pill');
    for (const n of ['Before', 'After']) bind(layer(f, n), { itemSpacing: 'Dimension/Space/100' });
    const t = layer(f, i.value); put(t, 'textStyleId', styles['Font/Body/MD'].id); color(t, 'fills', valueColor(i.state, i.filled));
    if (i.state === 'Invalid') props(layer(c, 'Support Text'), { Text: SPEC.error });
  },
  links: [
    ['Field Label', 'Show Label', 'visible', true], ['Field/Before', 'Show Before', 'visible', false], ['Field/After', 'Show After', 'visible', false],
    ['Field/Clear Button', 'Clear Button', 'visible', false], ['Support Text', 'Show Support Text', 'visible', true],
    ['Field/Placeholder', 'Placeholder', 'characters', SPEC.placeholder], ['Field/Value', 'Value', 'characters', SPEC.value],
  ],
  slot: { description: SPEC.slot, preferredValues },
});
return report();`;
process.stdout.write(script.replace('__SPEC__', () => JSON.stringify(SPEC)));
