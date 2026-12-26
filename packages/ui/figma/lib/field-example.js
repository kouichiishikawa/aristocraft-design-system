// Shared `use_figma` snippet for the Example section of the Text Field and Text Area pages (needs lib/page.js first).
//   await fieldExample(canvasParentId, rows) fills the Light and Dark canvases. rows = [[column, …], …], column = [item, …]
//   item = { note } | { set, variant, props, label, support, slots: { Before: [part, …] }, tight: 'Left' | 'Right' }
//   part = { text } | { icon, size } | { button, variant } | { iconButton, variant } | { card, meta, radius }
export const FIELD_EXAMPLE_LIB = String.raw`
async function fieldExample(exampleId, rows, pageName) {
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/MD', 'Font/Label/SM', 'Font/Body/SM', 'Font/Body/MD']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const items = rows.flat(2), parts = items.flatMap((i) => Object.values(i.slots ?? {}).flat());
  const sets = await __resolveSets(new Set(['Icon', 'Button', 'Icon Button', ...items.filter((i) => i.set).map((i) => i.set), ...parts.map((p) => p.icon ?? p.iconButton ?? (p.card && 'Icon/File Text')).filter(Boolean)]));
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === pageName));
  const text = (style, chars, color) => { const t = figma.createText(); t.textStyleId = styles[style].id; t.characters = chars; t.fills = [__paint(color)]; return t; };
  const icon = (glyph, size, color) => { const i = __variantInstance(sets.Icon, 'Size=' + size, { Glyph: sets[glyph].id }); for (const s of i.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) s.fills = [__paint(color)]; return i; };
  const part = (p) => {
    if (p.text) return text('Font/Body/MD', p.text, 'Color/Text/Subtle');
    if (p.icon) return icon(p.icon, p.size ?? 'Small', 'Color/Icon/Subtle');
    if (p.button) return __variantInstance(sets.Button, p.variant, { Label: p.button });
    if (p.iconButton) { const b = __variantInstance(sets['Icon Button'], p.variant, {}); __setProps(b.children.find((n) => n.name === 'Icon'), { Glyph: sets[p.iconButton].id }); return b; }
    const c = __al('Attachment', 'HORIZONTAL', 'Dimension/Space/200'); c.counterAxisAlignItems = 'CENTER'; c.fills = [__paint('Color/Background/Neutral/Default')]; __pad(c, 'Dimension/Space/200'); __radius(c, p.radius); c.cornerSmoothing = 0.6;
    c.appendChild(icon('Icon/File Text', 'Medium', 'Color/Icon/Subtle'));
    const l = __al('Text', 'VERTICAL'); c.appendChild(l); l.appendChild(text('Font/Label/MD', p.card, 'Color/Text/Default')); l.appendChild(text('Font/Label/SM', p.meta, 'Color/Text/Subtle'));
    return c;
  };
  const made = [];
  for (const canvas of (await figma.getNodeByIdAsync(exampleId)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of rows) {
    const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); r.layoutSizingHorizontal = 'FILL';
    for (const column of row) {
      const c = __al('Column', 'VERTICAL', 'Dimension/Space/600'); r.appendChild(c); c.layoutSizingHorizontal = 'FILL';
      for (const it of column) {
        if (it.note) { c.appendChild(text('Font/Body/SM', it.note, 'Color/Text/Subtle')); continue; }
        const i = __variantInstance(sets[it.set], it.variant); c.appendChild(i); i.layoutSizingHorizontal = 'FILL';
        const child = (name) => i.children.find((n) => n.name === name);
        if (it.label) __setProps(child('Field Label'), it.label);
        if (it.support) __setProps(child('Support Text'), it.support);
        __setProps(i, it.props); // after the texts: hidden layers of an instance cannot be read
        for (const [name, list] of Object.entries(it.slots ?? {})) {
          const s = () => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name);
          for (const old of [...s().children]) old.remove();
          for (const p of list) s().appendChild(part(p));
        }
        if (it.tight) child('Field').setBoundVariable('padding' + it.tight, __v('Dimension/Space/100'));
        made.push([i.id, i.type, Math.round(i.width)]);
      }
    }
  }
  return made;
}`;
