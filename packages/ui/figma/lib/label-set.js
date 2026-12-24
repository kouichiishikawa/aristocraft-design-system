// Shared `use_figma` snippet for the small label components (Tag, Badge, Badge Count): a pill or rounded box with
// [Icon Before] Label [Remove]. A *-stage.js script embeds LABEL_SET_LIB and calls `await buildLabelSet(spec)`:
//   spec = { page, name, description, label, gap, radius, smoothing, icons: boolean, remove: boolean,
//            variant: 'Color={group}, Size={size}, State={col}' (null = a single component, not a set),
//            sizes:  { Medium: { height, pad, style, icon, minWidth? }, … }   rows inside a group, default first
//            groups: [{ name, glyph?, cols: { Default: [fill, text], … } }]   blocks of rows; cols = the columns
//            ringCol?: the column that gets a Focus Ring,
//            grid: { colW, rowH, pad, groupGap } }                            the same numbers as in *-doc-stage.js
// Every value is the name of a Figma variable / Text Style / component. Figma takes the top-left variant as the default.
// An existing component of the same name is kept and renamed "(old)" (scripts never delete).
export const LABEL_SET_LIB = String.raw`
async function buildLabelSet(spec) {
  const out = { renamed: [] };
  const G = spec.grid ?? { colW: 0, rowH: 0, pad: 0, groupGap: 0 }, sizeNames = Object.keys(spec.sizes), colNames = Object.keys(spec.groups[0].cols);
  const items = spec.groups.flatMap((g, gi) => sizeNames.flatMap((size, r) => colNames.map((col, ci) => ({
    ...spec.sizes[size], glyph: g.glyph, fill: g.cols[col][0], text: g.cols[col][1], ring: col === spec.ringCol,
    name: spec.variant ? spec.variant.replace('{group}', g.name).replace('{size}', size).replace('{col}', col) : spec.name,
    x: G.pad + ci * G.colW, y: G.pad + (gi * sizeNames.length + r) * G.rowH + gi * G.groupGap,
  }))));
  const vars = await figma.variables.getLocalVariablesAsync();
  const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
  const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const name of new Set(items.map((i) => i.style))) await figma.loadFontAsync(styles[name].fontName);
  const open = async (name) => { const p = figma.root.children.find((x) => x.name === name); if (!p) throw new Error('page missing: ' + name); await figma.setCurrentPageAsync(p); return p; };
  let iconSet, glyphProp, glyphs, ringComp;
  if (spec.icons) {
    const p = await open('Icons');
    iconSet = p.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon');
    glyphProp = Object.keys(iconSet.componentPropertyDefinitions).find((k) => k.startsWith('Glyph'));
    glyphs = Object.fromEntries(p.findAll((n) => n.type === 'COMPONENT' && n.name.startsWith('Icon/')).map((n) => [n.name, n.id]));
  }
  if (items.some((i) => i.ring)) ringComp = (await open('Focus Ring')).findOne((n) => n.type === 'COMPONENT' && n.name === 'Focus Ring');
  let page = figma.root.children.find((p) => p.name === spec.page);
  if (!page) { // one page per component, after the other components
    page = figma.createPage(); page.name = spec.page;
    figma.root.insertChild(figma.root.children.findIndex((p) => p.name === '——— Internal ———'), page);
  }
  await figma.setCurrentPageAsync(page);
  for (const old of page.findAll((n) => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && n.name === spec.name)) { old.name += ' (old)'; out.renamed.push(old.id); }
  const icon = (size, glyph, layer, color) => {
    if (!glyphs[glyph]) throw new Error('glyph missing: ' + glyph);
    const inst = iconSet.children.find((c) => c.name === 'Size=' + size).createInstance();
    inst.name = layer; inst.setProperties({ [glyphProp]: glyphs[glyph] });
    // recolour while visible: hidden instances expose no children to the API
    for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) s.fills = [paint(color)];
    return inst;
  };
  const made = items.map((i) => {
    const c = figma.createComponent(); c.name = i.name;
    c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    c.resize(64, 24); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED'; // resize() resets sizing to FIXED
    c.setBoundVariable('height', v(i.height));
    if (i.minWidth) c.setBoundVariable('minWidth', v(i.minWidth));
    c.setBoundVariable('paddingLeft', v(i.pad)); c.setBoundVariable('paddingRight', v(i.pad)); c.setBoundVariable('itemSpacing', v(spec.gap));
    for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(k, v(spec.radius));
    c.cornerSmoothing = spec.smoothing; c.fills = [paint(i.fill)]; c.strokes = []; c.clipsContent = false;
    if (spec.icons) { const a = icon(i.icon, i.glyph, 'Icon Before', i.text); c.appendChild(a); a.visible = false; a.isExposedInstance = true; }
    const t = figma.createText(); t.name = 'Label'; t.textStyleId = styles[i.style].id; t.characters = spec.label; t.fills = [paint(i.text)]; c.appendChild(t);
    if (spec.remove) { const x = icon(i.icon, 'Icon/X', 'Remove', i.text); c.appendChild(x); x.visible = false; }
    if (i.ring) { // Focus Ring over the whole tag, 2px larger on every side
      const r = ringComp.createInstance(); r.name = 'Focus Ring'; r.cornerRadius = 9999; c.appendChild(r);
      r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, c.height + 4); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    }
    return c;
  });
  let owner = made[0];
  if (spec.variant) {
    owner = figma.combineAsVariants(made, page); owner.name = spec.name;
    made.forEach((c, k) => { c.x = items[k].x; c.y = items[k].y; });
    owner.resizeWithoutConstraints(G.pad * 2 + colNames.length * G.colW, G.pad * 2 + spec.groups.length * sizeNames.length * G.rowH + (spec.groups.length - 1) * G.groupGap); owner.fills = []; owner.strokes = [];
  } else { page.appendChild(owner); owner.x = 0; owner.y = -200; }
  owner.description = spec.description;
  // Link the texts last and all at once: a later Text Style write on one linked text is copied to all of them (Figma bug)
  const pLabel = owner.addComponentProperty('Label', 'TEXT', spec.label);
  for (const c of made) c.children.find((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  for (const [on, name] of [[spec.icons, 'Icon Before'], [spec.remove, 'Remove']]) if (on) {
    const p = owner.addComponentProperty(name, 'BOOLEAN', false);
    for (const c of made) c.children.find((n) => n.name === name).componentPropertyReferences = { visible: p };
  }
  out.page = page.id; out.id = owner.id; out.count = made.length;
  return out;
}`;
