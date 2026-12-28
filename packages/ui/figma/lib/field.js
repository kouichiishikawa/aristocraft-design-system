// Shared `use_figma` snippet for the form field components (Field Label, Support Text, Text Field, Text Area).
// A *-stage.js script embeds fieldLib() and calls `await buildField(spec)`. Every value is the name of a Figma variable,
// Text Style or component.
//
// A component that exists is updated in place, wherever it is (inside a document frame, renamed "(old)"): the component, its
// variants, layers and properties keep their ids, so instances stay linked and keep their overrides. Only when nothing exists
// is it created. Anything that needs a guess throws before the first write: two candidates, other variant properties, a
// variant or a layer that is missing (the API cannot add a variant with a slot to a set that is in use; clone one by hand).
// What sits in a slot, and the icons, are set only when the component is created.
//
// With `--check`, the script writes nothing: `changes` is the list of what differs between the file and the spec.
import { FIND_SET_LIB } from './label-set.js';

export const fieldLib = (check = process.argv.includes('--check')) => String.raw`${FIND_SET_LIB}
const CHECK = ${check}, out = { check: CHECK, changes: [] };
const __vars = await figma.variables.getLocalVariablesAsync();
const v = (name) => { const x = __vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));
const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const name of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD']) await figma.loadFontAsync(styles[name].fontName);
// Japanese falls back to Noto Sans JP. When Figma cannot load it, the text is made without any glyphs → stop here (2026-12-25)
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style });
const open = async (name) => { const p = figma.root.children.find((x) => x.name === name); if (!p) throw new Error('page missing: ' + name); await figma.setCurrentPageAsync(p); return p; };
// The exact name wins. Without one, a component renamed "(old)" is the original (AGENTS.md); two of those need a decision.
const main = async (page, name) => {
  const all = (await open(page)).findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] }).filter((x) => x.parent.type !== 'COMPONENT_SET'), exact = all.find((x) => x.name === name);
  const old = exact ? [] : all.filter((x) => x.name.replace(/( \(old\))+$/, '') === name);
  if (old.length > 1) throw new Error(name + ': more than one candidate, rename or delete the ones not to use: ' + old.map((x) => x.id).join(' / '));
  if (!exact && !old.length) throw new Error('component missing: ' + name);
  return exact ?? old[0];
};

// Writes, only where the file differs from the spec.
const where = (n) => { const path = []; for (let x = n; x && !['PAGE', 'COMPONENT_SET'].includes(x.type); x = x.parent) { path.unshift(x.name); if (x.type === 'COMPONENT') break; } return path.join(' / '); };
const write = (n, what, run) => { out.changes.push(where(n) + ': ' + what); if (!CHECK) run(); };
const put = (n, k, x) => { if (typeof x === 'number' ? Math.abs(n[k] - x) > 0.001 : n[k] !== x) write(n, k, () => { n[k] = x; }); };
const bind = (n, map) => { for (const [k, name] of Object.entries(map)) if (n.boundVariables?.[k]?.id !== v(name).id) write(n, k + ' → ' + name, () => n.setBoundVariable(k, v(name))); return n; };
const color = (n, k, name) => { // k = fills | strokes, name = a variable or undefined for none. The opacity is not compared: it reads as the alpha of the variable.
  const p = n[k], same = name ? p.length === 1 && p[0].visible !== false && p[0].boundVariables?.color?.id === v(name).id : p.length === 0;
  if (!same) write(n, k + ' → ' + name, () => { n[k] = name ? [paint(name)] : []; });
};
const key = (props, name) => Object.keys(props).find((x) => x === name || x.startsWith(name + '#'));
const props = (inst, map) => {
  for (const [name, x] of Object.entries(map)) { const k = key(inst.componentProperties, name); if (!k) throw new Error('no prop ' + name); if (inst.componentProperties[k].value !== x) write(inst, name, () => inst.setProperties({ [k]: x })); }
  return inst;
};
const padAll = (n, x, y) => bind(n, { paddingLeft: x, paddingRight: x, paddingTop: y, paddingBottom: y });
const layer = (c, path) => path.split('/').reduce((n, name) => n?.children.find((x) => x.name === name), c);

// Makers, used only when a component is created.
const auto = (name, dir, gap) => { const f = figma.createAutoLayout(dir, { name }); f.fills = []; f.clipsContent = false; if (gap) bind(f, { itemSpacing: gap }); return f; };
const text = (name, style, chars, ink) => { const t = figma.createText(); t.name = name; t.textStyleId = styles[style].id; t.characters = chars; t.fills = [paint(ink)]; return t; };
const fillText = (t) => { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; };
const variant = (set, name) => { const c = set.children.find((x) => x.name === name); if (!c) throw new Error(set.name + ' has no variant ' + name); return c; };
const component = (dir) => { // width 240 = the default when dropped on the canvas; the place it is put in decides the real width
  const c = figma.createComponent(); c.layoutMode = dir; c.fills = []; c.strokes = []; c.clipsContent = false;
  c.resize(240, 40); c.primaryAxisSizingMode = dir === 'VERTICAL' ? 'AUTO' : 'FIXED'; c.counterAxisSizingMode = dir === 'VERTICAL' ? 'FIXED' : 'AUTO';
  return c;
};
const slot = (c, parent, name, fill) => { // createSlot adds it to the component; it may then be nested in a frame
  const s = c.createSlot(); s.name = name; s.layoutMode = 'HORIZONTAL'; s.primaryAxisSizingMode = 'AUTO'; s.counterAxisSizingMode = 'AUTO'; s.counterAxisAlignItems = 'CENTER'; s.fills = []; s.strokes = []; s.clipsContent = false;
  parent.appendChild(s); if (fill) s.layoutSizingHorizontal = 'FILL'; return s;
};
const loadIcons = async (names) => {
  const set = await main('Icons', 'Icon'), glyphs = {};
  for (const n of names) glyphs[n] = (await main('Icons', n)).id;
  return (size, glyph, name, ink) => {
    const i = props(variant(set, 'Size=' + size).createInstance(), { Glyph: glyphs[glyph] }); i.name = name;
    for (const s of i.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) s.fills = [paint(ink)];
    return i;
  };
};
const exposed = (c, inst, name) => { inst.name = name; c.appendChild(inst); inst.isExposedInstance = true; return inst; };

// The box of a field: transparent, inside stroke (the stroke never takes part in the layout, so 1px and 2px keep the text in place)
const FIELD_LOOK = {
  Default: { stroke: 'Color/Border/Default', width: 'Border/Width/Default' },
  Hovered: { stroke: 'Color/Border/Default', width: 'Border/Width/Default', fill: 'Color/Background/Neutral/Subtle/Hovered' },
  Focused: { stroke: 'Color/Border/Focused', width: 'Border/Width/Focused' },
  Invalid: { stroke: 'Color/Border/Status/Error', width: 'Border/Width/Default' },
  Disabled: { stroke: 'Color/Border/Disabled', width: 'Border/Width/Default', fill: 'Color/Background/Disabled' },
  'Read Only': { fill: 'Color/Background/Neutral/Subtlest' },
};
const STATES = Object.keys(FIELD_LOOK);
const dress = (f, state, radius, pill) => {
  const L = FIELD_LOOK[state];
  color(f, 'fills', L.fill); color(f, 'strokes', L.stroke); put(f, 'strokeAlign', 'INSIDE'); put(f, 'strokesIncludedInLayout', false);
  if (L.width) bind(f, { strokeTopWeight: L.width, strokeRightWeight: L.width, strokeBottomWeight: L.width, strokeLeftWeight: L.width });
  bind(f, { topLeftRadius: radius, topRightRadius: radius, bottomLeftRadius: radius, bottomRightRadius: radius }); put(f, 'cornerSmoothing', pill ? 0 : 0.6);
};
const valueColor = (state, filled) => (state === 'Disabled' ? 'Color/Text/Disabled' : filled ? 'Color/Text/Default' : 'Color/Text/Subtlest');

// spec = { page, name, description, x, y, isSet, size?: [w, h],
//          items: [{ name, x, y, layers: [path of every layer that update and links use], … }],
//          create(item) → component with all layers, update(component, item) → puts the values of the spec on it,
//          links: [[layer path, property, 'visible' | 'characters', default]], slot?: { description, preferredValues } }
async function buildField(spec) {
  let owner = await findLabelSet({ name: spec.name, variant: spec.isSet });
  const pairs = (name) => name.split(',').map((x) => x.trim()).sort(), axes = (name) => pairs(name).map((x) => x.split('=')[0]).join();
  if (!owner && CHECK) throw new Error('component missing: ' + spec.name);
  if (owner) {
    const fail = (why) => { throw new Error(spec.name + ' (' + owner.id + '): ' + why); }, byKey = new Map();
    for (const c of spec.isSet ? owner.children : []) {
      const k = pairs(c.name).join();
      if (axes(c.name) !== axes(spec.items[0].name)) fail('variant properties differ: ' + c.name);
      if (byKey.has(k)) fail('two variants are ' + c.name);
      byKey.set(k, c);
    }
    for (const i of spec.items) {
      const k = pairs(i.name).join();
      i.c = spec.isSet ? byKey.get(k) : owner; byKey.delete(k);
      if (!i.c) fail('variant missing: ' + i.name);
      for (const path of i.layers) if (!layer(i.c, path)) fail('layer missing or renamed: ' + i.name + ' / ' + path);
    }
    out.extra = [...byKey.values()].map((c) => c.name); // variants added by hand stay as they are
    let page = owner; while (page.type !== 'PAGE') page = page.parent;
    await figma.setCurrentPageAsync(page); out.page = page.id;
    put(owner, 'name', spec.name);
  } else {
    let page = figma.root.children.find((x) => x.name === spec.page);
    if (!page) { page = figma.createPage(); page.name = spec.page; figma.root.insertChild(figma.root.children.findIndex((x) => x.name === '——— Internal ———'), page); }
    await figma.setCurrentPageAsync(page); out.page = page.id; out.created = true;
    for (const i of spec.items) { i.c = spec.create(i); i.c.name = i.name; }
    if (spec.isSet) { owner = figma.combineAsVariants(spec.items.map((i) => i.c), page); owner.name = spec.name; owner.fills = []; owner.strokes = []; } else { owner = spec.items[0].c; page.appendChild(owner); }
    owner.x = spec.x; owner.y = spec.y;
  }
  for (const i of spec.items) { spec.update(i.c, i); if (spec.isSet) { put(i.c, 'x', i.x); put(i.c, 'y', i.y); } }
  if (spec.size && !out.extra?.length && (owner.width !== spec.size[0] || owner.height !== spec.size[1])) write(owner, 'size', () => owner.resizeWithoutConstraints(...spec.size));
  // Figma returns < and > of a description as &lt; and &gt;
  if (owner.description.replace(/&lt;/g, '<').replace(/&gt;/g, '>') !== spec.description) write(owner, 'description', () => { owner.description = spec.description; });
  // One property for all variants. TEXT properties come last, after every Text Style is set (see lib/label-set.js)
  for (const [path, name, ref, def] of spec.links) {
    let k = key(owner.componentPropertyDefinitions, name);
    if (!k) write(owner, 'property ' + name, () => { k = owner.addComponentProperty(name, ref === 'visible' ? 'BOOLEAN' : 'TEXT', def); });
    else if (owner.componentPropertyDefinitions[k].defaultValue !== def) write(owner, 'default of ' + name, () => { k = owner.editComponentProperty(k, { defaultValue: def }); });
    for (const i of spec.items) { const n = layer(i.c, path); if (n && n.componentPropertyReferences?.[ref] !== k) write(n, ref + ' → ' + name, () => { n.componentPropertyReferences = { ...(n.componentPropertyReferences ?? {}), [ref]: k }; }); }
  }
  if (spec.slot) for (const [k, d] of Object.entries(owner.componentPropertyDefinitions)) if (d.type === 'SLOT') {
    const ids = (list) => (list ?? []).map((x) => x.key).join();
    if (d.description !== spec.slot.description || (spec.slot.preferredValues && ids(d.preferredValues) !== ids(spec.slot.preferredValues))) write(owner, 'slot ' + k, () => owner.editComponentProperty(k, spec.slot));
  }
  return { id: owner.id, count: spec.items.length };
}
const report = () => ({ ...out, count: out.changes.length, changes: out.changes.slice(0, 40) });`;
