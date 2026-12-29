// Shared `use_figma` snippet for Dialog and Drawer: a surface with a title, a close button and two slots (Content, Actions).
// A *-stage.js script embeds fieldLib() and OVERLAY_LIB, and calls `await buildOverlay(spec)`. What sits in the two slots is
// put there only when the component is created, so a second run never touches what someone placed in them.
//
//   Header   Title (fills) + Close Area (as tall as one line of the title; the 40px button overflows it, so its icon ends at the padding)
//   Body     clips. To shorten long content on an instance: give it a height and set Body to fill, so only this part shrinks
//   Footer   the Actions slot; Show Actions hides it
//   Top Line / Bottom Line   shown while content is hidden above / below
export const OVERLAY_LIB = String.raw`
const TITLE_LINE = 28; // the line height of Font/Heading/MD; there is no size token for it
await figma.loadFontAsync(styles['Font/Heading/MD'].fontName);
for (const style of ['Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style });
const LINE = 'Border/Width/Default';
const buttons = await main('Button', 'Button'), iconButtons = await main('Icon Button', 'Icon Button'), iconX = await main('Icons', 'Icon/X');
const button = (look, label) => props(variant(buttons, 'Variant=' + look + ', Size=Medium, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label: label });
const line = (parent, name, atEnd) => {
  const r = figma.createRectangle(); r.name = name; parent.appendChild(r); r.layoutPositioning = 'ABSOLUTE';
  r.resize(parent.width, 1); r.x = 0; r.y = atEnd ? parent.height - 1 : 0; r.constraints = { horizontal: 'STRETCH', vertical: atEnd ? 'MAX' : 'MIN' };
};
const stretch = (parent, child) => { parent.appendChild(child); child.layoutSizingHorizontal = 'FILL'; };
// i = { w, h?, close, layout: 'Wide' | 'Narrow' | 'Stacked', title, body, actions: [[look, label], …] (the main one last), handle? }
const createOverlay = (i) => {
  const c = component('VERTICAL'); c.resize(i.w, i.h ?? 200); c.counterAxisSizingMode = 'FIXED'; c.primaryAxisSizingMode = i.h ? 'FIXED' : 'AUTO'; c.clipsContent = true;
  const header = auto('Header', 'HORIZONTAL', 'Dimension/Space/300'); stretch(c, header);
  const title = text('Title', 'Font/Heading/MD', i.title, 'Color/Text/Default'); header.appendChild(title); fillText(title);
  if (i.close) {
    const area = auto('Close Area', 'HORIZONTAL'); header.appendChild(area); area.resize(16, TITLE_LINE); area.primaryAxisSizingMode = 'FIXED'; area.counterAxisSizingMode = 'FIXED'; area.primaryAxisAlignItems = 'CENTER'; area.counterAxisAlignItems = 'CENTER';
    const x = variant(iconButtons, 'Variant=Tertiary, Size=Medium, Shape=Rounded, Selected=False, State=Default').createInstance(); x.name = 'Close'; props(x.children.find((n) => n.name === 'Icon'), { Glyph: iconX.id }); area.appendChild(x);
  }
  const body = auto('Body', 'VERTICAL'); stretch(c, body); body.clipsContent = true;
  const content = slot(c, body, 'Content', true); content.layoutMode = 'VERTICAL'; content.counterAxisAlignItems = 'MIN'; content.layoutSizingHorizontal = 'FILL'; content.layoutSizingVertical = 'HUG';
  const copy = text('Text', 'Font/Body/MD', i.body, 'Color/Text/Subtle'); content.appendChild(copy); fillText(copy);
  const footer = auto('Footer', 'HORIZONTAL'); stretch(c, footer);
  const actions = slot(c, footer, 'Actions', true);
  if (i.layout === 'Stacked') { actions.layoutMode = 'VERTICAL'; actions.counterAxisAlignItems = 'MIN'; actions.layoutSizingHorizontal = 'FILL'; actions.layoutSizingVertical = 'HUG'; } else actions.primaryAxisAlignItems = 'MAX';
  for (const [look, label] of i.layout === 'Stacked' ? [...i.actions].reverse() : i.actions) { const b = button(look, label); actions.appendChild(b); if (i.layout !== 'Wide') b.layoutSizingHorizontal = 'FILL'; }
  line(header, 'Top Line', true); line(footer, 'Bottom Line', false);
  if (i.handle) { const r = figma.createRectangle(); r.name = 'Handle'; c.appendChild(r); r.layoutPositioning = 'ABSOLUTE'; r.resize(40, 4); r.x = (i.w - 40) / 2; r.y = 8; r.constraints = { horizontal: 'CENTER', vertical: 'MIN' }; }
  return c;
};
// i.pad = the padding token, i.radius = { corner: token } for the four corners
const updateOverlay = (c, i) => {
  color(c, 'fills', 'Elevation/Surface/Overlay'); bind(c, { ...i.radius, paddingBottom: i.pad }); put(c, 'cornerSmoothing', 0.6);
  if (c.effectStyleId !== shadow.id) write(c, 'effect → ' + shadow.name, () => { c.effectStyleId = shadow.id; });
  bind(layer(c, 'Header'), { paddingTop: i.pad, paddingLeft: i.pad, paddingRight: i.pad, paddingBottom: 'Dimension/Space/200', itemSpacing: 'Dimension/Space/300' });
  put(layer(c, 'Header'), 'primaryAxisAlignItems', 'MAX'); // the close button stays at the end when the title is hidden
  if (i.close) bind(layer(c, 'Header/Close Area'), { width: 'Dimension/Size/400' });
  put(layer(c, 'Body'), 'layoutGrow', i.h ? 1 : 0); // a growing Body would stop the surface from hugging → only where the height is fixed
  bind(layer(c, 'Body'), { paddingTop: 'Dimension/Space/100', paddingLeft: i.pad, paddingRight: i.pad });
  bind(layer(c, 'Body/Content'), { itemSpacing: 'Dimension/Space/400' });
  bind(layer(c, 'Footer'), { paddingTop: i.pad, paddingLeft: i.pad, paddingRight: i.pad });
  bind(layer(c, 'Footer/Actions'), { itemSpacing: 'Dimension/Space/200' });
  for (const path of ['Header/Top Line', 'Footer/Bottom Line']) { const n = layer(c, path); color(n, 'fills', 'Color/Border/Subtle'); bind(n, { height: LINE }); }
  if (i.handle) { const n = layer(c, 'Handle'); color(n, 'fills', 'Color/Border/Default'); bind(n, { width: 'Dimension/Size/1000', height: 'Dimension/Space/100', topLeftRadius: 'Dimension/Radius/Full', topRightRadius: 'Dimension/Radius/Full', bottomLeftRadius: 'Dimension/Radius/Full', bottomRightRadius: 'Dimension/Radius/Full' }); }
};
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Overlay'); if (!shadow) throw new Error('style missing: Elevation/Shadow/Overlay');
// spec = { page, name, description, size, items (as above, with name, x, y, pad, radius) }
async function buildOverlay(spec) {
  const items = spec.items.map((i) => ({ ...i, layers: ['Header/Title', 'Header/Top Line', 'Body/Content', 'Footer/Actions', 'Footer/Bottom Line', ...(i.close ? ['Header/Close Area/Close'] : []), ...(i.handle ? ['Handle'] : [])] }));
  const { id } = await buildField({ ...spec, items, x: 0, y: 0, isSet: true, create: createOverlay, update: updateOverlay, links: [
    ['Header/Title', 'Show Title', 'visible', true], ['Footer', 'Show Actions', 'visible', true],
    ['Header/Top Line', 'Show Top Line', 'visible', false], ['Footer/Bottom Line', 'Show Bottom Line', 'visible', false],
    ['Header/Title', 'Title', 'characters', spec.items[0].title]] });
  const owner = await figma.getNodeByIdAsync(id), notes = {
    Content: { description: '中身。何を入れてもよい。部品は外さない。幅は「コンテナに合わせる」にする' },
    Actions: { description: 'ボタン。主のボタンは右（縦に積むときは上）。使わないときはShow Actionsをオフにする', preferredValues: [{ type: 'COMPONENT_SET', key: buttons.key }] } };
  const slots = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => d.type === 'SLOT'), ids = (l) => (l ?? []).map((x) => x.key).join();
  for (const [name, note] of Object.entries(notes)) {
    const mine = slots.filter(([k]) => k.split('#')[0] === name); if (!mine.length) throw new Error('no slot property ' + name);
    for (const [k, d] of mine) if (d.description !== note.description || (note.preferredValues && ids(d.preferredValues) !== ids(note.preferredValues))) write(owner, 'slot ' + k, () => owner.editComponentProperty(k, note));
  }
  return id;
}`;
