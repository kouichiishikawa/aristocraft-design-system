// Prints the `use_figma` script that builds the Button component set on the "Button" page (one page per component).
//   node figma/button-stage.js                      → all variants
//   node figma/button-stage.js --variants default   → only the listed variants (comma separated)
//   node figma/button-stage.js --swap-spinner       → keep the existing set, only swap the Loading icon for the Spinner component
//   node figma/button-stage.js --swap-focus         → keep the existing set, only replace the Focused shadows with a Focus Ring instance
//   node figma/button-stage.js --pill-insets        → keep the existing set, only give the pills their padding and icon slots
//   node figma/button-stage.js --recolor-disabled   → keep the existing set, only bind the Disabled icons to icon.disabled
// Figma naming is Title Case with spaces (props "Icon Before", values "Medium", layers "Label"); code keeps camelCase.
// Design: docs/components/button.md. Selected=False: variant 5 × size 3 × shape 2 × state 6 = 180. Selected=True looks the
// same in every variant, so it exists on Default only: size 3 × shape 2 × state 5 = 30. Every value is bound to a variable
// or text style. Re-run after changing the SPEC below.
import { ORIGINAL_LIB } from './lib/original.js';
import { SLOT_LIB } from './lib/slot.js';
import { SIZE_WORDS, figmaName } from '@aristocraft/tokens/figma-name';
const SPEC = {
  // Row order in Figma = this order (default first). secondary / tertiary rest on neutral.subtle, which is transparent (Atlassian model).
  // 2026-10-06: link → tertiary (text.default, no underline), secondary border = border.default, loading keeps full opacity.
  variants: {
    // [fill default, fill hovered, fill pressed, text, border]  (variable names)
    default:   ['color/background/neutral/default', 'color/background/neutral/default/hovered', 'color/background/neutral/default/pressed', 'color/text/default', null],
    primary:   ['color/background/brand/bold', 'color/background/brand/bold/hovered', 'color/background/brand/bold/pressed', 'color/text/inverse', null],
    secondary: ['color/background/neutral/subtle', 'color/background/neutral/subtle/hovered', 'color/background/neutral/subtle/pressed', 'color/text/default', 'color/border/default'],
    tertiary:  ['color/background/neutral/subtle', 'color/background/neutral/subtle/hovered', 'color/background/neutral/subtle/pressed', 'color/text/default', null],
    danger:    ['color/background/status/error/bold', 'color/background/status/error/bold/hovered', 'color/background/status/error/bold/pressed', 'color/text/inverse', null],
  },
  // icon colour per variant (Icon Before / Icon After glyphs and the loading Spinner are bound to icon.default in their
  // components; bold fills need the inverse icon colour — instance override, approved 2026-10-06)
  iconColor: { primary: 'color/icon/inverse', danger: 'color/icon/inverse' },
  // height token, padding-inline token, gap token, text style, icon size (Icon / Spinner sets: sm 16 / md 20), rounded radius token
  // 2026-10-05 (Figma is the source for these): gap sm 4 / md 6 / lg 8 (space.100 / 150 / 200), sm shares label.md with md.
  // The first one is the default of the set (Figma takes the variant at the top left), so it is the default of the code: md.
  sizes: {
    md: ['dimension/size/1000', 'dimension/space/400', 'dimension/space/150', 'font/label/md', 'sm', 'dimension/radius/300'],
    sm: ['dimension/size/800', 'dimension/space/300', 'dimension/space/100', 'font/label/md', 'sm', 'dimension/radius/200'],
    lg: ['dimension/size/1200', 'dimension/space/500', 'dimension/space/200', 'font/label/lg', 'md', 'dimension/radius/300'],
  },
  // pill: padding-inline is one step wider, for the label. An icon or the Spinner keeps the padding above: it is 16 (sm, md) / 20 (lg)
  // wide and sits in a slot that is 4px narrower (lib/slot.js, DEV-1402). [padding-inline token, slot width token]
  pill: {
    md: ['dimension/space/500', 'dimension/space/300'],
    sm: ['dimension/space/400', 'dimension/space/300'],
    lg: ['dimension/space/600', 'dimension/space/400'],
  },
  // on (the pressed prop): [fill, fill hovered, fill pressed, text and icon, text and icon while hovered / pressed]; no Loading
  selected: { variant: 'default', look: ['color/background/selected/hovered', 'color/background/selected/pressed', 'color/background/selected/pressed', 'color/text/selected', 'color/text/brand/bold'] },
  shapes: { rounded: null, pill: 'dimension/radius/full' }, // null = per-size rounded token
  states: ['default', 'hovered', 'pressed', 'focused', 'disabled', 'loading'],
  disabled: { fill: 'color/background/disabled', text: 'color/text/disabled', icon: 'color/icon/disabled' },
  // focused: the single "Focus Ring" component (figma/focus-ring-stage.js); the instance's corner radius = button radius + inset
  focus: { ring: 'Focus Ring', radius: { 'dimension/radius/200': 8, 'dimension/radius/300': 12, 'dimension/radius/full': 9999 }, inset: 2 },
  label: 'Button',
  icon: 'icon/arrow-right',
  spinner: 'Spinner', // component set on the Spinner page (figma/spinner-stage.js); the loading state shows it where Icon Before sits
};

SPEC.variantOrder = Object.keys(SPEC.variants); // the grid is laid out over every variant, even when only some are generated
const only = process.argv.includes('--variants') ? process.argv[process.argv.indexOf('--variants') + 1].split(',') : null;
if (only) SPEC.variants = Object.fromEntries(Object.entries(SPEC.variants).filter(([k]) => only.includes(k)));
// Figma display names (Title Case). Code props stay camelCase: variant/size/shape, iconBefore/iconAfter, label.
SPEC.names = {
  props: { variant: 'Variant', size: 'Size', shape: 'Shape', selected: 'Selected', state: 'State', label: 'Label', iconBefore: 'Icon Before', iconAfter: 'Icon After' },
  values: { default: 'Default', primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary', danger: 'Danger', ...SIZE_WORDS, rounded: 'Rounded', pill: 'Pill', hovered: 'Hovered', pressed: 'Pressed', focused: 'Focused', disabled: 'Disabled', loading: 'Loading' },
};
// Variable / style / component names in Figma are Title Case: convert the lowercase SPEC references once here.
const fig = (s) => (typeof s === 'string' && s.includes('/') ? figmaName(s.split('/')) : s);
for (const k of Object.keys(SPEC.variants)) SPEC.variants[k] = SPEC.variants[k].map(fig);
for (const k of Object.keys(SPEC.sizes)) SPEC.sizes[k] = SPEC.sizes[k].map((x, i) => (i === 4 ? SIZE_WORDS[x] : fig(x)));
SPEC.pill = Object.fromEntries(Object.entries(SPEC.pill).map(([k, x]) => [k, x.map(fig)]));
SPEC.selected.look = SPEC.selected.look.map(fig);
SPEC.shapes = Object.fromEntries(Object.entries(SPEC.shapes).map(([k, x]) => [k, fig(x)]));
SPEC.disabled = { fill: fig(SPEC.disabled.fill), text: fig(SPEC.disabled.text), icon: fig(SPEC.disabled.icon) };
SPEC.focus.radius = Object.fromEntries(Object.entries(SPEC.focus.radius).map(([k, val]) => [fig(k), val]));
SPEC.icon = fig(SPEC.icon);
SPEC.iconColor = Object.fromEntries(Object.entries(SPEC.iconColor).map(([k, x]) => [k, fig(x)]));
SPEC.borderWidth = fig('border/width/default');

const script = String.raw`${ORIGINAL_LIB}${SLOT_LIB}
const SPEC = __SPEC__;
const out = { created: 0, errors: [] };
const N = SPEC.names; const nm = (k) => N.values[k] ?? k;
let page = figma.root.children.find((p) => p.name === 'Button');
const legacy = figma.root.children.find((p) => p.name === 'Components');
if (!page && legacy) { legacy.name = 'Button'; page = legacy; } // one page per component
if (!page) { page = figma.createPage(); page.name = 'Button'; }
await figma.setCurrentPageAsync(page);
const vars = await figma.variables.getLocalVariablesAsync();
const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const name of Object.values(SPEC.sizes).map((s) => s[3])) await figma.loadFontAsync(styles[name].fontName);
const iconsPage = figma.root.children.find((p) => p.name === 'Icons');
await figma.setCurrentPageAsync(iconsPage);
const iconSet = iconsPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon');
const glyphProp = Object.keys(iconSet.componentPropertyDefinitions).find((k) => k.startsWith('Glyph'));
const glyphs = Object.fromEntries(iconsPage.findAll((n) => n.type === 'COMPONENT' && n.name === SPEC.icon).map((n) => [n.name, n.id]));
const spinnerPage = figma.root.children.find((p) => p.name === SPEC.spinner);
await figma.setCurrentPageAsync(spinnerPage);
const spinnerSet = spinnerPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === SPEC.spinner);
if (!spinnerSet) throw new Error('Spinner set missing: run figma/spinner-stage.js first');
const focusPage = figma.root.children.find((p) => p.name === SPEC.focus.ring);
await figma.setCurrentPageAsync(focusPage);
const focusComp = focusPage.findOne((n) => n.type === 'COMPONENT' && n.name === SPEC.focus.ring);
if (!focusComp) throw new Error('Focus Ring component missing: run figma/focus-ring-stage.js first');
await figma.setCurrentPageAsync(page);
// Idempotent: an existing set is kept (hand edits and instance links survive); only variants that are missing are added.
let set = __originalSet(page, 'Button');
const existing = new Set(set ? set.children.map((c) => c.name) : []);
out.skipped = 0;
const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));

const iconInstance = (sizeVariant, glyphName, layerName, colorTok) => {
  const variant = iconSet.children.find((c) => c.name === 'Size=' + sizeVariant);
  const inst = variant.createInstance();
  inst.name = layerName;
  inst.setProperties({ [glyphProp]: glyphs[glyphName] });
  // override the glyph fill while the instance is still visible (hidden instances expose no children to the API)
  if (colorTok) for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) s.fills = [paint(colorTok)];
  return inst;
};
// focused: Focus Ring instance over the whole button, 2px larger on every side, stretching with it; radius = button + inset
const focusRing = (c, radiusPx) => {
  const ring = focusComp.createInstance();
  ring.name = SPEC.focus.ring;
  ring.cornerRadius = radiusPx >= 9999 ? 9999 : radiusPx + SPEC.focus.inset;
  c.appendChild(ring);
  ring.layoutPositioning = 'ABSOLUTE';
  ring.x = -SPEC.focus.inset; ring.y = -SPEC.focus.inset;
  ring.resize(c.width + SPEC.focus.inset * 2, c.height + SPEC.focus.inset * 2);
  ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  return ring;
};
// loading: the Spinner set's variant of the same size as the icon (Small 16 / Medium 20)
const spinnerInstance = (sizeVariant, colorTok) => {
  const inst = spinnerSet.children.find((c) => c.name === 'Size=' + sizeVariant).createInstance();
  inst.name = SPEC.spinner;
  if (colorTok) for (const dot of inst.findAll((n) => n.type === 'ELLIPSE')) dot.fills = [paint(colorTok)]; // instance override
  return inst;
};

const variants = [];
const groups = Object.entries(SPEC.variants).map(([variant, [fill, fillHover, fillPress, text, border]]) =>
  ({ variant, on: false, fill, fillHover, fillPress, border, text, textOver: text, icon: SPEC.iconColor[variant], iconOver: SPEC.iconColor[variant] }));
if (SPEC.variants[SPEC.selected.variant]) {
  const [fill, fillHover, fillPress, color, colorOver] = SPEC.selected.look;
  groups.push({ variant: SPEC.selected.variant, on: true, fill, fillHover, fillPress, border: null, text: color, textOver: colorOver, icon: color, iconOver: colorOver });
}
for (const { variant, on, fill, fillHover, fillPress, border, ...color } of groups) {
  for (const [size, [heightTok, padTok, gapTok, textStyle, iconSize, roundedTok]] of Object.entries(SPEC.sizes)) {
    for (const [shape, shapeTok] of Object.entries(SPEC.shapes)) {
      for (const state of SPEC.states) {
        if (on && state === 'loading') continue;
        const name = N.props.variant + '=' + nm(variant) + ', ' + N.props.size + '=' + nm(size) + ', ' + N.props.shape + '=' + nm(shape) + ', ' + N.props.selected + '=' + (on ? 'True' : 'False') + ', ' + N.props.state + '=' + nm(state);
        if (existing.has(name)) { out.skipped++; continue; }
        const c = figma.createComponent();
        c.name = name;
        c.layoutMode = 'HORIZONTAL';
        c.primaryAxisSizingMode = 'AUTO';
        c.counterAxisSizingMode = 'FIXED';
        c.counterAxisAlignItems = 'CENTER';
        c.primaryAxisAlignItems = 'CENTER';
        c.resize(96, 40);
        c.primaryAxisSizingMode = 'AUTO'; // resize() resets sizing to FIXED
        c.setBoundVariable('height', v(heightTok));
        const pill = shape === 'pill' ? SPEC.pill[size] : null, pad = v(pill ? pill[0] : padTok);
        c.setBoundVariable('paddingLeft', pad); c.setBoundVariable('paddingRight', pad);
        c.setBoundVariable('itemSpacing', v(gapTok));
        const radius = shapeTok ?? roundedTok;
        for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(k, v(radius));
        // fills / strokes by state
        const isDisabled = state === 'disabled', over = state === 'hovered' || state === 'pressed';
        const fillTok = isDisabled ? SPEC.disabled.fill : state === 'hovered' ? fillHover : state === 'pressed' ? fillPress : fill;
        c.fills = fillTok ? [paint(fillTok)] : [];
        if (border && !isDisabled) { c.strokes = [paint(border)]; c.strokeAlign = 'INSIDE'; for (const k of ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) c.setBoundVariable(k, v(SPEC.borderWidth)); }
        else c.strokes = [];
        if (state === 'focused') c.clipsContent = false; // the Focus Ring instance (added after the children) sits 2px outside
        // children: iconStart (or spinner when loading), label, iconEnd
        // disabled: icon.disabled in every variant (primary / danger approved 2026-10-06, the rest 2026-10-23, DEV-110)
        const iconColor = isDisabled ? SPEC.disabled.icon : over ? color.iconOver : color.icon;
        const start = state === 'loading' ? spinnerInstance(iconSize, iconColor) : iconInstance(iconSize, SPEC.icon, N.props.iconBefore, iconColor);
        c.appendChild(start); start.visible = state === 'loading'; start.isExposedInstance = true;
        const t = figma.createText(); t.name = N.props.label; t.textStyleId = styles[textStyle].id; t.characters = SPEC.label;
        t.fills = [paint(isDisabled ? SPEC.disabled.text : over ? color.textOver : color.text)];
        c.appendChild(t);
        const end = iconInstance(iconSize, SPEC.icon, N.props.iconAfter, iconColor);
        c.appendChild(end); end.visible = false; end.isExposedInstance = true;
        if (pill) { __intoSlot(start, 'start', v(pill[1])); __intoSlot(end, 'end', v(pill[1])); }
        if (state === 'focused') focusRing(c, SPEC.focus.radius[radius]);
        variants.push(c);
      }
    }
  }
}
if (set) { for (const c of variants) set.appendChild(c); } // appended components become variants of the existing set
else {
  set = figma.combineAsVariants(variants, page);
  set.name = 'Button';
  set.description = 'Variant: Primary は画面に 1 つ / Default が標準 / Secondary は Default の隣の副次操作（枠つき）/ Tertiary は面なしの控えめな操作 / Danger は破壊的操作。Size Small 32 · Medium 40 · Large 48（TextField と同じ段）、アイコンと Spinner は 16 · 16 · 20。Shape Rounded（Small 8px、Medium・Large 12px、squircle）/ Pill。Disabled は全 Variant 共通。Selected はオンの状態で、どの Variant でも同じ見た目なので Default にだけ置く。icon-only は IconButton を使う。Label 必須。実装: <Button variant size shape iconBefore iconAfter loading fullWidth pressed>';
}
// component properties (boolean/text) on the set, wired to the layers.
// Figma bug (forum "Issue with Text property overriding text styles in component sets"): once text layers are linked to the
// same TEXT property, any later text-style / decoration write on one of them is applied to all of them at commit time, and
// newly linked layers adopt the property's style. So the Label property is (re)created only after every label has its final
// style, all labels are linked in one go, and nothing touches a label afterwards.
const propKey = (name) => Object.keys(set.componentPropertyDefinitions).find((k) => k === name || k.startsWith(name + '#'));
// Nothing added → the set is unchanged, so the Label property is kept as is. Otherwise deleting it drops every instance's
// Label override (e.g. "Primary" / "Saving"), so the overrides are saved before and restored after.
let pLabel = propKey(N.props.label);
if (!pLabel || variants.length) {
  const saved = [];
  if (pLabel) {
    for (const c of set.children) for (const inst of await c.getInstancesAsync()) {
      const p = inst.componentProperties[pLabel];
      if (p && p.value !== set.componentPropertyDefinitions[pLabel].defaultValue) saved.push([inst, p.value]);
    }
    set.deleteComponentProperty(pLabel);
  }
  pLabel = set.addComponentProperty(N.props.label, 'TEXT', SPEC.label);
  for (const c of set.children) c.findChild((n) => n.name === N.props.label).componentPropertyReferences = { characters: pLabel };
  for (const [inst, value] of saved) inst.setProperties({ [pLabel]: value });
  out.restoredLabels = saved.length;
}
const pStart = propKey(N.props.iconBefore) ?? set.addComponentProperty(N.props.iconBefore, 'BOOLEAN', false);
const pEnd = propKey(N.props.iconAfter) ?? set.addComponentProperty(N.props.iconAfter, 'BOOLEAN', false);
for (const c of variants) {
  const isLoading = c.name.includes(N.props.state + '=' + nm('loading'));
  const holder = (name) => __holder(__layers(c).find((n) => n.name === name));
  if (!isLoading) holder(N.props.iconBefore).componentPropertyReferences = { visible: pStart };
  holder(N.props.iconAfter).componentPropertyReferences = { visible: pEnd };
}
// grid (decision 2026-10-06): rows = variant, then Selected (size × shape inside each block), columns = state
const sizes = Object.keys(SPEC.sizes), shapes = Object.keys(SPEC.shapes), variantsK = SPEC.variantOrder;
const colW = 160, rowH = 72, pad = 32, groupGap = 32;
for (const c of set.children) {
  const m = Object.fromEntries(c.name.split(', ').map((kv) => kv.split('=')));
  const key = (val) => Object.keys(N.values).find((k) => N.values[k] === val) ?? val;
  const vi = m[N.props.selected] === 'True' ? variantsK.length : variantsK.indexOf(key(m[N.props.variant])); // the Selected rows come last
  const row = vi * sizes.length * shapes.length + sizes.indexOf(key(m[N.props.size])) * shapes.length + shapes.indexOf(key(m[N.props.shape]));
  const col = SPEC.states.indexOf(key(m[N.props.state]));
  c.x = pad + col * colW; c.y = pad + row * rowH + vi * groupGap;
}
set.resizeWithoutConstraints(pad * 2 + SPEC.states.length * colW, pad * 2 + (variantsK.length + 1) * sizes.length * shapes.length * rowH + variantsK.length * groupGap);
out.added = variants.length; out.total = set.children.length; out.id = set.id; out.props = Object.keys(set.componentPropertyDefinitions);
return out;`;

// `--swap-spinner`: in-place update of an existing (hand-tuned) Button set — replace the Icon/Loader Circle instance of every
// State=Loading variant with a Spinner instance of the same size. Nothing else is touched, so manual edits survive.
const swap = String.raw`${SLOT_LIB}
const WORDS = __WORDS__;
const out = { swapped: [], skipped: [] };
const spinnerPage = figma.root.children.find((p) => p.name === 'Spinner');
await figma.setCurrentPageAsync(spinnerPage);
const spinnerSet = spinnerPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Spinner');
const page = figma.root.children.find((p) => p.name === 'Button');
await figma.setCurrentPageAsync(page);
const set = page.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
for (const c of set.children) {
  if (!c.name.includes('State=Loading')) continue;
  const old = __layers(c).find((n) => n.type === 'INSTANCE' && n.name !== 'Icon After');
  if (!old || old.mainComponent?.parent?.name === 'Spinner') { out.skipped.push(c.name); continue; }
  const word = WORDS[Math.round(old.width)];
  if (!word) { out.skipped.push(c.name + ': icon width ' + old.width); continue; }
  const inst = spinnerSet.children.find((n) => n.name === 'Size=' + word).createInstance();
  inst.name = 'Spinner';
  old.parent.insertChild(old.parent.children.indexOf(old), inst);
  old.remove();
  out.swapped.push(c.name + ' → ' + word);
}
return out;`;

// `--swap-focus`: in-place update of an existing Button set — drop the two drop-shadow effects of every State=Focused variant,
// remove any earlier Focus Ring instance, and add one from the single Focus Ring component, absolutely positioned 2px outside
// the button with the corner radius overridden to button radius + 2.
const swapFocus = String.raw`
const INSET = __INSET__;
const out = { swapped: [], skipped: [] };
const focusPage = figma.root.children.find((p) => p.name === 'Focus Ring');
await figma.setCurrentPageAsync(focusPage);
const focusComp = focusPage.findOne((n) => n.type === 'COMPONENT' && n.name === 'Focus Ring');
if (!focusComp) throw new Error('Focus Ring component missing: run figma/focus-ring-stage.js first');
const page = figma.root.children.find((p) => p.name === 'Button');
await figma.setCurrentPageAsync(page);
const set = page.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
for (const c of set.children) {
  if (!c.name.includes('State=Focused')) continue;
  for (const old of c.children.filter((n) => n.type === 'INSTANCE' && n.name === 'Focus Ring')) old.remove();
  c.effects = []; c.clipsContent = false;
  const radius = c.topLeftRadius >= 9999 ? 9999 : c.topLeftRadius + INSET;
  const ring = focusComp.createInstance(); ring.name = 'Focus Ring';
  ring.cornerRadius = radius;
  c.appendChild(ring);
  ring.layoutPositioning = 'ABSOLUTE';
  ring.x = -INSET; ring.y = -INSET;
  ring.resize(c.width + INSET * 2, c.height + INSET * 2);
  ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  out.swapped.push(c.name + ' → r' + radius);
}
return out;`;

// `--recolor-disabled`: in-place update of an existing Button set — bind the Icon Before / Icon After glyphs of every
// State=Disabled variant to icon.disabled (2026-10-23 decision, DEV-110). Hidden instances expose no children to the API,
// so each icon is shown while it is recoloured and its visibility is put back afterwards.
const recolorDisabled = String.raw`${SLOT_LIB}
const ICON = __ICON__;
const out = { recolored: [], skipped: [] };
const vars = await figma.variables.getLocalVariablesAsync();
const icon = vars.find((x) => x.name === ICON);
if (!icon) throw new Error('variable missing: ' + ICON);
const paint = figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', icon);
const page = figma.root.children.find((p) => p.name === 'Button');
await figma.setCurrentPageAsync(page);
const set = page.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
for (const c of set.children) {
  if (!c.name.includes('State=Disabled')) continue;
  for (const inst of __layers(c).filter((n) => n.type === 'INSTANCE' && (n.name === 'Icon Before' || n.name === 'Icon After'))) {
    const box = __holder(inst), visible = box.visible;
    box.visible = true;
    const glyphs = inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION');
    for (const g of glyphs) g.fills = [paint];
    box.visible = visible;
    if (glyphs.length) out.recolored.push(c.name + ' / ' + inst.name + ' (' + glyphs.length + ')');
    else out.skipped.push(c.name + ' / ' + inst.name + ': no glyph');
  }
}
return out;`;

// `--pill-insets`: in-place update of an existing Button set (2027-01-02, DEV-1402) — the padding of every Shape=Pill variant goes one
// step up, and Icon Before / Spinner / Icon After move into their slots. Layers keep their ids, so instances keep their overrides.
// A second run changes nothing.
const pillInsets = String.raw`${ORIGINAL_LIB}${SLOT_LIB}
const PILL = __PILL__;
const out = { variants: 0, slots: 0, rebound: 0 };
const vars = await figma.variables.getLocalVariablesAsync();
const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
const page = figma.root.children.find((p) => p.name === 'Button');
await figma.setCurrentPageAsync(page);
const set = __originalSet(page, 'Button');
if (!set) throw new Error('Button set missing: run figma/button-stage.js first');
for (const c of set.children) {
  const look = Object.fromEntries(c.name.split(', ').map((kv) => kv.split('=')));
  if (look.Shape !== 'Pill') continue;
  const [pad, width] = PILL[look.Size]; out.variants++;
  for (const k of ['paddingLeft', 'paddingRight']) if (c.boundVariables[k]?.id !== v(pad).id) { c.setBoundVariable(k, v(pad)); out.rebound++; }
  for (const [name, side] of [['Icon Before', 'start'], ['Spinner', 'start'], ['Icon After', 'end']]) {
    const layer = __layers(c).find((n) => n.name === name);
    if (!layer) continue;
    if (__holder(layer) === layer) out.slots++;
    __intoSlot(layer, side, v(width));
  }
}
out.id = set.id;
return out;`;

if (process.argv.includes('--pill-insets')) process.stdout.write(pillInsets.replace('__PILL__', JSON.stringify(Object.fromEntries(Object.entries(SPEC.pill).map(([k, x]) => [SIZE_WORDS[k], x])))));
else if (process.argv.includes('--recolor-disabled')) process.stdout.write(recolorDisabled.replace('__ICON__', JSON.stringify(SPEC.disabled.icon)));
else if (process.argv.includes('--swap-spinner')) process.stdout.write(swap.replace('__WORDS__', JSON.stringify({ 16: SIZE_WORDS.sm, 20: SIZE_WORDS.md, 24: SIZE_WORDS.md })));
else if (process.argv.includes('--swap-focus')) process.stdout.write(swapFocus.replace('__INSET__', String(SPEC.focus.inset)));
else process.stdout.write(script.replace('__SPEC__', JSON.stringify(SPEC)));
