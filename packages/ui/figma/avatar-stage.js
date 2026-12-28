// Prints the `use_figma` scripts of the "Avatar" page (the parts in this order):
//   node figma/avatar-stage.js photo status badge avatar   → use_figma (one part per run also works), then avatar-group-stage.js, avatar-doc-stage.js
// Run icons-stage.js and badge-stage.js first. An existing component is updated in place (lib/field.js); `--check` only lists differences.
//
// Avatar = Color 13 × Size 6 × Shape 2 = 156. What it shows and its marks are boolean properties, because a variant for each
// would go far over 200. Face is clipped by Mask, a luminance mask: white shows, black hides. The black marks in it cut the 2px
// around each mark, so any background shows through.
import { fieldLib } from './lib/field.js';
import { COLORS, COUNT, DOT, GRID, SHAPES, SIZES, markAt } from './avatar-spec.js';

const LIB = `${fieldLib()}
const DOT = ${JSON.stringify(DOT)};
const size = (n, name) => bind(n, { width: name, height: name });
const round = (n, name) => bind(n, { topLeftRadius: name, topRightRadius: name, bottomLeftRadius: name, bottomRightRadius: name });
const plain = (n) => { n.fills = []; n.strokes = []; n.clipsContent = false; return n; };
const frame = (name, parent, w = 10, h = w) => { const f = plain(figma.createFrame()); f.name = name; f.resize(w, h); parent.appendChild(f); return f; };
const square = (px) => { const c = plain(figma.createComponent()); c.resize(px, px); return c; };`;

const PHOTO = String.raw`
// Not clipped: Figma skips a mask that an opaque clipping frame covers completely (2026-12-28), so the drawing stays inside the frame.
// Drawn faces, no photos of real people. The colours are primitives: a photo does not change with the mode.
const PEOPLE = { 'Person 1': ['Blue/200', 'Blue/500', 'Orange/200', 'Orange/950'], 'Person 2': ['Orange/200', 'Red/500', 'Orange/300', 'Neutral/950'], 'Person 3': ['Green/200', 'Teal/600', 'Amber/100', 'Orange/800'], 'Person 4': ['Amber/200', 'Amber/500', 'Orange/800', 'Neutral/950'] };
const SHAPES = [['Body', 'M4 40C4.7 31.3 11.4 28 20 28C28.6 28 35.3 31.3 36 40Z', 1], ['Neck', 'M16.5 22L23.5 22L23.5 29C23.5 30.93 21.93 32.5 20 32.5C18.07 32.5 16.5 30.93 16.5 29Z', 2], ['Head', 'M12 17C12 12.58 15.58 9 20 9C24.42 9 28 12.58 28 17C28 21.42 24.42 25 20 25C15.58 25 12 21.42 12 17Z', 2], ['Hair', 'M11.5 17C10.5 9 15 6.5 20 6.5C25 6.5 29.5 9 28.5 17C27.5 13 25 11.5 22.5 11C19.5 13 14.5 12 11.5 17Z', 3]];
const P = (s) => 'Color/' + s;
const items = [...Object.keys(PEOPLE), 'Custom'].map((who, i) => ({ who, name: 'Photo=' + who, x: 16 + i * 88, y: 16, layers: PEOPLE[who] ? SHAPES.map((s) => s[0]) : [] }));
await buildField({ page: 'Avatar', name: 'Avatar Photo', x: 0, y: 5200, isSet: true, size: [464, 96], items, links: [],
  description: 'Avatarに入れる画像。Person 1〜4は見本の絵。本物の写真を使うときは、PhotoをCustomにして、この部品の塗りに画像を入れる。',
  create(i) {
    const c = square(40);
    for (const [name, data] of PEOPLE[i.who] ? SHAPES : []) { const n = figma.createVector(); n.name = name; n.vectorPaths = [{ windingRule: 'NONZERO', data }]; n.strokes = []; const b = data.match(/-?[\d.]+/g).map(Number); c.appendChild(n); n.x = Math.min(...b.filter((_, k) => k % 2 === 0)); n.y = Math.min(...b.filter((_, k) => k % 2)); n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; }
    c.resize(64, 64); return c;
  },
  update(c, i) {
    size(c, 'Dimension/Size/1600'); put(c, 'clipsContent', false); const p = PEOPLE[i.who];
    color(c, 'fills', p ? P(p[0]) : 'Color/Background/Neutral/Default/Pressed');
    for (const [name, , k] of p ? SHAPES : []) color(layer(c, name), 'fills', P(p[k]));
  } });`;

const STATUS = String.raw`
const PX = { Medium: 12, Small: 8, Large: 16, 'Extra Large': 20 }, STATUS = ['Online', 'Away', 'Busy', 'Offline'];
const BAR = { 8: ['Dimension/Space/100', 'Dimension/Space/050', 4, 2], 12: ['Dimension/Space/150', 'Dimension/Space/050', 6, 2], 16: ['Dimension/Space/200', 'Dimension/Space/050', 8, 2], 20: ['Dimension/Size/300', 'Dimension/Space/100', 12, 4] };
const items = Object.entries(PX).flatMap(([s, px], r) => STATUS.map((status, i) => ({ s, px, status, name: 'Size=' + s + ', Status=' + status, x: 16 + i * 72, y: 16 + r * 40, layers: { Online: ['Dot'], Away: ['Moon/Dot'], Busy: ['Dot', 'Bar'], Offline: ['Ring'] }[status] })));
await buildField({ page: 'Avatar', name: 'Avatar Status', x: 520, y: 5200, isSet: true, size: [304, 176], items, links: [],
  description: '人の状態の印。色だけでなく形も変える。Online 丸 / Away 欠けた丸 / Busy 横線の入った丸 / Offline 輪。Avatarの中で使い、単体では置かない。大きさはAvatarが決める（Small 8・Medium 12・Large 16・Extra Large 20）。',
  create(i) {
    const c = square(i.px), dot = (name, px, x = 0, y = 0) => { const e = figma.createEllipse(); e.name = name; e.resize(px, px); e.x = x; e.y = y; e.strokes = []; e.fills = []; return e; };
    if (i.status === 'Away') { // the bite: 43% of the size, its middle at 15% / 25%
      const a = dot('Dot', i.px), b = dot('Bite', i.px * 0.86, i.px * (0.15 - 0.43), i.px * (0.25 - 0.43)); c.appendChild(a); c.appendChild(b);
      const m = figma.subtract([a, b], c); m.name = 'Moon'; m.strokes = [];
    } else c.appendChild(dot(i.status === 'Offline' ? 'Ring' : 'Dot', i.px));
    if (i.status === 'Busy') { const b = figma.createRectangle(); b.name = 'Bar'; b.strokes = []; c.appendChild(b); }
    return c;
  },
  update(c, i) {
    const token = DOT[i.px]; size(c, token);
    if (i.status === 'Online') color(layer(c, 'Dot'), 'fills', 'Color/Background/Status/Success/Bold');
    if (i.status === 'Away') { color(layer(c, 'Moon'), 'fills', 'Color/Border/Status/Warning'); size(layer(c, 'Moon/Dot'), token); }
    if (i.status === 'Offline') { const r = layer(c, 'Ring'); color(r, 'strokes', 'Color/Background/Neutral/Bold'); put(r, 'strokeAlign', 'INSIDE'); bind(r, { strokeWeight: 'Border/Width/Focused' }); }
    if (i.status === 'Busy') { const b = layer(c, 'Bar'), [w, h, wp, hp] = BAR[i.px]; color(layer(c, 'Dot'), 'fills', 'Color/Background/Status/Error/Bold'); color(b, 'fills', 'Color/Icon/Inverse'); bind(b, { width: w, height: h }); put(b, 'x', (i.px - wp) / 2); put(b, 'y', (i.px - hp) / 2); }
    for (const n of ['Dot', 'Ring']) if (layer(c, n)) size(layer(c, n), token);
  } });`;

const BADGE = String.raw`
const icon = await loadIcons(['Icon/Check']);
const PX = { Medium: [20, 'Extra Small', 12], Small: [16, 'Extra Small', 12], Large: [24, 'Small', 16], 'Extra Large': [32, 'Medium', 20] };
const items = Object.entries(PX).map(([s, [px, glyph, g]], i) => ({ s, px, glyph, g, name: 'Size=' + s, x: 16 + i * 88, y: 16, layers: ['Icon'] }));
await buildField({ page: 'Avatar', name: 'Avatar Icon Badge', x: 780, y: 5200, isSet: true, size: [368, 64], items, links: [],
  description: 'Avatarの右下に付ける小さなアイコン。何を表すかは使う側が決める（確認済み、サービスの種類など）。アイコンは中のIconのGlyphで差し替える。Avatarの中で使い、単体では置かない。大きさはAvatarが決める（Small 16・Medium 20・Large 24・Extra Large 32）。',
  create(i) { const c = square(i.px); exposed(c, icon(i.glyph, 'Icon/Check', 'Icon', 'Color/Icon/Inverse'), 'Icon'); return c; },
  update(c, i) { size(c, DOT[i.px]); round(c, 'Dimension/Radius/Full'); color(c, 'fills', 'Color/Background/Brand/Bold'); const n = layer(c, 'Icon'); put(n, 'x', (i.px - i.g) / 2); put(n, 'y', (i.px - i.g) / 2); } });`;

const AVATAR = String.raw`
const SIZES = ${JSON.stringify(Object.entries(SIZES).map(([name, s]) => ({ ...s, name, at: Object.fromEntries(SHAPES.map((h) => [h, markAt(name, h)])) })))}, COUNT = ${COUNT}, WHITE = 'Color/Icon/Static/White', BLACK = 'Color/Icon/Static/Black';
const ITEMS = Object.entries(${JSON.stringify(COLORS)}).flatMap(([color, [fill, ink]], ci) => ${JSON.stringify(SHAPES)}.flatMap((shape, hi) => SIZES.map((s, i) => {
  const circle = shape === 'Circle', layers = ['Face/Mask/Status Cut', 'Face/Fallback/Initials', 'Face/Fallback/Icon', 'Face/Image', 'Status'];
  if (s.badge) layers.push('Face/Mask/Icon Badge Cut', 'Face/Mask/Count Cut/One', 'Face/Mask/Count Cut/Wide', 'Icon Badge', 'Count');
  if (circle && s.overlap) layers.push('Face/Mask/Stack Cut');
  return { ...s, circle, fill, ink, layers, at: s.at[shape], name: 'Color=' + color + ', Size=' + s.name + ', Shape=' + shape, x: ${GRID.pad} + i * ${GRID.colW}, y: ${GRID.pad} + (ci * 2 + hi) * ${GRID.rowH} };
})));
for (const s of new Set(ITEMS.map((i) => i.style))) await figma.loadFontAsync(styles[s].fontName);
const icon = await loadIcons(['Icon/User']), count = await main('Badge', 'Badge Count');
const photo = await main('Avatar', 'Avatar Photo'), status = await main('Avatar', 'Avatar Status'), badge = await main('Avatar', 'Avatar Icon Badge');
const at = (n, x, y) => { put(n, 'x', x); put(n, 'y', y); };
const cut = (n) => { color(n, 'fills', BLACK); color(n, 'strokes', BLACK); put(n, 'strokeAlign', 'OUTSIDE');
  for (const k of n.type === 'ELLIPSE' ? ['strokeWeight'] : ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) bind(n, { [k]: 'Border/Width/Focused' }); // a rectangle has one weight per side
}; // the 2px gap is the stroke
await buildField({ page: 'Avatar', name: 'Avatar', x: 0, y: 0, isSet: true, size: [${GRID.pad * 2 + 6 * GRID.colW}, ${GRID.pad * 2 + Object.keys(COLORS).length * SHAPES.length * GRID.rowH}], items: ITEMS,
  description: '人や会社・プロジェクト・作品を表す画像。人はCircle、会社・プロジェクト・作品はRounded。画像が無いときは文字、名前も無いときはアイコンを出す（Show Image・Show Initials・Show Iconのどれか1つをオンにする）。文字は英字の名前なら頭文字2つ、日本語なら最初の1文字、Extra Smallはいつも1文字。Colorは画像が無いときの地の色。印は3つ: Show Status（右下）とShow Icon Badge（右下、40以上）はどちらか1つ、Show Count（右上、40以上）は一緒に使える。件数が2桁以上ならWide Countもオンにする。StackedはAvatar Groupの2人目から使う。押せない: リンクやボタンの中に置く。大きさは24・32・40・48・64・96（既定は40）。実装: <Avatar name src size shape color status icon count>',
  create(i) {
    const c = square(i.px), face = frame('Face', c, i.px), mask = frame('Mask', face, i.px); mask.clipsContent = true; mask.isMask = true; mask.maskType = 'LUMINANCE';
    const hole = (name, parent) => { const e = figma.createEllipse(); e.name = name; parent.appendChild(e); };
    if (i.layers.includes('Face/Mask/Stack Cut')) hole('Stack Cut', mask);
    hole('Status Cut', mask);
    if (i.badge) { hole('Icon Badge Cut', mask); const f = frame('Count Cut', mask, COUNT); hole('One', f); const w = figma.createRectangle(); w.name = 'Wide'; f.appendChild(w); }
    const back = auto('Fallback', 'HORIZONTAL'); face.appendChild(back); back.primaryAxisAlignItems = 'CENTER'; back.counterAxisAlignItems = 'CENTER'; back.layoutSizingHorizontal = 'FIXED'; back.layoutSizingVertical = 'FIXED';
    back.appendChild(text('Initials', i.style, '田', i.ink)); exposed(back, icon(i.icon, 'Icon/User', 'Icon', i.ink), 'Icon');
    exposed(face, variant(photo, 'Photo=Person 1').createInstance(), 'Image');
    exposed(c, variant(status, 'Size=' + i.status[0] + ', Status=Online').createInstance(), 'Status');
    if (i.badge) { exposed(c, variant(badge, 'Size=' + i.badge[0]).createInstance(), 'Icon Badge'); exposed(c, props(count.createInstance(), { Label: '3' }), 'Count'); }
    return c;
  },
  update(c, i) {
    const n = (path) => layer(c, path), mask = n('Face/Mask'), top = i.px - i.at;
    for (const x of [c, n('Face'), mask, n('Face/Fallback'), n('Face/Image')]) size(x, i.box);
    color(mask, 'fills', WHITE); for (const x of [mask, n('Face/Fallback'), n('Face/Image')]) { round(x, i.circle ? 'Dimension/Radius/Full' : i.radius[0]); put(x, 'cornerSmoothing', i.circle ? 0 : 0.6); }
    color(n('Face/Fallback'), 'fills', i.fill); color(n('Face/Fallback/Initials'), 'fills', i.ink);
    const mark = (path, hole, px) => { at(n(path), i.at - px / 2, i.at - px / 2); const h = n(hole); size(h, DOT[px]); cut(h); at(h, i.at - px / 2, i.at - px / 2); };
    mark('Status', 'Face/Mask/Status Cut', i.status[1]);
    if (i.badge) {
      mark('Icon Badge', 'Face/Mask/Icon Badge Cut', i.badge[1]);
      for (const p of ['Count', 'Face/Mask/Count Cut']) at(n(p), i.at - COUNT / 2, top - COUNT / 2);
      const one = n('Face/Mask/Count Cut/One'), wide = n('Face/Mask/Count Cut/Wide'); size(one, 'Dimension/Size/500'); cut(one); at(one, 0, 0);
      bind(wide, { width: 'Dimension/Size/1000', height: 'Dimension/Size/500' }); round(wide, 'Dimension/Radius/Full'); cut(wide); at(wide, 0, 0);
    }
    const stack = n('Face/Mask/Stack Cut'); if (stack) { size(stack, i.box); cut(stack); at(stack, i.overlap[1] - i.px, 0); }
  },
  links: [
    ['Face/Image', 'Show Image', 'visible', false], ['Face/Fallback/Initials', 'Show Initials', 'visible', true], ['Face/Fallback/Icon', 'Show Icon', 'visible', false],
    ['Status', 'Show Status', 'visible', false], ['Face/Mask/Status Cut', 'Show Status', 'visible', false],
    ['Icon Badge', 'Show Icon Badge', 'visible', false], ['Face/Mask/Icon Badge Cut', 'Show Icon Badge', 'visible', false],
    ['Count', 'Show Count', 'visible', false], ['Face/Mask/Count Cut', 'Show Count', 'visible', false], ['Face/Mask/Count Cut/Wide', 'Wide Count', 'visible', false],
    ['Face/Mask/Stack Cut', 'Stacked', 'visible', false], ['Face/Fallback/Initials', 'Initials', 'characters', '田'],
  ] });`;

const PARTS = { photo: PHOTO, status: STATUS, badge: BADGE, avatar: AVATAR };
const names = process.argv.slice(2).filter((a) => a !== '--check');
if (!names.length || names.some((n) => !PARTS[n])) throw new Error('usage: node figma/avatar-stage.js photo status badge avatar [--check]');
process.stdout.write(`${LIB}\n${names.map((n) => `{${PARTS[n]}}`).join('\n')}\nreturn report();`);
