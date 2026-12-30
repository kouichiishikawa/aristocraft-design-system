// Prints the `use_figma` script that builds "Card" on its own page: Variant 4 × State 3 (Vertical) + Variant 4 (Horizontal) = 16.
//   node figma/card-stage.js → use_figma   (then card-doc-stage.js)
// Media, Content, Footer and Top are slots; what sits in them is put there only when the component is created. An existing set is
// updated in place (lib/field.js); `--check` only lists the differences.
//
//   Media Area > Media      the picture; the grey behind it is what a card shows while the picture loads
//   Text > Body > Title, Content
//   Text > Footer
//   Cover puts all of that in Surface, which clips. Blur and Scrim sit in Text and reach above it, so they follow its height.
import { fieldLib } from './lib/field.js';
import { ITEMS, PICTURES, PAD, COL, ROW, W, VARIANTS } from './card-spec.js';

const SIZE = [PAD * 2 + COL * 3 + W.Horizontal, PAD + ROW * VARIANTS.length];
const description = '作品や音楽を並べるカード。画像（Media）・中身（Content）・下の段（Footer）はスロットなので、部品を外さずに入れ替えられる。題名はTitleで変える。Coverは画像を全面に敷き、上にもスロット（Top）を置ける（Show Top）。Coverの画像は、白に近いものを避けるか、暗めに直してから入れる。Coverの中はDarkの色になる。幅を変えたら、Coverの高さは幅の4/3（横長は9/16）にし、文字が入りきらないときは高さを足す。押すと全体が0.98に縮み、指すと画像が1.02倍になる（Figmaでは描いていない）。リンクの無いカードはDefaultだけを使う。実装: <Card title href variant media footer>';
process.stdout.write(`${fieldLib()}${String.raw`
const items = ${JSON.stringify(ITEMS)}, picture = ${JSON.stringify(PICTURES.city)};
for (const s of ['Font/Heading/SM', 'Font/Heading/SM Underlined', 'Font/Label/SM']) await figma.loadFontAsync(styles[s].fontName);
await figma.loadFontAsync({ family: 'Noto Sans JP', style: 'Bold' });
const ring = await main('Focus Ring', 'Focus Ring'), tags = await main('Tag', 'Tag');
const effects = Object.fromEntries((await figma.getLocalEffectStylesAsync()).map((s) => [s.name, s]));
const colors = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === 'Semantic - Color'), dark = colors.modes.find((m) => m.name === 'Dark').modeId;

// The veil of Cover, made as in the CSS: one colour (Shade) under a mask that goes smoothstep (t²(3 − 2t)), so no edge shows where it starts
const fade = (up) => [{ type: 'GRADIENT_LINEAR', gradientTransform: up ? [[0, -1, 1], [1, 0, 0]] : [[0, 1, 0], [-1, 0, 1]],
  gradientStops: Array.from({ length: 11 }, (_, n) => { const t = n / 10; return { position: t, color: { r: 0, g: 0, b: 0, a: t * t * (3 - 2 * t) } }; }) }];
const SCRIM = { above: 88 }, TOP_SCRIM = { below: 48 }, BLUR = { above: 96, into: 48, px: 6 };
// Gradients and blurs, which take no variable: compared by value, with the numbers Figma keeps as 32-bit floats rounded
const flat = (x) => JSON.stringify(x, (k, y) => (typeof y === 'number' ? Math.round(y * 1000) / 1000 : y));
const pick = (x, like) => (Array.isArray(like) ? (x ?? []).length === like.length ? like.map((l, n) => pick(x[n], l)) : null : like && typeof like === 'object' ? Object.fromEntries(Object.keys(like).map((k) => [k, pick(x?.[k], like[k])])) : x);
const raw = (n, k, want) => { if (n[k].length !== want.length || flat(pick(n[k], want)) !== flat(want)) write(n, k, () => { n[k] = want; }); };
const corners = (n, name) => { bind(n, { topLeftRadius: name, topRightRadius: name, bottomLeftRadius: name, bottomRightRadius: name }); put(n, 'cornerSmoothing', 0.6); };
const absolute = (parent, n, x, y, w, h) => { parent.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.resize(w, h); n.x = x; n.y = y; n.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' }; return n; };
const rect = (name) => { const r = figma.createRectangle(); r.name = name; return r; };
const veil = (name) => {
  const f = figma.createFrame(); f.name = name; f.fills = []; f.clipsContent = false;
  for (const part of ['Mask', 'Shade']) { const r = rect(part); f.appendChild(r); r.resize(f.width, f.height); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' }; }
  f.children[0].isMask = true; return f;
};
const both = (n, h = 'FILL', w = 'FILL') => { n.layoutSizingHorizontal = w; n.layoutSizingVertical = h; return n; };
const root = (c, i) => (i.variant === 'Cover' ? layer(c, 'Surface') : c), at = (i, path) => (i.variant === 'Cover' ? 'Surface/' : '') + path;

// The ring is 2px outside, like every other component; around Plain it is 8px, because there the text starts at the very edge
const ringGap = (i) => (i.variant === 'Plain' ? 8 : 2);
const create = (i) => {
  const cover = i.variant === 'Cover', wide = i.orientation === 'Horizontal', inner = i.w - (i.variant === 'Outlined' || i.variant === 'Elevated' ? 16 : 0);
  const c = component(cover || wide ? 'HORIZONTAL' : 'VERTICAL'); c.resize(i.w, cover ? Math.round(i.w * (wide ? 9 / 16 : 4 / 3)) : 200); c.primaryAxisSizingMode = cover || wide ? 'FIXED' : 'AUTO'; c.counterAxisSizingMode = cover || !wide ? 'FIXED' : 'AUTO';
  // Cover has a fixed height, not a minimum: an instance cannot go below a minHeight, so a narrow card could not keep 3:4
  let box = c;
  if (cover) { box = auto('Surface', 'VERTICAL'); c.appendChild(box); box.primaryAxisAlignItems = 'MAX'; box.clipsContent = true; both(box); }
  const area = auto('Media Area', 'HORIZONTAL'); area.clipsContent = true;
  if (cover) absolute(box, area, 0, 0, box.width, box.height);
  else { box.appendChild(area); const w = wide ? Math.round(inner * 0.4) : inner, h = Math.round(w * 3 / 4); area.resize(w, h); if (wide) { area.layoutSizingHorizontal = 'FIXED'; area.minHeight = h; area.layoutSizingVertical = 'FILL'; } else { area.lockAspectRatio(); area.layoutSizingHorizontal = 'FILL'; } }
  const media = slot(c, area, 'Media'); both(media);
  const image = rect('Image'); image.fills = [{ type: 'IMAGE', imageHash: picture, scaleMode: 'FILL' }]; media.appendChild(image); both(image);

  const words = auto('Text', 'VERTICAL', 'Dimension/Space/300'); box.appendChild(words); both(words, wide && !cover ? 'FILL' : 'HUG'); if (wide && !cover) words.primaryAxisAlignItems = 'CENTER';
  const body = auto('Body', 'VERTICAL', 'Dimension/Space/100'); words.appendChild(body); body.layoutSizingHorizontal = 'FILL';
  const title = text('Title', 'Font/Heading/SM', '題名', 'Color/Text/Default'); body.appendChild(title); fillText(title);
  const content = slot(c, body, 'Content', true); content.layoutMode = 'VERTICAL'; content.counterAxisAlignItems = 'MIN'; both(content, 'HUG');
  const copy = text('Text', 'Font/Body/SM', '説明を1〜2文で書きます。', cover ? 'Color/Text/Default' : 'Color/Text/Subtle'); content.appendChild(copy); fillText(copy);
  const footer = slot(c, words, 'Footer', true);
  footer.appendChild(text('Text', 'Font/Label/SM', '2026年', cover ? 'Color/Text/Default' : 'Color/Text/Subtlest'));
  const tag = props(variant(tags, 'Color=Neutral, Size=Small, State=Default').createInstance(), { Label: 'タグ' }); footer.appendChild(tag);
  if (cover) {
    tag.fills = [paint('Color/Background/Scrim/Subtle')];
    words.setExplicitVariableModeForCollection(colors, dark);
    const h = words.height;
    absolute(words, veil('Scrim'), 0, -SCRIM.above, words.width, h + SCRIM.above); words.insertChild(0, words.children.at(-1));
    absolute(words, rect('Blur'), 0, -BLUR.above, words.width, h + BLUR.above); words.insertChild(0, words.children.at(-1));
    const top = auto('Top Area', 'VERTICAL'); box.appendChild(top); top.layoutPositioning = 'ABSOLUTE'; top.setExplicitVariableModeForCollection(colors, dark);
    const line = slot(c, top, 'Top', true); line.appendChild(text('Text', 'Font/Label/SM', '上の段', 'Color/Text/Default'));
    top.resize(box.width, top.height); top.layoutSizingVertical = 'HUG'; top.x = 0; top.y = 0; top.constraints = { horizontal: 'STRETCH', vertical: 'MIN' };
    absolute(top, veil('Top Scrim'), 0, 0, top.width, top.height + TOP_SCRIM.below); top.insertChild(0, top.children.at(-1));
  }
  if (i.state === 'Focused') { const r = ring.createInstance(); r.name = 'Focus Ring'; const g = ringGap(i); absolute(c, r, -g, -g, c.width + 2 * g, c.height + 2 * g); }
  return c;
};
const titleStyle = (i) => styles['Font/Heading/SM' + (i.state === 'Hovered' ? ' Underlined' : '')]; // a Text Style, because an underline set on the text itself is lost when the text is linked to a property
const update = (c, i) => {
  if (relink) { relink = false; write(set, 'Title is linked again', () => set.deleteComponentProperty(titleKey)); } // here, because buildField has checked everything by now
  const cover = i.variant === 'Cover', wide = i.orientation === 'Horizontal', framed = i.variant === 'Outlined' || i.variant === 'Elevated', box = root(c, i);
  if (framed) { bind(c, { paddingTop: 'Dimension/Space/200', paddingRight: 'Dimension/Space/200', paddingBottom: 'Dimension/Space/200', paddingLeft: 'Dimension/Space/200' }); }
  if (i.variant !== 'Plain') corners(box, 'Dimension/Radius/600');
  color(c, 'fills', i.variant === 'Elevated' ? 'Elevation/Surface/Raised' : undefined); color(c, 'strokes', i.variant === 'Outlined' ? 'Color/Border/Subtle' : undefined);
  if (i.variant === 'Outlined') { put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); bind(c, { strokeTopWeight: 'Border/Width/Default', strokeRightWeight: 'Border/Width/Default', strokeBottomWeight: 'Border/Width/Default', strokeLeftWeight: 'Border/Width/Default' }); }
  if (i.variant === 'Elevated') { const s = effects['Elevation/Shadow/' + (i.state === 'Hovered' ? 'Lifted' : 'Rest')]; if (c.effectStyleId !== s.id) write(c, 'effect → ' + s.name, () => { c.effectStyleId = s.id; }); }
  const area = layer(box, 'Media Area'); color(area, 'fills', 'Color/Background/Neutral/Subtlest'); if (!cover) corners(area, 'Dimension/Radius/400');
  const words = layer(box, 'Text'), S = (n) => 'Dimension/Space/' + n;
  const pad = cover ? [400, 400, 400, 400] : framed ? (wide ? [200, 200, 200, 400] : [300, 200, 200, 200]) : wide ? [0, 0, 0, 500] : [300, 0, 0, 0]; // top, right, bottom, left
  ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach((k, n) => (pad[n] ? bind(words, { [k]: S(pad[n]) }) : put(words, k, 0)));
  bind(words, { itemSpacing: S(300) }); bind(layer(words, 'Body'), { itemSpacing: S(100) }); bind(layer(words, 'Body/Content'), { itemSpacing: S(200) }); bind(layer(words, 'Footer'), { itemSpacing: S(200) });
  const title = layer(words, 'Body/Title'); color(title, 'fills', 'Color/Text/Default'); const style = titleStyle(i);
  if (title.textStyleId !== style.id) write(title, 'text style → ' + style.name, () => { title.textStyleId = style.id; });
  if (cover) {
    for (const [n, name, up] of [[layer(words, 'Scrim'), 'Bold'], [layer(box, 'Top Area/Top Scrim'), 'Default', true]]) { raw(layer(n, 'Mask'), 'fills', fade(up)); color(layer(n, 'Shade'), 'fills', 'Color/Background/Scrim/' + name); }
    const blur = layer(words, 'Blur'), h = blur.height; raw(blur, 'fills', [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.001 }]); // a layer without a fill blurs nothing
    raw(blur, 'effects', [{ type: 'BACKGROUND_BLUR', blurType: 'PROGRESSIVE', visible: true, startRadius: 0, radius: BLUR.px * 2, startOffset: { x: 0.5, y: 0 }, endOffset: { x: 0.5, y: Math.min(1, (BLUR.above + BLUR.into) / h) } }]); // 12 here looks like blur(6px) in CSS
    for (const n of [layer(words, 'Body'), layer(words, 'Footer'), layer(box, 'Top Area/Top')]) if (n.effectStyleId !== effects['Elevation/Shadow/Text'].id) write(n, 'effect → Elevation/Shadow/Text', () => { n.effectStyleId = effects['Elevation/Shadow/Text'].id; });
    const top = layer(box, 'Top Area'); padAll(top, S(400), S(400)); bind(layer(top, 'Top'), { itemSpacing: S(200) });
  }
  if (i.state === 'Focused') { const r = layer(c, 'Focus Ring'); if (i.variant === 'Plain') corners(r, 'Dimension/Radius/600'); else { put(r, 'cornerRadius', 26); put(r, 'cornerSmoothing', 0.6); } } // the corner + the gap; no variable for 24 + 2, as in Button
};
for (const i of items) i.layers = [at(i, 'Media Area/Media'), at(i, 'Text/Body/Title'), at(i, 'Text/Body/Content'), at(i, 'Text/Footer'), ...(i.variant === 'Cover' ? ['Surface/Text/Scrim/Mask', 'Surface/Text/Scrim/Shade', 'Surface/Text/Blur', 'Surface/Top Area/Top', 'Surface/Top Area/Top Scrim/Mask', 'Surface/Top Area/Top Scrim/Shade'] : []), ...(i.state === 'Focused' ? ['Focus Ring'] : [])];
const twice = (path, ...rest) => [[path, ...rest], ['Surface/' + path, ...rest]];
// Figma bug (see lib/label-set.js): a Text Style write on one linked title is copied to all of them, and Hovered has its own style. So when
// a title needs a write, the property is deleted, the titles are written, and buildField links them all to a new one. Deleting drops the
// titles that the instances set: they are read here and put back at the end. As in switch-stage.js.
const TITLE = '題名', set = await findLabelSet({ name: 'Card', variant: true }), titleKey = set && key(set.componentPropertyDefinitions, 'Title'), saved = [];
const pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), inked = (t) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v('Color/Text/Default').id;
const wrong = (i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), t = c && layer(c, at(i, 'Text/Body/Title')); return t && (t.textStyleId !== titleStyle(i).id || !inked(t) || t.componentPropertyReferences?.characters !== titleKey); };
const linked = (c) => c.findOne((n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === titleKey), before = titleKey ? set.children.filter(linked).map((c) => [c, linked(c)]) : [];
let relink = !!titleKey && items.some(wrong);
if (relink) {
  const old = set.componentPropertyDefinitions[titleKey].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[titleKey]?.value; if (x !== undefined) saved.push({ inst, value: x === old ? TITLE : x }); }
  saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
}
await buildField({ page: 'Card', name: 'Card', x: 0, y: 0, isSet: true, size: ${JSON.stringify(SIZE)}, items, description: ${JSON.stringify(description)}, create, update, links: [
  ...twice('Text/Body/Content', 'Show Content', 'visible', true), ...twice('Text/Footer', 'Show Footer', 'visible', true), ['Surface/Top Area', 'Show Top', 'visible', false],
  ...twice('Text/Body/Title', 'Title', 'characters', TITLE)] });
if (titleKey && !CHECK && !set.componentPropertyDefinitions[titleKey]) {
  const now = key(set.componentPropertyDefinitions, 'Title');
  for (const [c, t] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now }; // variants added by hand
  for (const { inst, value } of saved) if (inst.componentProperties[now].value !== value) inst.setProperties({ [now]: value });
}
return { ...report(), changes: out.changes.length > 60 ? out.changes.length : out.changes, props: Object.keys((await figma.getNodeByIdAsync(items[0].c.parent.id)).componentPropertyDefinitions), at: items.map((i) => [i.c.id, i.c.width, i.c.height]) };`}`);
