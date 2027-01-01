// Prints the `use_figma` script that builds or updates the Icon Button component set on the "Icon Button" page.
//   node figma/icon-button-stage.js [--check] → use_figma   (run spinner-stage.js, focus-ring-stage.js, icons-stage.js first)
// Design: docs/components/icon-button.md. Selected=False: variant 3 × size 3 × shape 2 × state 6 = 108.
// Selected=True looks the same in every variant, so it exists on Tertiary only: size 3 × shape 2 × state 5 = 30.
// Secondary / Danger live in code only. Every value is the name of a Figma variable; colours match button-stage.js.
// An existing set is updated in place, also inside the document frame or renamed "(old)"; --check only lists the differences (lib/field.js).
import { CONTROL_PARTS_LIB } from './lib/control-parts.js';
import { fieldLib } from './lib/field.js';

const NEUTRAL = 'Color/Background/Neutral/', BRAND = 'Color/Background/Brand/Bold', ON = 'Color/Background/Selected/';
const SPEC = {
  // [fill, fill hovered, fill pressed, icon, icon hovered / pressed]; null = `ownInk`, the colour that Icon and Spinner have themselves
  groups: [
    { variant: 'Tertiary', selected: 'False', look: [NEUTRAL + 'Subtle', NEUTRAL + 'Subtle/Hovered', NEUTRAL + 'Subtle/Pressed', null, null] },
    { variant: 'Default', selected: 'False', look: [NEUTRAL + 'Default', NEUTRAL + 'Default/Hovered', NEUTRAL + 'Default/Pressed', null, null] },
    { variant: 'Primary', selected: 'False', look: [BRAND, BRAND + '/Hovered', BRAND + '/Pressed', 'Color/Icon/Inverse', 'Color/Icon/Inverse'] },
    { variant: 'Tertiary', selected: 'True', look: [ON + 'Hovered', ON + 'Pressed', ON + 'Pressed', 'Color/Text/Selected', 'Color/Text/Brand/Bold'] },
  ],
  ownInk: 'Color/Icon/Default',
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
for (const n of [...SPEC.groups.flatMap((g) => g.look), SPEC.ownInk, ...SPEC.disabled, ...Object.values(SPEC.sizes).flatMap((s) => [s[0], s[2]]), SPEC.circle]) if (n) v(n); // fail before anything is made
const iconSet = await main('Icons', 'Icon'), glyph = await main('Icons', SPEC.glyph), spinnerSet = await main('Spinner', 'Spinner'), ringMain = await main('Focus Ring', 'Focus Ring');
const G = SPEC.grid, sizes = Object.keys(SPEC.sizes), items = [];
SPEC.groups.forEach((g, gi) => sizes.forEach((size, si) => SPEC.shapes.forEach((shape, hi) => SPEC.states.forEach((state, ci) => {
  if (g.selected === 'True' && state === 'Loading') return;
  const [box, iconSize, rounded, px] = SPEC.sizes[size], circle = shape === 'Circle', over = state === 'Hovered' || state === 'Pressed', off = state === 'Disabled', mark = state === 'Loading' ? 'Spinner' : 'Icon';
  items.push({
    name: 'Variant=' + g.variant + ', Size=' + size + ', Shape=' + shape + ', Selected=' + g.selected + ', State=' + state,
    x: G.pad + ci * G.colW, y: G.pad + (gi * sizes.length * SPEC.shapes.length + si * SPEC.shapes.length + hi) * G.rowH + gi * G.groupGap,
    layers: [mark, ...(state === 'Focused' ? ['Focus Ring'] : [])], state, mark, box, iconSize,
    radius: circle ? SPEC.circle : rounded, ring: circle ? 9999 : px + 2, smoothing: circle ? 0 : SPEC.smoothing,
    fill: off ? SPEC.disabled[0] : g.look[state === 'Hovered' ? 1 : state === 'Pressed' ? 2 : 0], ink: (off ? SPEC.disabled[1] : g.look[over ? 4 : 3]) ?? SPEC.ownInk,
  });
}))));
await checkLayers('Icon Button', items);
out.set = await buildField({
  page: 'Icon Button', name: 'Icon Button', description: SPEC.description, x: 0, y: 0, isSet: true, items, links: [],
  size: [G.pad * 2 + SPEC.states.length * G.colW, G.pad * 2 + SPEC.groups.length * sizes.length * SPEC.shapes.length * G.rowH + (SPEC.groups.length - 1) * G.groupGap],
  create: (i) => {
    const c = figma.createComponent(); c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    c.resize(40, 40); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'FIXED'; c.strokes = []; c.clipsContent = false;
    exposed(c, variant(i.mark === 'Spinner' ? spinnerSet : iconSet, 'Size=' + i.iconSize).createInstance(), i.mark);
    if (i.state === 'Focused') addRing(c, ringMain);
    return c;
  },
  update: (c, i) => { // unlike the field components, the glyph of the variant goes back to the spec too; the ones set in instances stay
    bind(c, { width: i.box, height: i.box }); corners(c, i.radius); put(c, 'cornerSmoothing', i.smoothing); color(c, 'fills', i.fill);
    inkMark(props(layer(c, i.mark), { Size: i.iconSize, ...(i.mark === 'Icon' ? { Glyph: glyph.id } : {}) }), i.ink);
    if (i.state === 'Focused') { const r = fitRing(c); round(r, i.ring); put(r, 'cornerSmoothing', i.smoothing); }
  },
});
return report();`;

process.stdout.write(`${fieldLib()}${CONTROL_PARTS_LIB}${script.replace('__SPEC__', () => JSON.stringify(SPEC))}`);
