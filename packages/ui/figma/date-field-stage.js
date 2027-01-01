// Prints the `use_figma` script that creates or updates Date Field on the "Date Field" page.
//   node figma/date-field-stage.js [--check] → use_figma   (run field-parts-stage.js and text-field-stage.js first)
// Looks: docs/components/date-field.md. Re-running updates in place (lib/field.js).
// Names 2 × Size 3 × Filled 2 × State 4 = 48. Each of the three boxes is a Text Field: pointing at one and the focus are its own states.
import { fieldLib } from './lib/field.js';
import { DATE_FIELD_GRID, DATE_FIELD_STATES } from './date-field-grid.js';

const SPEC = {
  grid: DATE_FIELD_GRID, states: DATE_FIELD_STATES, sizes: ['Medium', 'Small', 'Large'],
  // the order of the parts, left to right. British English is Above with the first two names and values swapped by hand
  names: {
    Inside: { parts: [['year', '年'], ['month', '月'], ['day', '日']], label: '生年月日', help: '例: 1990年4月12日', empty: '生年月日を入力してください。', wrong: '2月30日はありません。日付を確認してください。' },
    Above: { parts: [['month', 'Month'], ['day', 'Day'], ['year', 'Year']], label: 'Date of birth', help: 'Example: April 12, 1990', empty: 'Enter your date of birth.', wrong: 'February 30 does not exist. Check the date.' },
  },
  value: { year: '1990', month: '4', day: '12' }, wrong: { year: '1990', month: '2', day: '30' },
  width: { year: 104, month: 80, day: 80 },
  description: '誕生日のような、覚えている遠い日付を、年・月・日の3つの欄で打つ。カレンダーは出ない。Size Small 32 · Medium 40 · Large 48。3つの欄はText Fieldそのもので、ラベル・説明・エラーは3つで1つ。Namesは欄の名前の場所: Inside（日本語。欄の中の右端）と Above（英語。欄の上）。イギリス英語は日が先なので、Aboveの Name 1 と Name 2、2つの欄の値を入れ替える。欄の幅は年104・月80・日80で、置いた場所が広くても変わらない。エラーは直す欄だけを赤くする（中のText FieldのStateをInvalidにする）。実装: <DateField label value min max locale size description error required disabled readOnly autoComplete>',
};
const script = String.raw`${fieldLib()}
const SPEC = __SPEC__, G = SPEC.grid, cap = (b) => (b ? 'True' : 'False');
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text'), field = await main('Text Field', 'Text Field');
const rows = Object.entries(SPEC.names).flatMap(([names, n]) => SPEC.sizes.flatMap((size) => [false, true].map((filled) => ({ ...n, names, size, filled }))));
const items = rows.flatMap((row, r) => SPEC.states.map((state, c) => ({
  ...row, state, x: G.pad + c * G.colW, y: G.pad + r * G.rowH, name: 'Names=' + row.names + ', Size=' + row.size + ', Filled=' + cap(row.filled) + ', State=' + state,
  layers: ['Field Label', ...[1, 2, 3].flatMap((k) => ['Fields/Part ' + k + '/Text Field', ...(row.names === 'Above' ? ['Fields/Part ' + k + '/Name'] : [])]), 'Support Text'],
})));
// An error is red only where it has to be corrected: every box when nothing is there, the day of February 30
const stateOf = (i, part) => (i.state === 'Invalid' && i.filled && part !== 'day' ? 'Default' : i.state);
const width = (n, w) => { if (Math.abs(n.width - w) > 0.01) write(n, 'width', () => n.resize(w, n.height)); };
out.set = await buildField({
  page: 'Date Field', name: 'Date Field', x: 0, y: 0, isSet: true, description: SPEC.description, items, size: [G.pad * 2 + SPEC.states.length * G.colW, G.pad * 2 + rows.length * G.rowH],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(312, 96); c.primaryAxisSizingMode = 'AUTO'; exposed(c, label.createInstance(), 'Field Label');
    const r = auto('Fields', 'HORIZONTAL'); c.appendChild(r);
    i.parts.forEach(([part, name], k) => {
      const p = auto('Part ' + (k + 1), 'VERTICAL'); r.appendChild(p);
      if (i.names === 'Above') p.appendChild(text('Name', 'Font/Body/SM', name, 'Color/Text/Subtle'));
      const f = exposed(p, variant(field, 'Size=' + i.size + ', Shape=Rounded, Filled=' + cap(i.filled) + ', State=' + stateOf(i, part)).createInstance(), 'Text Field');
      f.layoutSizingHorizontal = 'FIXED'; f.resize(SPEC.width[part], f.height); f.layoutSizingVertical = 'HUG';
      if (i.names === 'Inside') {
        props(f, { 'Show After': true });
        const after = () => f.findAllWithCriteria({ types: ['SLOT'] }).find((s) => s.name === 'After');
        for (const old of [...after().children]) old.remove();
        after().appendChild(text('Unit', 'Font/Body/MD', name, i.state === 'Disabled' ? 'Color/Text/Disabled' : 'Color/Text/Subtle'));
      }
      props(f, { 'Show Label': false, 'Show Support Text': false });
    });
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150' }); width(c, 312); bind(layer(c, 'Fields'), { itemSpacing: 'Dimension/Space/200' });
    i.parts.forEach(([part], k) => {
      const p = layer(c, 'Fields/Part ' + (k + 1)), f = layer(p, 'Text Field');
      if (part === 'year') width(f, SPEC.width.year); else bind(f, { width: 'Dimension/Size/2000' }); // 104 has no variable
      if (i.names === 'Above') { const n = layer(p, 'Name'); put(n, 'textStyleId', styles['Font/Body/SM'].id); color(n, 'fills', 'Color/Text/Subtle'); }
      props(f, i.filled ? { Value: (i.state === 'Invalid' ? SPEC.wrong : SPEC.value)[part] } : { Placeholder: '' });
    });
    props(layer(c, 'Field Label'), { Label: i.label }); props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? (i.filled ? i.wrong : i.empty) : i.help });
  },
  links: [
    ['Field Label', 'Show Label', 'visible', true], ['Support Text', 'Show Support Text', 'visible', true],
    ...SPEC.names.Above.parts.map(([, name], k) => ['Fields/Part ' + (k + 1) + '/Name', 'Name ' + (k + 1), 'characters', name]),
  ],
});
return report();`;
process.stdout.write(script.replace('__SPEC__', () => JSON.stringify(SPEC)));
