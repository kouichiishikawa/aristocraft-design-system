// Prints the `use_figma` script that builds `Field Label` and `Support Text` on the "Text Field" page.
//   node figma/field-parts-stage.js [--check] → use_figma   (run icons-stage.js first, text-field-stage.js after)
// They are the shared parts of every form field (Text Field, Text Area; later Select, Checkbox, Radio).
// What exists is updated in place; --check only lists the differences (lib/field.js).
import { fieldLib } from './lib/field.js';

process.stdout.write(String.raw`${fieldLib()}
const icon = await loadIcons(['Icon/Circle Alert']);
// Field Label: the mark is an element that is there or not → boolean, no variants (docs/components/README.md §2.1)
out.label = await buildField({
  page: 'Text Field', name: 'Field Label', x: 0, y: -400, isSet: false,
  description: '入力欄のラベル。必須の項目は Required をオンにして赤い * を付ける。フォームの初めに「* は必須の項目」「* Required field」の1行を置く。* は読み上げず、必須であることは欄が伝える。',
  items: [{ name: 'Field Label', layers: ['Label', 'Required'] }],
  create: () => {
    const c = component('HORIZONTAL'); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    c.appendChild(text('Label', 'Font/Label/MD', 'メールアドレス', 'Color/Text/Default')); c.appendChild(text('Required', 'Font/Label/MD', '*', 'Color/Text/Status/Error'));
    return c;
  },
  update: (c) => {
    bind(c, { itemSpacing: 'Dimension/Space/050' });
    for (const [n, ink] of [['Label', 'Color/Text/Default'], ['Required', 'Color/Text/Status/Error']]) { put(layer(c, n), 'textStyleId', styles['Font/Label/MD'].id); color(layer(c, n), 'fills', ink); }
  },
  links: [['Required', 'Required', 'visible', false], ['Label', 'Label', 'characters', 'メールアドレス']],
});
// Support Text: the colour and the icon change → State
out.support = await buildField({
  page: 'Text Field', name: 'Support Text', x: 0, y: -300, isSet: true,
  description: '入力欄の下の文。左に説明かエラー、右端に文字数。エラーが出たら説明と入れ替えるので、直すのに要ることはエラーの文に書く。文字数は上限のある欄だけで出す。',
  items: ['Default', 'Invalid'].map((state, i) => ({ name: 'State=' + state, bad: state === 'Invalid', x: i * 264, y: 0, layers: ['Message/Support', 'Count'] })),
  create: ({ bad }) => {
    const c = component('HORIZONTAL'), m = auto('Message', 'HORIZONTAL', 'Dimension/Space/100'); c.appendChild(m); m.layoutSizingHorizontal = 'FILL';
    if (bad) { const b = auto('Icon Box', 'HORIZONTAL'); bind(b, { paddingTop: 'Dimension/Space/100' }); b.appendChild(icon('Small', 'Icon/Circle Alert', 'Icon', 'Color/Icon/Status/Error')); m.appendChild(b); }
    const t = text('Support', 'Font/Body/SM', '返信の宛先に使います。', 'Color/Text/Subtle'); m.appendChild(t); fillText(t);
    c.appendChild(text('Count', 'Font/Body/SM', '18 / 1000', 'Color/Text/Subtle'));
    return c;
  },
  update: (c, { bad }) => {
    bind(c, { itemSpacing: 'Dimension/Space/300', width: 'Dimension/Size/6000' });
    for (const [n, ink] of [['Message/Support', bad ? 'Color/Text/Status/Error' : 'Color/Text/Subtle'], ['Count', 'Color/Text/Subtle']]) { put(layer(c, n), 'textStyleId', styles['Font/Body/SM'].id); color(layer(c, n), 'fills', ink); }
  },
  links: [['Count', 'Show Count', 'visible', false], ['Message/Support', 'Text', 'characters', '返信の宛先に使います。'], ['Count', 'Count', 'characters', '18 / 1000']],
});
return report();`);
