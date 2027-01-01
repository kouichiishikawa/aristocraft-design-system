// Shared `use_figma` snippet for Checkbox and Radio: the same three components for both, built with lib/field.js.
//   <Kind> Control — the box or the circle alone. Other components (a Select option) place it as it is.
//   <Kind>         — a Control with its text. Same variants as the Control, so one panel picks everything.
//   <Kind> Group   — Field Label + a slot of options + Support Text.
// `choiceScript(kind, stage)` returns the script of one of them; run them in that order. Design: docs/components/checkbox.md, radio.md.
import { fieldLib } from './field.js';
import { RELINK_LIB } from './relink.js';

export const CHOICE_STATES = ['Default', 'Hovered', 'Pressed', 'Focused', 'Invalid', 'Disabled', 'Read Only'];
/** The numbers of the grids, shared with the *-doc-stage.js scripts. */
export const CHOICE_GRID = { control: { colW: 96, rowH: 48, pad: 32 }, option: { colW: 264, rowH: 60, pad: 32 }, group: { colW: 320, pad: 32 } };

export const KINDS = {
  Checkbox: {
    page: 'Checkbox', checked: ['Off', 'On', 'Mixed'], radius: 'Dimension/Radius/100', ring: 6, smoothing: 0.6, label: '同意する', options: ['ロゴ', 'サイト', '写真'], group: 'お手伝いできること',
    control: '四角い箱だけの部品。文字と入力の仕組みは持たない。文字付きで使うときはCheckboxを使う。Selectの選択肢のように、ほかの部品の中に「選んだ」印として置くときは、これをそのまま置く。',
    option: 'いくつでも選べる項目、または同意の1つだけの項目。Size Small 16・文字14 · Medium 20・文字16。Mixedは「すべて選ぶ」で一部だけ選ばれているときに使う。2つ以上並べるときはCheckbox Groupに入れる。Required と Show Support Text は、1つだけで使うときのためのもの。Required の * は枠の右端に付くので、幅を文字に合わせる。実装: <Checkbox label size checked indeterminate description error required disabled readOnly>',
    groupText: 'いくつでも選べる項目をまとめる。まとまりの名前は必須。Options はスロットで、Checkboxを足したり減らしたりできる。縦が基本で、短い項目が3つくらいまでなら横にも並べられる。エラーは下の説明と入れ替わる。実装: <CheckboxGroup label orientation size description error required disabled readOnly>',
    error: '1つ以上選んでください。', alone: '続けるには同意が必要です。', help: 'いくつでも選べます。',
  },
  Radio: {
    page: 'Radio', checked: ['Off', 'On'], radius: 'Dimension/Radius/Full', ring: 'Dimension/Radius/Full', smoothing: 0, label: 'メール', options: ['メール', '電話', 'どちらでも'], group: '連絡の方法',
    control: '丸だけの部品。文字と入力の仕組みは持たない。文字付きで使うときはRadioを使う。Selectの選択肢のように、ほかの部品の中に「選んだ」印として置くときは、これをそのまま置く。',
    option: '1つだけ選ぶ項目。単体では使わず、Radio Groupに入れる。Size Small 16・文字14 · Medium 20・文字16。実装: <Radio value label description disabled>',
    groupText: '1つだけ選ぶ項目をまとめる。まとまりの名前は必須。初めの値は選んでおかず、必須なら Required とエラーで伝える。Options はスロットで、Radioを足したり減らしたりできる。縦が基本で、短い項目が3つくらいまでなら横にも並べられる。エラーは下の説明と入れ替わる。実装: <RadioGroup label orientation size description error required disabled readOnly>',
    error: '1つ選んでください。', alone: '', help: 'お返事に使います。',
  },
};
// default first: Figma takes the top-left variant as the default. mark = size of the check icon, dot = diameter of the dot
const SIZES = {
  Medium: { box: 'Dimension/Size/500', px: 20, mark: 'Small', dot: 'Dimension/Space/200', text: 'Font/Body/MD' },
  Small: { box: 'Dimension/Size/400', px: 16, mark: 'Extra Small', dot: 'Dimension/Space/150', text: 'Font/Body/SM' },
};

const COMMON = String.raw`
const K = __KIND__, KIND = '__NAME__', SIZES = __SIZES__, CHOICE_STATES = __STATES__, G = __GRID__;
const rows = Object.keys(SIZES).flatMap((size) => K.checked.map((checked) => ({ size, checked, ...SIZES[size] })));
const nameOf = (i) => 'Size=' + i.size + ', Checked=' + i.checked + ', State=' + i.state;
const grid = (g) => rows.flatMap((row, r) => CHOICE_STATES.map((state, c) => ({ ...row, state, x: g.pad + c * g.colW, y: g.pad + r * g.rowH })));
const sizeOf = (g) => [g.pad * 2 + CHOICE_STATES.length * g.colW, g.pad * 2 + rows.length * g.rowH];
`;

const CONTROL = String.raw`
const B = 'Color/Background/';
const OFF = { Default: {}, Hovered: { fill: B + 'Neutral/Subtle/Hovered' }, Pressed: { fill: B + 'Neutral/Subtle/Pressed' }, Focused: {}, Invalid: { stroke: 'Color/Border/Status/Error' } };
const ON = { Hovered: B + 'Brand/Bold/Hovered', Pressed: B + 'Brand/Bold/Pressed' };
const look = ({ checked, state }) => {
  if (state === 'Disabled') return { fill: B + 'Disabled', stroke: 'Color/Border/Disabled', ink: 'Color/Icon/Disabled' };
  if (state === 'Read Only') return { fill: B + 'Neutral/Subtlest', stroke: checked === 'Off' ? 'Color/Border/Default' : undefined, ink: 'Color/Icon/Default' };
  return checked === 'Off' ? { stroke: 'Color/Border/Default', ...OFF[state] } : { fill: ON[state] ?? B + 'Brand/Bold', ink: 'Color/Icon/Inverse' };
};
const icon = KIND === 'Checkbox' ? await loadIcons(['Icon/Check', 'Icon/Minus']) : null, ringMain = await main('Focus Ring', 'Focus Ring');
const around = (c, n, px, gap) => { // gap: px outside the box on every side; the line itself is drawn outside that
  c.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.x = -gap; n.y = -gap; n.resize(px + 2 * gap, px + 2 * gap); n.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
};
const items = grid(G.control).map((i) => ({ ...i, name: nameOf(i), redLine: i.state === 'Invalid' && i.checked !== 'Off' }));
for (const i of items) i.layers = [...(i.checked === 'Off' ? [] : ['Mark']), ...(i.state === 'Focused' ? ['Focus Ring'] : []), ...(i.redLine ? ['Error Ring'] : [])];
out.set = await buildField({
  page: K.page, name: KIND + ' Control', x: 0, y: 1200, isSet: true, description: K.control, items, size: sizeOf(G.control),
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(i.px, i.px); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    if (i.checked !== 'Off') {
      if (icon) c.appendChild(icon(i.mark, i.checked === 'On' ? 'Icon/Check' : 'Icon/Minus', 'Mark', look(i).ink));
      else { const d = figma.createFrame(); d.name = 'Mark'; c.appendChild(d); }
    }
    if (i.redLine) { const r = figma.createFrame(); r.name = 'Error Ring'; r.fills = []; around(c, r, i.px, 0); r.strokeAlign = 'OUTSIDE'; r.cornerSmoothing = K.smoothing; }
    if (i.state === 'Focused') { const r = ringMain.createInstance(); r.name = 'Focus Ring'; around(c, r, i.px, 2); if (typeof K.ring === 'number') r.cornerRadius = K.ring; } // no variable for 4 + 2, as in the Focus Ring of Button
    return c;
  },
  update: (c, i) => {
    const L = look(i), d = 'Border/Width/Default', sides = { strokeTopWeight: d, strokeRightWeight: d, strokeBottomWeight: d, strokeLeftWeight: d }, all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
    bind(c, { width: i.box, height: i.box, ...all(K.radius) }); put(c, 'cornerSmoothing', K.smoothing);
    color(c, 'fills', L.fill); color(c, 'strokes', L.stroke); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); if (L.stroke) bind(c, sides);
    if (i.checked !== 'Off' && !icon) { const m = layer(c, 'Mark'); bind(m, { width: i.dot, height: i.dot, ...all('Dimension/Radius/Full') }); color(m, 'fills', L.ink); }
    if (i.state === 'Focused') { const r = layer(c, 'Focus Ring'); if (typeof K.ring === 'string') bind(r, all(K.ring)); put(r, 'cornerSmoothing', K.smoothing); }
    if (i.redLine) { const r = layer(c, 'Error Ring'); color(r, 'strokes', 'Color/Border/Status/Error'); bind(r, { ...sides, ...all(K.radius) }); }
  },
  links: [],
});`;

const OPTION = String.raw`
const control = await main(K.page, KIND + ' Control'), support = await main('Text Field', 'Support Text'), star = KIND === 'Checkbox';
const items = grid(G.option).map((i) => ({ ...i, name: nameOf(i), layers: ['Control Box/Control', 'Text/Label Row/Label', ...(star ? ['Text/Label Row/Required'] : []), 'Text/Support Text'] }));
const ink = (i) => (i.state === 'Disabled' ? 'Color/Text/Disabled' : 'Color/Text/Default');
const r = await relinker({ name: KIND, items, texts: [{ prop: 'Label', def: K.label, path: 'Text/Label Row/Label', style: (i) => i.text, ink }] });
out.set = await buildField({
  page: K.page, name: KIND, x: 0, y: 0, isSet: true, description: K.option, items, size: sizeOf(G.option),
  create: (i) => {
    const c = component('HORIZONTAL'); c.counterAxisAlignItems = 'MIN';
    const b = auto('Control Box', 'HORIZONTAL'); c.appendChild(b); const n = variant(control, nameOf(i)).createInstance(); n.name = 'Control'; b.appendChild(n);
    const t = auto('Text', 'VERTICAL'); c.appendChild(t); t.layoutSizingHorizontal = 'FILL';
    const r = auto('Label Row', 'HORIZONTAL'); t.appendChild(r); r.layoutSizingHorizontal = 'FILL';
    const l = text('Label', i.text, K.label, ink(i)); r.appendChild(l); fillText(l);
    if (star) r.appendChild(text('Required', i.text, '*', 'Color/Text/Status/Error'));
    exposed(t, variant(support, 'State=' + (star && i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    r.unlink(); r.dress(c, i); // the sizes differ in Text Style inside one property: see lib/relink.js
    bind(c, { itemSpacing: 'Dimension/Space/200', width: 'Dimension/Size/6000' }); bind(layer(c, 'Control Box'), { paddingTop: 'Dimension/Space/100' }); bind(layer(c, 'Text/Label Row'), { itemSpacing: 'Dimension/Space/050' });
    const s = layer(c, 'Text/Label Row/Required');
    if (s) { put(s, 'textStyleId', styles[i.text].id); color(s, 'fills', 'Color/Text/Status/Error'); }
    if (star && i.state === 'Invalid') { const k = layer(c, 'Text/Support Text'); if (k.visible) props(k, { Text: K.alone }); }
  },
  links: [...(star ? [['Text/Label Row/Required', 'Required', 'visible', false]] : []), ['Text/Support Text', 'Show Support Text', 'visible', false], ['Text/Label Row/Label', 'Label', 'characters', K.label]],
});
await r.restore();`;

const GROUP = String.raw`
const option = await main(K.page, KIND), label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text');
const H = { Vertical: [164, 152], Horizontal: [124, 116] }, items = []; let y = G.group.pad; // [row height for Medium, for Small]
for (const orientation of ['Vertical', 'Horizontal']) Object.keys(SIZES).forEach((size, s) => {
  ['Default', 'Invalid'].forEach((state, c) => items.push({ size, orientation, state, x: G.group.pad + c * G.group.colW, y, name: 'Size=' + size + ', Orientation=' + orientation + ', State=' + state, layers: ['Field Label', 'Options', 'Support Text'] }));
  y += H[orientation][s] + 40;
});
out.set = await buildField({
  page: K.page, name: KIND + ' Group', x: 0, y: 700, isSet: true, description: K.groupText, items, size: [G.group.pad * 2 + 2 * G.group.colW, y - 8],
  create: (i) => {
    const c = component('VERTICAL'); exposed(c, label.createInstance(), 'Field Label');
    const s = slot(c, c, 'Options', true); s.counterAxisAlignItems = 'MIN';
    if (i.orientation === 'Vertical') s.layoutMode = 'VERTICAL'; else s.layoutWrap = 'WRAP';
    K.options.forEach((name) => {
      const o = props(variant(option, 'Size=' + i.size + ', Checked=Off, State=' + i.state).createInstance(), { Label: name }); s.appendChild(o);
      if (i.orientation === 'Vertical') o.layoutSizingHorizontal = 'FILL'; else o.resize(Math.ceil((i.size === 'Medium' ? 28 : 24) + name.length * (i.size === 'Medium' ? 16 : 14)) + 1, o.height);
    });
    exposed(c, variant(support, 'State=' + i.state).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150', width: 'Dimension/Size/6000' });
    const s = layer(c, 'Options'); put(s, 'layoutSizingVertical', 'HUG'); // turning a slot vertical fixes its height
    bind(s, { itemSpacing: i.orientation === 'Vertical' ? 'Dimension/Space/300' : 'Dimension/Space/600' }); if (i.orientation === 'Horizontal') bind(s, { counterAxisSpacing: 'Dimension/Space/300' });
    props(layer(c, 'Field Label'), { Label: K.group });
    props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? K.error : K.help });
  },
  links: [['Support Text', 'Show Support Text', 'visible', true]],
  slot: { description: KIND + 'を並べる場所。複製して増やし、いらないものは消す。横に並べるときは、1つずつの幅を文字に合わせる。' },
});`;

const STAGES = { control: CONTROL, option: RELINK_LIB + OPTION, group: GROUP };
export const choiceScript = (kind, stage, check) => {
  if (!KINDS[kind] || !STAGES[stage]) throw new Error('usage: <control|option|group>');
  const fill = { KIND: JSON.stringify(KINDS[kind]), NAME: kind, SIZES: JSON.stringify(SIZES), STATES: JSON.stringify(CHOICE_STATES), GRID: JSON.stringify(CHOICE_GRID) };
  return `${fieldLib(check)}${COMMON}${STAGES[stage]}\nreturn report();`.replace(/__(KIND|NAME|SIZES|STATES|GRID)__/g, (_, k) => fill[k]);
};
