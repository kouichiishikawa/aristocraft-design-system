// Shared `use_figma` snippet for the small label components (Tag, Badge, Badge Count): a pill or rounded box with
// [Icon Before] Label [Remove]. A *-stage.js script embeds LABEL_SET_LIB and calls `await buildLabelSets([spec, …])`:
//   spec = { page, name, description, label, gap, radius, smoothing, icons: boolean, remove: boolean,
//            variant: 'Color={group}, Size={size}, State={col}' (null = a single component, not a set),
//            sizes:  { Medium: { height, pad, style, icon, minWidth?, slot? }, … }   rows inside a group, default first. slot = the
//                    width of the frames that let Icon Before and Remove stick out of the padding (lib/slot.js)
//            groups: [{ name, glyph?, cols: { Default: [fill, text], … } }]   blocks of rows; cols = the columns
//            ringCol?: the column that gets a Focus Ring,
//            grid: { colW, rowH, pad, groupGap } }                            the same numbers as in *-doc-stage.js
// Every value is the name of a Figma variable / Text Style / component. Figma takes the top-left variant as the default.
//
// A component that exists is updated in place, wherever it is (inside a document frame, renamed "(old)"): the component, its
// variants, layers and properties keep their ids, so instances stay linked and keep their overrides. Missing variants are
// added; variants that are not in the spec are kept and moved under the grid. Only when nothing exists is it created.
// Anything that needs a guess (two candidates, other variant properties, …) throws before the first write.
// One id can change: when a label of a set needs a write or a variant is added, the Label property is made again (see
// `relabel`). The instances' texts are saved before and put back after.

import { SLOT_LIB } from './slot.js';

/** `findLabelSet(spec)`: the existing component, or null. */
export const FIND_SET_LIB = String.raw`
async function findLabelSet(spec) {
  const type = spec.variant ? 'COMPONENT_SET' : 'COMPONENT', hits = [], where = [];
  for (const p of figma.root.children) {
    await figma.setCurrentPageAsync(p); // pages load lazily
    for (const n of p.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
      if (n.parent.type === 'COMPONENT_SET' || n.name.trim().replace(/(\s*\(old\))+$/, '') !== spec.name) continue;
      hits.push(n); where.push(n.type + ' "' + n.name + '" ' + n.id + ' on page "' + p.name + '"');
    }
  }
  if (hits.length > 1) throw new Error(spec.name + ': more than one candidate, rename or delete the ones not to update: ' + where.join(' / '));
  if (hits.length && hits[0].type !== type) throw new Error(spec.name + ': expected a ' + type + ', found ' + where[0]);
  return hits[0] ?? null;
}`;

export const LABEL_SET_LIB = String.raw`${FIND_SET_LIB}${SLOT_LIB}
const __plain = (key) => key.replace(/#[^#]*$/, '');
const __propKey = (owner, name) => Object.keys(owner?.componentPropertyDefinitions ?? {}).find((k) => __plain(k) === name);
// Reads only: finds the component, pairs its variants and layers with the spec, and throws on anything ambiguous.
async function planLabelSet(spec) {
  const G = spec.grid ?? { colW: 0, rowH: 0, pad: 0, groupGap: 0 }, sizeNames = Object.keys(spec.sizes), colNames = Object.keys(spec.groups[0].cols);
  const items = spec.groups.flatMap((g, gi) => sizeNames.flatMap((size, r) => colNames.map((col, ci) => ({
    ...spec.sizes[size], glyph: g.glyph, fill: g.cols[col][0], text: g.cols[col][1], ring: col === spec.ringCol,
    name: spec.variant ? spec.variant.replace('{group}', g.name).replace('{size}', size).replace('{col}', col) : spec.name,
    x: G.pad + ci * G.colW, y: G.pad + (gi * sizeNames.length + r) * G.rowH + gi * G.groupGap,
  }))));
  const owner = await findLabelSet(spec), fail = (why) => { throw new Error(spec.name + ' (' + owner.id + '): ' + why); };
  const wanted = [['Label', 'TEXT', 'characters'], ...(spec.icons ? [['Icon Before', 'INSTANCE', 'visible']] : []), ...(spec.remove ? [['Remove', 'INSTANCE', 'visible']] : [])];
  if (owner) for (const [name, , field] of wanted) {
    const keys = Object.keys(owner.componentPropertyDefinitions).filter((k) => __plain(k) === name), type = field === 'visible' ? 'BOOLEAN' : 'TEXT';
    if (keys.length > 1) fail('two properties are called ' + name);
    if (keys.length && owner.componentPropertyDefinitions[keys[0]].type !== type) fail('the property ' + name + ' is not ' + type);
  }
  const layersOf = (c) => Object.fromEntries([...wanted, ...(c.children.some((n) => n.name === 'Focus Ring') ? [['Focus Ring', 'INSTANCE']] : [])].map(([name, type, field]) => {
    let hits = __layers(c).filter((n) => n.name === name);
    if (!hits.length && field) hits = __layers(c).filter((n) => __plain(__holder(n).componentPropertyReferences?.[field] ?? '') === name); // the layer was renamed
    if (hits.length > 1) fail('two layers are called ' + name + ' in ' + c.name);
    if (hits.length && hits[0].type !== type) fail('the layer ' + name + ' in ' + c.name + ' is not ' + type);
    return [name, hits[0]];
  }));
  // Variants are matched by their properties, not by the order in which the name lists them.
  const pairs = (name) => name.split(',').map((x) => x.trim()).sort(), axes = (name) => pairs(name).map((x) => x.split('=')[0]).join(', ');
  const variants = owner && spec.variant ? owner.children : owner ? [owner] : [], byKey = new Map();
  for (const c of variants) {
    if (spec.variant && axes(c.name) !== axes(spec.variant)) fail('variant properties differ: ' + c.name);
    const key = spec.variant ? pairs(c.name).join(', ') : spec.name;
    if (byKey.has(key)) fail('two variants are ' + c.name);
    byKey.set(key, c);
  }
  for (const i of items) { const key = spec.variant ? pairs(i.name).join(', ') : spec.name; i.c = byKey.get(key); byKey.delete(key); }
  const layers = new Map(variants.map((c) => [c, layersOf(c)]));
  for (const i of items) if (i.c && !layers.get(i.c).Label) fail('no Label layer in ' + i.c.name);
  return { spec, G, sizeNames, colNames, items, owner, variants, layers, wanted, extra: [...byKey.values()] };
}
async function buildLabelSets(specs) {
  const plans = [], out = [];
  for (const spec of specs) plans.push(await planLabelSet(spec));
  for (const plan of plans) out.push(await buildLabelSet(plan));
  return out;
}
async function buildLabelSet({ spec, G, sizeNames, colNames, items, owner, variants, layers, wanted, extra }) {
  const out = { existing: !!owner, foundAs: owner?.name, extra: extra.map((c) => c.name) };
  const vars = await figma.variables.getLocalVariablesAsync();
  const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
  const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const name of new Set(items.map((i) => i.style))) await figma.loadFontAsync(styles[name].fontName);
  // Write only what differs, so a second run leaves the file as it is.
  const put = (n, k, x) => { if (n[k] !== x) n[k] = x; };
  const bind = (n, k, name) => { if (n.boundVariables?.[k]?.id !== v(name).id) n.setBoundVariable(k, v(name)); };
  const painted = (n, name) => { const f = n.fills; return Array.isArray(f) && f.length === 1 && f[0].type === 'SOLID' && f[0].visible !== false && (f[0].opacity ?? 1) === 1 && f[0].boundVariables?.color?.id === v(name).id; };
  const fill = (n, name) => { if (!painted(n, name)) n.fills = [paint(name)]; };
  const open = async (name) => { const p = figma.root.children.find((x) => x.name === name); if (!p) throw new Error('page missing: ' + name); await figma.setCurrentPageAsync(p); return p; };
  // The components it uses: the exact name wins. Without one, a component renamed "(old)" is the original; two of those need a decision.
  const part = (p, type, name) => {
    const all = p.findAll((n) => n.type === type && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name), exact = all.find((n) => n.name === name);
    if (!exact && all.length > 1) throw new Error(name + ': more than one candidate, rename or delete the ones not to use: ' + all.map((n) => n.id).join(' / '));
    if (!all.length) throw new Error('component missing: ' + name);
    return exact ?? all[0];
  };
  let iconSet, glyphProp, glyphs, ringComp;
  if (spec.icons) {
    const p = await open('Icons');
    iconSet = part(p, 'COMPONENT_SET', 'Icon');
    glyphProp = Object.keys(iconSet.componentPropertyDefinitions).find((k) => k.startsWith('Glyph'));
    glyphs = Object.fromEntries([...new Set([...items.map((i) => i.glyph), ...(spec.remove ? ['Icon/X'] : [])])].map((name) => [name, part(p, 'COMPONENT', name).id]));
  }
  if (items.some((i) => i.ring)) ringComp = part(await open('Focus Ring'), 'COMPONENT', 'Focus Ring');
  let page = owner;
  while (page && page.type !== 'PAGE') page = page.parent;
  page ??= figma.root.children.find((p) => p.name === spec.page);
  if (!page) { // one page per component, after the other components
    page = figma.createPage(); page.name = spec.page;
    figma.root.insertChild(figma.root.children.findIndex((p) => p.name === '——— Internal ———'), page);
  }
  await figma.setCurrentPageAsync(page);
  // What the instances override (text, shown layers, glyphs), read before the first write and put back at the end if it was lost.
  const saved = [], valueOf = (inst, layer, name, field) => {
    const key = __propKey(owner, name), sub = __layers(inst).find((n) => n.id.endsWith(';' + layer.id));
    return { sub, value: key && __holder(layer).componentPropertyReferences?.[field] === key ? inst.componentProperties[key]?.value : __holder(sub)?.[field] };
  };
  for (const c of variants) for (const inst of await c.getInstancesAsync()) for (const [name, , field] of wanted) {
    const layer = layers.get(c)[name]; if (!layer) continue;
    const { sub, value } = valueOf(inst, layer, name, field);
    if (value !== undefined && value !== __holder(layer)[field]) saved.push({ inst, layer, name, field, value });
    const glyph = field === 'visible' && sub?.componentProperties?.[glyphProp]?.value;
    if (glyph && glyph !== layer.componentProperties[glyphProp]?.value) saved.push({ inst, layer, glyph });
  }
  if (owner) put(owner, 'name', spec.name);
  const recolor = (inst, color) => { // hidden instances expose no children to the API: show them while they are recoloured
    const parts = () => inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION'), box = __holder(inst), hidden = !box.visible && !parts().length;
    if (hidden) box.visible = true;
    for (const s of parts()) fill(s, color);
    if (hidden) box.visible = false;
  };
  const icon = async (c, inst, size, glyph, layer, color) => {
    const main = iconSet.children.find((n) => n.name === 'Size=' + size), added = !inst;
    if (added) inst = main.createInstance();
    else if ((await inst.getMainComponentAsync())?.id !== main.id) inst.swapComponent(main);
    put(inst, 'name', layer);
    if (inst.componentProperties[glyphProp].value !== glyphs[glyph]) inst.setProperties({ [glyphProp]: glyphs[glyph] });
    recolor(inst, color);
    if (added) { c.appendChild(inst); inst.visible = false; }
    return inst;
  };
  // Figma bug: once texts are linked to one TEXT property, a Text Style write on one of them is copied to all, and a text linked
  // later takes the property's style. So when a label of a set needs a write, or a variant is added, the property is deleted, the
  // labels are written, and all of them are linked to a new property in one go (the same way as button-stage.js).
  const labelOf = (c) => layers.get(c)?.Label, linked = variants.filter((c) => labelOf(c)?.componentPropertyReferences?.characters);
  let labelKey = __propKey(owner, 'Label');
  const relabel = !!labelKey && !!spec.variant && items.some((i) => !i.c || labelOf(i.c).textStyleId !== styles[i.style].id || !painted(labelOf(i.c), i.text) || labelOf(i.c).componentPropertyReferences?.characters !== labelKey);
  if (relabel) { owner.deleteComponentProperty(labelKey); labelKey = undefined; }
  const made = [];
  for (const i of items) {
    const c = i.c ?? figma.createComponent(), L = layers.get(c) ?? {}; put(c, 'name', i.name);
    put(c, 'layoutMode', 'HORIZONTAL'); put(c, 'primaryAxisAlignItems', 'CENTER'); put(c, 'counterAxisAlignItems', 'CENTER');
    if (!i.c) c.resize(64, 24); // resize() resets sizing to FIXED
    put(c, 'primaryAxisSizingMode', 'AUTO'); put(c, 'counterAxisSizingMode', 'FIXED');
    bind(c, 'height', i.height);
    if (i.minWidth) bind(c, 'minWidth', i.minWidth);
    bind(c, 'paddingLeft', i.pad); bind(c, 'paddingRight', i.pad); bind(c, 'itemSpacing', spec.gap);
    for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) bind(c, k, spec.radius);
    put(c, 'cornerSmoothing', spec.smoothing); fill(c, i.fill); if (c.strokes.length) c.strokes = []; put(c, 'clipsContent', false);
    if (spec.icons) { L['Icon Before'] = await icon(c, L['Icon Before'], i.icon, i.glyph, 'Icon Before', i.text); put(L['Icon Before'], 'isExposedInstance', true); }
    const t = L.Label ?? figma.createText(); put(t, 'name', 'Label'); put(t, 'textStyleId', styles[i.style].id);
    if (!labelKey && t.characters !== spec.label) t.characters = spec.label;
    fill(t, i.text); if (!L.Label) c.appendChild(t);
    L.Label = t;
    if (spec.remove) L.Remove = await icon(c, L.Remove, i.icon, 'Icon/X', 'Remove', i.text);
    if (i.slot) for (const [name, side] of [['Icon Before', 'start'], ['Remove', 'end']]) if (L[name]) __intoSlot(L[name], side, v(i.slot));
    if (i.ring) { // Focus Ring over the whole tag, 2px larger on every side
      const r = L['Focus Ring'] ?? ringComp.createInstance(); put(r, 'name', 'Focus Ring'); put(r, 'cornerRadius', 9999);
      if (!L['Focus Ring']) c.appendChild(r);
      put(r, 'layoutPositioning', 'ABSOLUTE'); put(r, 'x', -2); put(r, 'y', -2);
      if (Math.abs(r.width - c.width - 4) > 0.01 || Math.abs(r.height - c.height - 4) > 0.01) r.resize(c.width + 4, c.height + 4);
      if (r.constraints?.horizontal !== 'STRETCH' || r.constraints?.vertical !== 'STRETCH') r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      L['Focus Ring'] = r;
    }
    const order = ['Icon Before', 'Label', 'Remove', 'Focus Ring'].map((n) => __holder(L[n])).filter(Boolean), at = order.map((n) => c.children.indexOf(n));
    if (at.some((x, k) => k && x < at[k - 1])) for (const n of order) c.appendChild(n); // a layer that was missing came in last
    layers.set(c, L); made.push(c);
  }
  if (!owner && spec.variant) { owner = figma.combineAsVariants(made, page); owner.name = spec.name; }
  else if (!owner) { owner = made[0]; page.appendChild(owner); owner.x = 0; owner.y = -200; }
  else if (spec.variant) for (const c of made) if (c.parent !== owner) owner.appendChild(c); // becomes a variant of the set
  if (spec.variant) { // variants that are not in the spec go under the grid
    const bottom = G.pad + spec.groups.length * sizeNames.length * G.rowH + (spec.groups.length - 1) * G.groupGap, rows = Math.ceil(extra.length / colNames.length);
    made.forEach((c, k) => { put(c, 'x', items[k].x); put(c, 'y', items[k].y); });
    extra.forEach((c, k) => { put(c, 'x', G.pad + (k % colNames.length) * G.colW); put(c, 'y', bottom + G.groupGap + Math.floor(k / colNames.length) * G.rowH); });
    const w = G.pad * 2 + colNames.length * G.colW, h = bottom + G.pad + (rows ? G.groupGap + rows * G.rowH : 0);
    if (owner.width !== w || owner.height !== h) owner.resizeWithoutConstraints(w, h);
    if (owner.fills.length) owner.fills = []; if (owner.strokes.length) owner.strokes = [];
  }
  owner.description = spec.description;
  // Link the texts last and all at once (see the bug above). Variants outside the spec are linked again if they were before.
  for (const [name, , field] of wanted) {
    const type = field === 'visible' ? 'BOOLEAN' : 'TEXT', value = field === 'visible' ? false : spec.label;
    let key = __propKey(owner, name);
    if (!key) key = owner.addComponentProperty(name, type, value);
    else if (owner.componentPropertyDefinitions[key].defaultValue !== value) key = owner.editComponentProperty(key, { defaultValue: value });
    for (const c of [...made, ...(name === 'Label' ? linked.filter((x) => extra.includes(x)) : [])]) {
      const n = __holder(layers.get(c)[name]), refs = n.componentPropertyReferences ?? {};
      if (refs[field] === key) continue;
      if (field === 'visible') put(n, 'visible', false);
      n.componentPropertyReferences = { ...refs, [field]: key };
    }
  }
  out.restored = 0;
  for (const { inst, layer, name, field, value, glyph } of saved) {
    if (glyph) {
      const sub = __layers(inst).find((n) => n.id.endsWith(';' + layer.id));
      if (sub && sub.componentProperties[glyphProp].value !== glyph) { sub.setProperties({ [glyphProp]: glyph }); out.restored++; }
    } else if (valueOf(inst, layer, name, field).value !== value) { inst.setProperties({ [__propKey(owner, name)]: value }); out.restored++; }
  }
  out.page = page.id; out.id = owner.id; out.count = made.length; out.added = items.filter((i) => !i.c).length; out.relabeled = relabel;
  return out;
}`;
