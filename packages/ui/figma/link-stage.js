// Prints the `use_figma` script that builds or updates the "Link" set on the "Link" page: Variant 3 × State 4 + Default's Visited = 13.
//   node figma/link-stage.js [--check] → use_figma, then node figma/link-doc-stage.js → use_figma
// Design: docs/components/link.md. Every value is bound to a variable or Text Style.
// An existing set is updated in place, also inside the document frame or renamed "(old)"; --check only lists the differences (lib/field.js).
import { SIZE_WORDS, figmaName } from '@aristocraft/tokens/figma-name';
import { CONTROL_PARTS_LIB } from './lib/control-parts.js';
import { fieldLib } from './lib/field.js';
import { RELINK_LIB } from './lib/relink.js';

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
const S = __SPEC__;
for (const n of [S.plain, S.underlined]) { if (!styles[n]) throw new Error('text style missing: ' + n); await figma.loadFontAsync(styles[n].fontName); }
const icon = await loadIcons([S.external, ...Object.values(S.arrow)]), ringMain = await main('Focus Ring', 'Focus Ring'), glyphs = {};
for (const n of [S.external, ...Object.values(S.arrow)]) glyphs[n] = (await main('Icons', n)).id;
const items = Object.entries(S.variants).flatMap(([variant, cols], row) => Object.entries(cols).map(([state, [style, ink]], col) => {
  const arrow = S.arrow[variant], ext = arrow ? 'Arrow Slot/External' : 'External';
  return { name: 'Variant=' + variant + ', State=' + state, x: S.grid.pad + col * S.grid.colW, y: S.grid.pad + row * S.grid.rowH, state, style, ink, arrow, ext,
    layers: ['Label', ext, ...(arrow ? ['Arrow Slot/Arrow'] : []), ...(state === 'Focused' ? ['Focus Ring'] : [])] };
}));
await loadTextFonts(await checkLayers(S.name, items), 'Label');
const r = await relinker({ name: S.name, items, texts: [{ prop: 'Label', def: S.label, path: 'Label', style: (i) => i.style, ink: (i) => i.ink }] });
out.set = await buildField({
  page: S.page, name: S.name, description: S.description, x: 0, y: 0, isSet: true, items, size: [S.grid.pad * 2 + 5 * S.grid.colW, S.grid.pad * 2 + 3 * S.grid.rowH],
  create: (i) => {
    const c = figma.createComponent(); c.layoutMode = 'HORIZONTAL'; c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER'; c.fills = []; c.strokes = []; c.clipsContent = false;
    c.appendChild(text('Label', i.style, S.label, i.ink));
    const ext = icon(S.icon, S.external, 'External', i.ink);
    if (i.arrow) {
      // External replaces the arrow, but a boolean can only show a layer: the slot is one icon wide, clips, and is aligned to
      // its end, so showing External pushes Arrow out of the slot to the left.
      const slot = auto('Arrow Slot', 'HORIZONTAL'); c.appendChild(slot); slot.appendChild(icon(S.icon, i.arrow, 'Arrow', i.ink)); slot.appendChild(ext);
      slot.primaryAxisAlignItems = 'MAX'; slot.primaryAxisSizingMode = 'FIXED'; slot.clipsContent = true;
    } else c.appendChild(ext);
    ext.visible = false;
    if (i.state === 'Focused') addRing(c, ringMain);
    return c;
  },
  update: (c, i) => {
    r.unlink(); r.dress(c, i); // the Text Styles differ inside one property: see lib/relink.js
    // The glyphs of the variant go back to the spec too; the ones set in instances stay.
    bind(c, { itemSpacing: S.gap }); corners(c, S.radius); color(c, 'fills');
    const mark = (path, glyph) => inkMark(props(layer(c, path), { Size: S.icon, Glyph: glyphs[glyph] }), i.ink);
    mark(i.ext, S.external);
    if (i.arrow) { mark('Arrow Slot/Arrow', i.arrow); bind(layer(c, 'Arrow Slot'), { width: S.iconSize }); }
    if (i.state === 'Focused') corners(fitRing(c), S.ringRadius);
  },
  links: [['Label', 'Label', 'characters', S.label], ['External', 'External', 'visible', false], ['Arrow Slot/External', 'External', 'visible', false]],
});
await r.restore();
round(await figma.getNodeByIdAsync(out.set.id), 0);
return report();`;

process.stdout.write(`${fieldLib()}${RELINK_LIB}${CONTROL_PARTS_LIB}${script.replace('__SPEC__', () => JSON.stringify(SPEC))}`);
