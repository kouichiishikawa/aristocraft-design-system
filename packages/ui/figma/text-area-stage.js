// Prints the `use_figma` script that builds the Text Area component set on the "Text Area" page.
//   node figma/text-area-stage.js [--check] → use_figma   (run field-parts-stage.js first)
// Design: docs/components/text-area.md. Shape 2 × Filled 2 × State 6 = 24, one size.
// An existing set is updated in place; --check only lists the differences (lib/field.js).
import { fieldLib } from './lib/field.js';

const SPEC = {
  // default first. edge = padding of the slots, side = padding of the text; the last two are the shapes of the buttons in Bottom
  shapes: {
    Rounded: { radius: 'Dimension/Radius/300', edge: 'Dimension/Space/100', side: 'Dimension/Space/300', iconButton: 'Rounded', button: 'Rounded' },
    Pill: { radius: 'Dimension/Radius/600', edge: 'Dimension/Space/200', side: 'Dimension/Space/400', iconButton: 'Circle', button: 'Pill' },
  },
  grid: { colW: 264, rowH: 184, pad: 32 }, // the same numbers as in text-area-doc-stage.js
  label: 'ご相談の内容', placeholder: '目的、時期、予算など', value: 'サイトを作り直したいです。日本語と英語の両方で公開する予定です。',
  support: '決まっていることだけで構いません。', error: '内容を入力してください。',
  slot: 'Topは添付のカード、Bottomは送信ボタンなど。Roundedでは周りの余白が4（Dimension/Space/100）で、角丸8のButton（Small）やカードが外側の12とそろう。Pillでは余白が8（Dimension/Space/200）で、PillのButton（Small、角16）やCircleのIcon Buttonが外側の24とそろう。',
  description: '複数行の入力欄。大きさは1つで、3行から始まり、書いた分だけ伸びる（Min 3 Rowsをオフにすると1行から。チャットの入力欄で使う）。Shape は Rounded（既定。フォーム）と Pill（角丸24で固定。チャットの入力欄のように単独で置く欄）。枠・色・状態は Text Field と同じ。Top と Bottom はスロットで、添付のカードや送信ボタンを置ける。幅は親いっぱい。実装: <TextArea label shape minRows description error required top bottom maxLength showCount disabled readOnly>',
};
const script = String.raw`${fieldLib()}
const SPEC = __SPEC__, G = SPEC.grid;
const tag = await main('Tag', 'Tag'), iconButton = await main('Icon Button', 'Icon Button'), button = await main('Button', 'Button'), plus = (await main('Icons', 'Icon/Plus')).id;
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text');
const rows = Object.entries(SPEC.shapes).flatMap(([shape, s]) => [false, true].map((filled) => ({ ...s, shape, filled })));
const items = rows.flatMap((row, r) => STATES.map((state, ci) => ({
  ...row, state, x: G.pad + ci * G.colW, y: G.pad + r * G.rowH, value: row.filled ? 'Value' : 'Placeholder',
  name: 'Shape=' + row.shape + ', Filled=' + (row.filled ? 'True' : 'False') + ', State=' + state,
  layers: ['Field Label', 'Field/Top', 'Field/Content/' + (row.filled ? 'Value' : 'Placeholder'), 'Field/Content/3 Rows', 'Field/Bottom', 'Support Text'],
})));
out.set = await buildField({
  page: 'Text Area', name: 'Text Area', x: 0, y: 0, isSet: true, description: SPEC.description, items, size: [G.pad * 2 + STATES.length * G.colW, G.pad * 2 + rows.length * G.rowH],
  create: (i) => {
    const c = component('VERTICAL'); exposed(c, label.createInstance(), 'Field Label');
    const f = auto('Field', 'VERTICAL'); c.appendChild(f); f.layoutSizingHorizontal = 'FILL';
    slot(c, f, 'Top', true).appendChild(props(variant(tag, 'Color=Neutral, Size=Medium, State=Default').createInstance(), { Label: '資料.pdf', Remove: true }));
    const box = auto('Content', 'HORIZONTAL'); f.appendChild(box); box.layoutSizingHorizontal = 'FILL';
    const t = text(i.value, 'Font/Body/MD', i.filled ? SPEC.value : SPEC.placeholder, valueColor(i.state, i.filled)); box.appendChild(t); fillText(t);
    // Three empty lines next to the text keep the box at 3 lines. Instances turn them off with Min 3 Rows: a minHeight cannot be overridden.
    box.appendChild(text('3 Rows', 'Font/Body/MD', '\n\n', valueColor(i.state, i.filled)));
    const bottom = slot(c, f, 'Bottom', true); bottom.primaryAxisAlignItems = 'SPACE_BETWEEN';
    const rest = 'Selected=False, State=Default', add = variant(iconButton, 'Variant=Tertiary, Size=Small, Shape=' + i.iconButton + ', ' + rest).createInstance(); bottom.appendChild(add); props(add.children.find((n) => n.name === 'Icon'), { Glyph: plus });
    bottom.appendChild(props(variant(button, 'Variant=Primary, Size=Small, Shape=' + i.button + ', ' + rest).createInstance(), { Label: '送信' }));
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150', width: 'Dimension/Size/6000' });
    const f = layer(c, 'Field'); dress(f, i.state, i.radius, i.shape === 'Pill');
    for (const n of ['Top', 'Bottom']) padAll(bind(layer(f, n), { itemSpacing: 'Dimension/Space/100' }), i.edge, i.edge);
    padAll(layer(f, 'Content'), i.side, 'Dimension/Space/150');
    const t = layer(f, 'Content/' + i.value); color(t, 'fills', valueColor(i.state, i.filled));
    for (const n of [t, layer(f, 'Content/3 Rows')]) put(n, 'textStyleId', styles['Font/Body/MD'].id);
    props(layer(c, 'Field Label'), { Label: SPEC.label }); props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? SPEC.error : SPEC.support });
  },
  links: [
    ['Field Label', 'Show Label', 'visible', true], ['Field/Top', 'Show Top', 'visible', false], ['Field/Bottom', 'Show Bottom', 'visible', false], ['Support Text', 'Show Support Text', 'visible', true],
    ['Field/Content/3 Rows', 'Min 3 Rows', 'visible', true],
    ['Field/Content/Placeholder', 'Placeholder', 'characters', SPEC.placeholder], ['Field/Content/Value', 'Value', 'characters', SPEC.value],
  ],
  slot: { description: SPEC.slot },
});
return report();`;
process.stdout.write(script.replace('__SPEC__', () => JSON.stringify(SPEC)));
