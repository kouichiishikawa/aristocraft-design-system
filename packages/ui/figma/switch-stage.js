// Prints the `use_figma` script that builds or updates the components of the "Switch" page.
//   node figma/switch-stage.js control → use_figma, then switch → use_figma
//   (run focus-ring-stage.js and field-parts-stage.js first; add --check to see the differences without writing)
// Switch Control — the track and the thumb alone.  Switch — the text on the left, a Control at the right end.
// Both: size 2 × checked 2 × state 6 = 24, so one panel picks everything. Design: docs/components/switch.md
import { fieldLib } from './lib/field.js';

export const SWITCH_STATES = ['Default', 'Hovered', 'Pressed', 'Focused', 'Read Only', 'Disabled'];
/** The numbers of the grids, shared with switch-doc-stage.js. */
export const SWITCH_GRID = { control: { colW: 96, rowH: 60, pad: 32 }, switch: { colW: 304, rowH: 60, pad: 32 } };
// default first: Figma takes the top-left variant as the default. The height of the track is the thumb + 2px on both sides
const SIZES = {
  Medium: { width: 'Dimension/Size/1200', thumb: 'Dimension/Size/600', px: 24, text: 'Font/Body/MD' },
  Small: { width: 'Dimension/Size/1000', thumb: 'Dimension/Size/500', px: 20, text: 'Font/Body/SM' },
};
const DESCRIPTION = {
  control: '溝と丸だけの部品。文字と入力の仕組みは持たない。文字付きで使うときはSwitchを使う。',
  switch: '押すとすぐに効く設定の、オンとオフを切り替える。文字が左、Switchが右の端で、幅は置いた所でFillにする。文字は設定の名前にし、オンとオフで変えない。説明は Show Support Text で出す。続けて並べるときは、間にDividerを置く。フォームで送る答えや同意はCheckbox、見え方を2つ以上から選ぶときはSegmented Controlを使う。Size Small 40×24・文字14 · Medium 48×28・文字16。実装: <Switch label description size checked defaultChecked onCheckedChange disabled readOnly>',
};

const COMMON = String.raw`
const SIZES = __SIZES__, STATE = __STATES__, GRID = __GRID__, DESCRIPTION = __DESCRIPTION__;
const rows = Object.keys(SIZES).flatMap((size) => ['Off', 'On'].map((checked) => ({ size, checked, ...SIZES[size] })));
const nameOf = (i) => 'Size=' + i.size + ', Checked=' + i.checked + ', State=' + i.state;
const grid = (g) => rows.flatMap((row, r) => STATE.map((state, c) => ({ ...row, state, x: g.pad + c * g.colW, y: g.pad + r * g.rowH })));
const sizeOf = (g) => [g.pad * 2 + STATE.length * g.colW, g.pad * 2 + rows.length * g.rowH];
`;

const CONTROL = String.raw`
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const B = 'Color/Background/', FULL = all('Dimension/Radius/Full'), LINE = 'Border/Width/Default';
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Rest'); if (!shadow) throw new Error('effect style missing');
const ringMain = await main('Focus Ring', 'Focus Ring');
// Off uses the variables named Hovered and Pressed one step early: the owner chose a track one step lighter than Default (2026-12-30)
const OFF = { Hovered: B + 'Neutral/Default/Pressed', Pressed: B + 'Neutral/Default/Pressed' }, ON = { Hovered: B + 'Brand/Bold/Hovered', Pressed: B + 'Brand/Bold/Pressed' };
const look = ({ checked, state }) => {
  if (state === 'Disabled') return { track: B + 'Disabled', line: 'Color/Border/Disabled', thumb: 'Color/Icon/Disabled' };
  if (state === 'Read Only') return checked === 'Off' ? { track: B + 'Neutral/Subtlest', line: 'Color/Border/Default', thumb: 'Color/Icon/Subtlest' } : { track: B + 'Neutral/Subtlest', thumb: 'Color/Icon/Default' }; // as Checkbox
  return { track: checked === 'Off' ? OFF[state] ?? B + 'Neutral/Default/Hovered' : ON[state] ?? B + 'Brand/Bold', thumb: 'Color/Icon/Static/White', lifted: true };
};
out.set = await buildField({
  page: 'Switch', name: 'Switch Control', x: 0, y: 500, isSet: true, description: DESCRIPTION.control, size: sizeOf(GRID.control), links: [],
  items: grid(GRID.control).map((i) => ({ ...i, name: nameOf(i), layers: ['Thumb', ...(i.state === 'Focused' ? ['Focus Ring'] : [])] })),
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(i.size === 'Medium' ? 48 : 40, i.px + 4); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    const t = figma.createFrame(); t.name = 'Thumb'; t.resize(i.px, i.px); c.appendChild(t);
    if (i.state === 'Focused') { // 2px outside the track on every side; the line itself is drawn outside that
      const r = ringMain.createInstance(); r.name = 'Focus Ring'; c.appendChild(r);
      r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, i.px + 8); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    }
    return c;
  },
  update: (c, i) => {
    const L = look(i), t = layer(c, 'Thumb');
    bind(c, { width: i.width, ...FULL }); padAll(c, 'Dimension/Space/050', 'Dimension/Space/050'); put(c, 'cornerSmoothing', 0); put(c, 'primaryAxisAlignItems', i.checked === 'On' ? 'MAX' : 'MIN');
    color(c, 'fills', L.track); color(c, 'strokes', L.line); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    if (L.line) bind(c, { strokeTopWeight: LINE, strokeRightWeight: LINE, strokeBottomWeight: LINE, strokeLeftWeight: LINE });
    bind(t, { width: i.thumb, height: i.thumb, ...FULL }); put(t, 'cornerSmoothing', 0); color(t, 'fills', L.thumb); put(t, 'clipsContent', false); put(t, 'effectStyleId', L.lifted ? shadow.id : '');
    if (i.state === 'Focused') {
      const r = layer(c, 'Focus Ring'), h = i.px + 8; // after the padding: it made the track, and with it the ring, 4px higher
      if (r.y !== -2 || Math.abs(r.height - h) > 0.01) write(r, 'height', () => { r.resize(r.width, h); r.y = -2; });
      bind(r, FULL); put(r, 'cornerSmoothing', 0);
    }
  },
});
return report();`;

const SWITCH = String.raw`
figma.skipInvisibleInstanceChildren = false; // a hidden Support Text must be readable
const control = await main('Switch', 'Switch Control'), support = await main('Text Field', 'Support Text');
const LABEL = '音を出す', items = grid(GRID.switch).map((i) => ({ ...i, name: nameOf(i), layers: ['Text/Label', 'Text/Support Text', 'Control'] }));
const ink = (i) => (i.state === 'Disabled' ? 'Color/Text/Disabled' : 'Color/Text/Default');
// Figma bug (see lib/label-set.js): a Text Style write on one linked label is copied to all of them. So when a label needs a write,
// the property is deleted, the labels are written, and buildField links them all to a new one. Deleting drops the texts that the
// instances set: they are read here and put back at the end.
const set = await findLabelSet({ name: 'Switch', variant: true }), labelKey = set && key(set.componentPropertyDefinitions, 'Label'), saved = [];
const pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), inked = (t, i) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v(ink(i)).id;
const wrong = (i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), t = c && layer(c, 'Text/Label'); return t && (t.textStyleId !== styles[i.text].id || !inked(t, i) || t.componentPropertyReferences?.characters !== labelKey); };
const linked = (c) => c.findOne((n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === labelKey), before = labelKey ? set.children.filter(linked).map((c) => [c, linked(c)]) : [];
let relabel = !!labelKey && items.some(wrong);
if (relabel) {
  const old = set.componentPropertyDefinitions[labelKey].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[labelKey]?.value; if (x !== undefined) saved.push({ inst, value: x === old ? LABEL : x }); }
  saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
}
out.set = await buildField({
  page: 'Switch', name: 'Switch', x: 0, y: 0, isSet: true, description: DESCRIPTION.switch, items, size: sizeOf(GRID.switch),
  create: (i) => {
    const c = component('HORIZONTAL'); c.counterAxisAlignItems = 'MIN';
    const t = auto('Text', 'VERTICAL'); c.appendChild(t); t.layoutSizingHorizontal = 'FILL';
    const l = text('Label', i.text, LABEL, ink(i)); t.appendChild(l); fillText(l);
    exposed(t, variant(support, 'State=Default').createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL';
    const n = variant(control, nameOf(i)).createInstance(); n.name = 'Control'; c.appendChild(n);
    return c;
  },
  update: (c, i) => {
    if (relabel) { relabel = false; write(set, 'Label is linked again', () => set.deleteComponentProperty(labelKey)); } // here, because buildField has checked everything by now
    bind(c, { itemSpacing: 'Dimension/Space/400', width: 'Dimension/Size/6000' });
    const l = layer(c, 'Text/Label'); put(l, 'textStyleId', styles[i.text].id); color(l, 'fills', ink(i));
    props(layer(c, 'Text/Support Text'), { Text: '曲を小さな音で流す。' });
  },
  links: [['Text/Support Text', 'Show Support Text', 'visible', false], ['Text/Label', 'Label', 'characters', LABEL]],
});
if (labelKey && !CHECK && !set.componentPropertyDefinitions[labelKey]) {
  const now = key(set.componentPropertyDefinitions, 'Label');
  for (const [c, t] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now }; // variants added by hand
  for (const { inst, value } of saved) if (inst.componentProperties[now].value !== value) inst.setProperties({ [now]: value });
}
return report();`;

export const switchScript = (part, check) => {
  const body = { control: CONTROL, switch: SWITCH }[part];
  if (!body) throw new Error('usage: node figma/switch-stage.js control|switch [--check]');
  const fill = { SIZES, STATES: SWITCH_STATES, GRID: SWITCH_GRID, DESCRIPTION };
  return `${fieldLib(check)}${COMMON}${body}`.replace(/__(SIZES|STATES|GRID|DESCRIPTION)__/g, (_, k) => JSON.stringify(fill[k]));
};
if (process.argv[1]?.endsWith('switch-stage.js')) process.stdout.write(switchScript(process.argv[2]));
