// `use_figma` snippet for the Example section of the Card page (needs lib/page.js first). Every card is a real instance, and all its
// slots are filled again, so this is also the check that they can be.
//   card = { caption, variant, w?, picture, title, text?, footer?: [part, …], top?: [part, …] }
//   part = { note } | { name } | { tag } | { avatar } | { button: icon }, with fill to push what follows to the end
export const CARD_EXAMPLE_LIB = String.raw`
async function cardExample(out, rows, pictures) {
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/SM', 'Font/Label/MD', 'Font/Body/SM', 'Font/Heading/SM']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set(['Card', 'Tag', 'Avatar', 'Icon Button', 'Icon/Play', 'Icon/Heart'])), doc = await __docIndex();
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Card'));
  const text = (style, chars, ink) => { const t = figma.createText(); t.name = 'Text'; t.textStyleId = styles[style].id; t.characters = chars; t.fills = [__paint(ink)]; return t; };
  const fill = (t) => { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; };
  const part = (slot, p, cover) => {
    if (p.tag) { const i = __variantInstance(sets.Tag, 'Color=Neutral, Size=Small, State=Default', { Label: p.tag }); slot.appendChild(i); if (cover) i.fills = [__paint('Color/Background/Scrim/Subtle')]; return; }
    if (p.avatar) return slot.appendChild(__variantInstance(sets.Avatar, 'Color=Amber, Size=Extra Small, Shape=Circle', { Initials: p.avatar }));
    if (p.button) { const i = __variantInstance(sets['Icon Button'], 'Variant=' + (cover ? 'Tertiary' : 'Default') + ', Size=Small, Shape=Circle, Selected=False, State=Default'); __setProps(i.children.find((n) => n.name === 'Icon'), { Glyph: sets[p.button].id }); return slot.appendChild(i); }
    const t = p.name ? text('Font/Label/MD', p.name, 'Color/Text/Default') : text('Font/Label/SM', p.note, cover ? 'Color/Text/Default' : 'Color/Text/Subtlest'); slot.appendChild(t); if (p.fill) fill(t);
  };
  const made = [];
  const card = (s) => {
    const box = __al(s.caption, 'VERTICAL', 'Dimension/Space/300'); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: s.caption }));
    const cover = s.variant.includes('Cover'), wide = s.variant.includes('Horizontal'), w = s.w ?? 312, i = __variantInstance(sets.Card, s.variant, s.top ? { 'Show Top': true } : {}); box.appendChild(i);
    i.resize(w, cover ? Math.round(wide ? w * 9 / 16 : w * 4 / 3) : i.height); if (!cover) i.layoutSizingVertical = 'HUG';
    const slot = (name) => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name), clear = (name) => { for (const old of [...slot(name).children]) old.remove(); return slot(name); };
    const image = figma.createRectangle(); image.name = 'Image'; image.fills = [{ type: 'IMAGE', imageHash: pictures[s.picture], scaleMode: 'FILL' }]; clear('Media').appendChild(image); image.layoutSizingHorizontal = 'FILL'; image.layoutSizingVertical = 'FILL';
    if (s.text) { const t = text('Font/Body/SM', s.text, cover ? 'Color/Text/Default' : 'Color/Text/Subtle'); clear('Content').appendChild(t); fill(t); }
    if (s.footer) { clear('Footer'); for (const p of s.footer) part(slot('Footer'), p, cover); }
    if (s.top) { clear('Top'); for (const p of s.top) part(slot('Top'), p, true); }
    __setProps(i, { Title: s.title, 'Show Content': !!s.text, 'Show Footer': !!s.footer }); // after the slots: a hidden layer of an instance cannot be read
    made.push([i.id, i.type, s.caption, Math.round(i.width) + 'x' + Math.round(i.height)]);
    return box;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of rows) { const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); for (const s of row) r.appendChild(card(s)); }
  return { ...out, made };
}`;
