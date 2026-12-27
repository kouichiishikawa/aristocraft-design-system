// Prints the `use_figma` script that builds the "Link" set on the "Link" page: Variant 3 × State 4 + Default's Visited = 13.
//   node figma/link-stage.js → use_figma, then node figma/link-doc-stage.js → use_figma
// Design: docs/components/link.md. Every value is bound to a variable or Text Style. An existing set is renamed "(old)".
import { SIZE_WORDS, figmaName } from '@aristocraft/tokens/figma-name';

const T = figmaName;
const [plain, underlined] = [T('font.label.lg'), `${T('font.label.lg')} Underlined`]; // Underlined: Figma-only Text Style
const link = T('color.link.default'), hovered = T('color.link.hovered');
const subtle = T('color.text.subtle'), text = T('color.text.default');
// [Text Style, colour] per state. Pressed looks like Hovered; Focused = Default + Focus Ring.
const states = (rest, over) => ({ Default: rest, Hovered: over, Pressed: over, Focused: rest });
const SPEC = {
  page: 'Link', name: 'Link', label: 'Link', plain, underlined,
  variants: {
    Default: { ...states([underlined, link], [underlined, hovered]), Visited: [underlined, T('color.link.visited')] },
    Subtle: states([plain, subtle], [underlined, text]),
    Standalone: states([plain, link], [underlined, hovered]),
  },
  arrow: { Standalone: 'Icon/Arrow Right' }, external: 'Icon/Arrow Up Right', icon: SIZE_WORDS.sm, iconSize: T('dimension.size.400'),
  gap: T('dimension.space.100'), radius: T('dimension.radius.050'), ringRadius: T('dimension.radius.100'), // ring = link radius + 2px gap
  grid: { colW: 160, rowH: 72, pad: 32 }, // link-doc-stage.js uses the same numbers
  description: '本文・フッター・「制作の過程を読む」で使うテキストリンク。Defaultは本文の途中、Subtleはフッターや日付のまわり、Standaloneは段落の外に1つだけ置く。Externalは外のサイトへ新しいタブで開くとき。大きさはまわりの文字に合わせる（この部品は16px）。操作のきっかけにはButtonを使う。実装: <Link href variant external>',
};

const script = String.raw`
const S = __SPEC__, out = { renamed: [] };
const vars = await figma.variables.getLocalVariablesAsync();
const v = (name) => { const x = vars.find((y) => y.name === name); if (!x) throw new Error('variable missing: ' + name); return x; };
const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v(name));
const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const n of [S.plain, S.underlined]) await figma.loadFontAsync(styles[n].fontName);
const open = async (name) => { const p = figma.root.children.find((x) => x.name === name); if (!p) throw new Error('page missing: ' + name); await figma.setCurrentPageAsync(p); return p; };
const icons = await open('Icons');
const iconMain = icons.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon');
const glyphProp = Object.keys(iconMain.componentPropertyDefinitions).find((k) => k.startsWith('Glyph'));
const glyph = (name) => { const g = icons.findOne((n) => n.type === 'COMPONENT' && n.name === name); if (!g) throw new Error('glyph missing: ' + name); return g.id; };
const glyphs = Object.fromEntries([S.external, ...Object.values(S.arrow)].map((n) => [n, glyph(n)]));
const ringMain = (await open('Focus Ring')).findOne((n) => n.type === 'COMPONENT' && n.name === 'Focus Ring');
let page = figma.root.children.find((p) => p.name === S.page);
if (!page) { page = figma.createPage(); page.name = S.page; figma.root.insertChild(figma.root.children.findIndex((p) => p.name === '——— Internal ———'), page); }
await figma.setCurrentPageAsync(page);
for (const old of page.findAll((n) => n.type === 'COMPONENT_SET' && n.name === S.name)) { old.name += ' (old)'; out.renamed.push(old.id); }
const corners = (n, tok) => { for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(k, v(tok)); };
const icon = (name, layer, color) => {
  const i = iconMain.children.find((c) => c.name === 'Size=' + S.icon).createInstance();
  i.name = layer; i.setProperties({ [glyphProp]: glyphs[name] });
  // recolour while visible: hidden instances expose no children to the API
  for (const s of i.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) s.fills = [paint(color)];
  return i;
};
const made = [];
Object.entries(S.variants).forEach(([variant, cols], row) => Object.entries(cols).forEach(([state, [style, color]], col) => {
  const c = figma.createComponent(); c.name = 'Variant=' + variant + ', State=' + state;
  c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
  c.setBoundVariable('itemSpacing', v(S.gap)); corners(c, S.radius); c.fills = []; c.strokes = []; c.clipsContent = false;
  const t = figma.createText(); t.name = 'Label'; t.textStyleId = styles[style].id; t.characters = S.label; t.fills = [paint(color)]; c.appendChild(t);
  const ext = icon(S.external, 'External', color);
  if (S.arrow[variant]) {
    // External replaces the arrow, but a boolean can only show a layer: the slot is one icon wide, clips, and is aligned to
    // its end, so showing External pushes Arrow out of the slot to the left.
    const slot = figma.createAutoLayout('HORIZONTAL', { name: 'Arrow Slot' }); slot.fills = []; c.appendChild(slot);
    slot.appendChild(icon(S.arrow[variant], 'Arrow', color)); slot.appendChild(ext);
    slot.primaryAxisAlignItems = 'MAX'; slot.primaryAxisSizingMode = 'FIXED'; slot.clipsContent = true;
    slot.setBoundVariable('width', v(S.iconSize));
  } else c.appendChild(ext);
  ext.visible = false;
  if (state === 'Focused') { // Focus Ring over the whole link, 2px larger on every side
    const r = ringMain.createInstance(); r.name = 'Focus Ring'; c.appendChild(r); corners(r, S.ringRadius);
    r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, c.height + 4); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  }
  made.push([c, S.grid.pad + col * S.grid.colW, S.grid.pad + row * S.grid.rowH]);
}));
const set = figma.combineAsVariants(made.map(([c]) => c), page); set.name = S.name; set.fills = []; set.strokes = []; set.cornerRadius = 0;
for (const [c, x, y] of made) { c.x = x; c.y = y; }
set.resizeWithoutConstraints(S.grid.pad * 2 + 5 * S.grid.colW, S.grid.pad * 2 + 3 * S.grid.rowH); set.x = 0; set.y = 0;
set.description = S.description;
// Link the texts last and all at once: a later Text Style write on one linked text is copied to all of them (Figma bug)
const label = set.addComponentProperty('Label', 'TEXT', S.label), external = set.addComponentProperty('External', 'BOOLEAN', false);
for (const [c] of made) {
  c.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: label };
  c.findOne((n) => n.name === 'External').componentPropertyReferences = { visible: external };
}
out.page = page.id; out.set = set.id; out.count = made.length;
return out;`;
process.stdout.write(script.replace('__SPEC__', () => JSON.stringify(SPEC)));
