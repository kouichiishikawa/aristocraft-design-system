// Shared `use_figma` snippet for the Example section of the Dialog and Drawer pages (needs lib/page.js first): a small screen with
// the blanket and the real component on it. The two slots of the instance are filled again, so this is also the check that they can be.
//   await overlayExample(out, pageName, setName, rows)   rows = [[screen, …], …]
//   screen = { caption, phone?, variant, title, content: [part, …], actions?: [part, …], h?: the height, when the content is too long }
//   part = { text } | { nav: [name, …] } (the first is the current page) | { chat: [[mine, text], …] } | { check, on } | { field: props, label? } | { button, look }
export const OVERLAY_EXAMPLE_LIB = String.raw`
async function overlayExample(out, pageName, setName, rows) {
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/MD', 'Font/Label/LG', 'Font/Body/SM', 'Font/Body/MD', 'Font/Body/XL', 'Font/Heading/MD']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set([setName, 'Button', 'Icon Button', 'Icon/Menu', 'Checkbox', 'Text Field'])), doc = await __docIndex();
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === pageName));
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const text = (style, chars, ink) => { const t = figma.createText(); t.textStyleId = styles[style].id; t.characters = chars; t.fills = [__paint(ink)]; return t; };
  const copy = (parent, ...a) => { const t = text(...a); parent.appendChild(t); t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; };
  const block = (parent, w, h) => { const r = figma.createRectangle(); r.name = 'Placeholder'; r.resize(w || 100, h); r.fills = [__paint('Color/Background/Neutral/Default')]; __radius(r, 'Dimension/Radius/300'); parent.appendChild(r); if (!w) r.layoutSizingHorizontal = 'FILL'; };
  const part = (slot, p, wide) => {
    if (p.text) return copy(slot, 'Font/Body/MD', p.text, 'Color/Text/Subtle');
    if (p.button) { const b = __variantInstance(sets.Button, 'Variant=' + p.look + ', Size=Medium, Shape=Rounded, Selected=False, State=Default', { Label: p.button }); slot.appendChild(b); if (!wide && !p.hug) b.layoutSizingHorizontal = 'FILL'; return; }
    if (p.check) return fill(slot, __variantInstance(sets.Checkbox, 'Size=Medium, Checked=' + (p.on ? 'On' : 'Off') + ', State=Default', { Label: p.check }));
    if (p.field) { const f = fill(slot, __variantInstance(sets['Text Field'], 'Size=Medium, Shape=Rounded, Filled=' + (p.filled ? 'True' : 'False') + ', State=Default')); if (p.label) __setProps(f.children.find((n) => n.name === 'Field Label'), { Label: p.label }); return __setProps(f, p.field); }
    const list = fill(slot, __al(p.nav ? 'Menu' : 'Messages', 'VERTICAL', p.chat && 'Dimension/Space/300'));
    (p.nav ?? []).forEach((name, n) => { const i = fill(list, __al(name, 'HORIZONTAL')); for (const k of ['paddingTop', 'paddingBottom']) i.setBoundVariable(k, __v('Dimension/Space/200')); i.appendChild(text('Font/Body/XL', name, n ? 'Color/Text/Subtle' : 'Color/Text/Default')); });
    for (const [mine, chars] of p.chat ?? []) {
      const line = fill(list, __al('Message', 'HORIZONTAL')); line.primaryAxisAlignItems = mine ? 'MAX' : 'MIN';
      const b = __al('Bubble', 'HORIZONTAL'); line.appendChild(b); b.fills = [__paint(mine ? 'Color/Background/Selected' : 'Color/Background/Neutral/Default')]; __pad(b, 'Dimension/Space/300'); __radius(b, 'Dimension/Radius/300'); b.cornerSmoothing = 0.6;
      const t = text('Font/Body/SM', chars, 'Color/Text/Default'); b.appendChild(t); if (t.width > 224) { t.textAutoResize = 'HEIGHT'; t.resize(224, t.height); }
    }
  };
  const made = [];
  const screen = (s) => {
    const W = s.phone ? 375 : 788, H = s.phone ? 667 : 480, side = /Side=(\w+)/.exec(s.variant)?.[1];
    const box = __al(s.caption, 'VERTICAL', 'Dimension/Space/300'); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: s.caption }));
    const f = __al(s.phone ? 'Phone' : 'Desktop', 'VERTICAL', 'Dimension/Space/400'); box.appendChild(f); f.resize(W, H); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.clipsContent = true;
    f.fills = [__paint('Elevation/Surface/Default')]; f.strokes = [__paint('Color/Border/Subtle')]; f.strokeAlign = 'INSIDE'; __pad(f, 'Dimension/Space/400'); __radius(f, 'Dimension/Radius/400');
    const bar = fill(f, __al('Bar', 'HORIZONTAL', 'Dimension/Space/600')); bar.counterAxisAlignItems = 'CENTER';
    const brand = text('Font/Label/LG', 'Aristocraft', 'Color/Text/Default'); bar.appendChild(brand); brand.textAutoResize = 'HEIGHT'; brand.layoutSizingHorizontal = 'FILL';
    if (s.phone) { const m = __variantInstance(sets['Icon Button'], 'Variant=Tertiary, Size=Medium, Shape=Rounded, Selected=False, State=Default'); __setProps(m.children.find((n) => n.name === 'Icon'), { Glyph: sets['Icon/Menu'].id }); bar.appendChild(m); } else for (const n of ['Works', 'Music', 'About']) bar.appendChild(text('Font/Label/MD', n, 'Color/Text/Default'));
    block(f, 0, s.phone ? 208 : 200); block(f, W * 0.6, 20); block(f, W * 0.4, 20); block(f, 0, 240);
    const over = __al('Blanket', s.phone && !side ? 'VERTICAL' : 'HORIZONTAL'); f.appendChild(over); over.layoutPositioning = 'ABSOLUTE'; over.x = 0; over.y = 0; over.resize(W, H); over.primaryAxisSizingMode = 'FIXED'; over.counterAxisSizingMode = 'FIXED';
    over.fills = [__paint('Color/Background/Blanket')]; over.primaryAxisAlignItems = side === 'Right' ? 'MAX' : 'CENTER'; over.counterAxisAlignItems = side === 'Bottom' ? 'MAX' : 'CENTER';
    const i = __variantInstance(sets[setName], s.variant); over.appendChild(i);
    for (const [name, list] of [['Content', s.content], ['Actions', s.actions]]) {
      if (!list) continue;
      const slot = () => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name);
      for (const old of [...slot().children]) old.remove();
      for (const p of list) part(slot(), p, s.variant.includes('Layout=Wide'));
    }
    __setProps(i, { Title: s.title, 'Show Actions': !!s.actions, ...(s.h ? { 'Show Bottom Line': true } : {}) }); // after the slots: a hidden layer of an instance cannot be read
    if (side) { __pad(over, 'Dimension/Space/200'); if (side === 'Right') i.layoutSizingVertical = 'FILL'; else i.layoutSizingHorizontal = 'FILL'; } else if (s.h) { i.resize(i.width, s.h); i.children.find((n) => n.name === 'Body').layoutSizingVertical = 'FILL'; }
    made.push([i.id, i.type, s.caption, Math.round(i.width) + 'x' + Math.round(i.height)]);
    return box;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of rows) { const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); for (const s of row) r.appendChild(screen(s)); }
  return { ...out, made };
}`;
