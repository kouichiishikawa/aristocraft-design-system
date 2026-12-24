// Prints the `use_figma` script that builds the Icon Button component set on the "Icon Button" page.
//   node figma/icon-button-stage.js → use_figma   (run button-stage.js, spinner-stage.js, focus-ring-stage.js, icons-stage.js first)
// Design: docs/components/icon-button.md. Selected=False: variant 3 × size 3 × shape 2 × state 6 = 108.
// Selected=True looks the same in every variant, so it exists on Tertiary only: size 3 × shape 2 × state 5 = 30.
// Secondary / Danger live in code only. Every value is the name of a Figma variable; colours match button-stage.js.
// An existing set is kept and renamed "(old)" (scripts never delete).
const NEUTRAL = 'Color/Background/Neutral/', BRAND = 'Color/Background/Brand/Bold', ON = 'Color/Background/Selected/';
const SPEC = {
  // [fill, fill hovered, fill pressed, icon, icon hovered / pressed]; null = the Icon component's own colour (icon.default)
  groups: [
    { variant: 'Tertiary', selected: 'False', look: [NEUTRAL + 'Subtle', NEUTRAL + 'Subtle/Hovered', NEUTRAL + 'Subtle/Pressed', null, null] },
    { variant: 'Default', selected: 'False', look: [NEUTRAL + 'Default', NEUTRAL + 'Default/Hovered', NEUTRAL + 'Default/Pressed', null, null] },
    { variant: 'Primary', selected: 'False', look: [BRAND, BRAND + '/Hovered', BRAND + '/Pressed', 'Color/Icon/Inverse', 'Color/Icon/Inverse'] },
    { variant: 'Tertiary', selected: 'True', look: [ON + 'Hovered', ON + 'Pressed', ON + 'Pressed', 'Color/Text/Selected', 'Color/Text/Brand/Bold'] },
  ],
  disabled: ['Color/Background/Disabled', 'Color/Icon/Disabled'],
  // default first: Figma takes the top-left variant as the default. [box, icon size (Icon / Spinner sets), rounded radius, px]
  sizes: {
    Medium: ['Dimension/Size/1000', 'Small', 'Dimension/Radius/300', 12],
    Small: ['Dimension/Size/800', 'Small', 'Dimension/Radius/200', 8],
    Large: ['Dimension/Size/1200', 'Medium', 'Dimension/Radius/300', 12],
  },
  shapes: ['Rounded', 'Circle'], circle: 'Dimension/Radius/Full', smoothing: 0.6,
  states: ['Default', 'Hovered', 'Pressed', 'Focused', 'Disabled', 'Loading'],
  glyph: 'Icon/Star',
  grid: { colW: 160, rowH: 72, pad: 32, groupGap: 32 }, // the same numbers as in icon-button-doc-stage.js
  description: 'アイコンだけのボタン。Tertiary が既定 / Default は面を付けたいとき / Primary は画面に 1 つ（Secondary と Danger はコードだけ）。Size Small 32 · Medium 40 · Large 48、アイコンは 16 · 16 · 20。Shape Rounded（Small 8px、Medium・Large 12px）/ Circle。Selected はオンの状態で、どの Variant でも同じ見た目なので Tertiary にだけ置く。アイコンは中の Icon の Glyph で差し替える（Brand/* も置ける）。名前（label）は必須で、画面には出ず読み上げに使う。Small も押せる範囲は 48。実装: <IconButton icon label variant size shape pressed loading disabled href>',
};

const script = String.raw`
const SPEC = __SPEC__;
const out = { renamed: [] };
const vars = await figma.variables.getLocalVariablesAsync();
const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));
for (const n of [...SPEC.groups.flatMap((g) => g.look), ...SPEC.disabled, ...Object.values(SPEC.sizes).flatMap((s) => [s[0], s[2]]), SPEC.circle]) if (n) v(n); // fail before anything is made
const open = async (name) => { const p = figma.root.children.find((x) => x.name === name); if (!p) throw new Error('page missing: ' + name); await figma.setCurrentPageAsync(p); return p; };
const icons = await open('Icons');
const iconSet = icons.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon');
const glyphProp = Object.keys(iconSet.componentPropertyDefinitions).find((k) => k.startsWith('Glyph'));
const glyph = icons.findOne((n) => n.type === 'COMPONENT' && n.name === SPEC.glyph);
const spinnerSet = (await open('Spinner')).findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Spinner');
const ringComp = (await open('Focus Ring')).findOne((n) => n.type === 'COMPONENT' && n.name === 'Focus Ring');
if (!glyph || !spinnerSet || !ringComp) throw new Error('glyph, Spinner or Focus Ring missing');
let page = figma.root.children.find((p) => p.name === 'Icon Button');
if (!page) { // one page per component, after the other components
  page = figma.createPage(); page.name = 'Icon Button';
  figma.root.insertChild(figma.root.children.findIndex((p) => p.name === '——— Internal ———'), page);
}
await figma.setCurrentPageAsync(page);
for (const old of page.findAll((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon Button')) { old.name += ' (old)'; out.renamed.push(old.id); }
const G = SPEC.grid, sizes = Object.keys(SPEC.sizes), made = [], at = [];
SPEC.groups.forEach((g, gi) => sizes.forEach((size, si) => SPEC.shapes.forEach((shape, hi) => SPEC.states.forEach((state, ci) => {
  if (g.selected === 'True' && state === 'Loading') return;
  const [box, iconSize, rounded, px] = SPEC.sizes[size], circle = shape === 'Circle', smoothing = circle ? 0 : SPEC.smoothing;
  const c = figma.createComponent();
  c.name = 'Variant=' + g.variant + ', Size=' + size + ', Shape=' + shape + ', Selected=' + g.selected + ', State=' + state;
  c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
  c.resize(40, 40); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('width', v(box)); c.setBoundVariable('height', v(box));
  for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(k, v(circle ? SPEC.circle : rounded));
  c.cornerSmoothing = smoothing; c.strokes = []; c.clipsContent = false;
  const over = state === 'Hovered' || state === 'Pressed', off = state === 'Disabled';
  c.fills = [paint(off ? SPEC.disabled[0] : g.look[state === 'Hovered' ? 1 : state === 'Pressed' ? 2 : 0])];
  const color = off ? SPEC.disabled[1] : g.look[over ? 4 : 3];
  const loading = state === 'Loading';
  const mark = (loading ? spinnerSet : iconSet).children.find((n) => n.name === 'Size=' + iconSize).createInstance();
  mark.name = loading ? 'Spinner' : 'Icon';
  if (!loading) mark.setProperties({ [glyphProp]: glyph.id });
  if (color) for (const s of mark.findAll((n) => ['VECTOR', 'BOOLEAN_OPERATION', 'ELLIPSE'].includes(n.type))) s.fills = [paint(color)];
  c.appendChild(mark); mark.isExposedInstance = true;
  if (state === 'Focused') { // Focus Ring over the whole button, 2px larger on every side
    const r = ringComp.createInstance(); r.name = 'Focus Ring'; r.cornerRadius = circle ? 9999 : px + 2; r.cornerSmoothing = smoothing; c.appendChild(r);
    r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, c.height + 4); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  }
  made.push(c);
  at.push([G.pad + ci * G.colW, G.pad + (gi * sizes.length * SPEC.shapes.length + si * SPEC.shapes.length + hi) * G.rowH + gi * G.groupGap]);
}))));
const set = figma.combineAsVariants(made, page);
set.name = 'Icon Button'; set.description = SPEC.description; set.fills = []; set.strokes = [];
made.forEach((c, i) => { c.x = at[i][0]; c.y = at[i][1]; });
set.resizeWithoutConstraints(G.pad * 2 + SPEC.states.length * G.colW, G.pad * 2 + SPEC.groups.length * sizes.length * SPEC.shapes.length * G.rowH + (SPEC.groups.length - 1) * G.groupGap);
out.page = page.id; out.id = set.id; out.count = made.length; out.default = set.defaultVariant.name; out.props = Object.keys(set.componentPropertyDefinitions);
return out;`;
process.stdout.write(script.replace('__SPEC__', () => JSON.stringify(SPEC)));
