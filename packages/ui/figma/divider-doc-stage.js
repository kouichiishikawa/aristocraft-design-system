// Prints the `use_figma` script that lays out the Divider page with the component page template v3 (figma/lib/page.js).
//   node figma/divider-doc-stage.js → use_figma   (run divider-stage.js first)
// A line is shown between things, and on every surface, which page.js rows cannot express: LIST, TOOLS, META and SURFACES.
// Re-run after editing; the previous frame is kept as "Divider (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';

const SPEC = {
  page: 'Divider', set: 'Divider', width: 1232,
  header: {
    storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-divider--default',
    status: 'Ready', title: 'Divider', updated: '2026-12-28',
    summary: '内容を分ける線。上下を分けるHorizontalと、左右を分けるVerticalがある。余白だけで分かれて見えるときは使わない。',
  },
  example: { description: '上から、一覧の間（Horizontal）、ボタンのまとまりと短い情報の間（Vertical）、4つの面の上。余白は線が持たず、置く側の間隔で空ける。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全2 variant（Orientation）。太さは1px、色は1つ。長さは、置いた所でFillにして決める。',
    grid: { cols: ['Horizontal', 'Vertical'], groups: ['Divider'], sub: [[null, 40]], colW: 272, rowH: 40, pad: 32, groupStride: 0 },
  },
};
const EXAMPLE = {
  list: [['Webサイトの制作', '2026年'], ['デザインシステム', '2025年'], ['音楽の制作', '2024年']],
  tools: [['Icon/Skip Back', 'Icon/Play', 'Icon/Skip Forward'], ['Icon/Volume 2'], ['Icon/Share 2', 'Icon/Download']],
  meta: ['2026年', 'Webサイト', '読むのに8分'],
  surfaces: ['Sunken', 'Default', 'Raised', 'Overlay'],
};
const DOC = String.raw`
async function dividerExample(out, E) {
  const P = figma.root.children.find((p) => p.name === 'Divider'), styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/SM', 'Font/Label/MD', 'Font/Body/MD', 'Font/Body/SM']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const sets = await __resolveSets(new Set(['Divider', 'Icon Button', ...E.tools.flat()])); await figma.setCurrentPageAsync(P);
  const text = (chars, style, ink) => { const t = figma.createText(); t.textStyleId = styles[style].id; t.characters = chars; t.fills = [__paint(ink)]; return t; };
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const across = (parent) => fill(parent, __variantInstance(sets.Divider, 'Orientation=Horizontal'));
  const upright = (parent, height) => { const i = __variantInstance(sets.Divider, 'Orientation=Vertical'); parent.appendChild(i); i.setBoundVariable('height', __v(height)); return i; };
  const row = (parent, name, gap) => { const r = __al(name, 'HORIZONTAL', gap); r.counterAxisAlignItems = 'CENTER'; parent.appendChild(r); return r; };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    const list = fill(canvas, __al('List', 'VERTICAL', 'Dimension/Space/400'));
    E.list.forEach(([title, year], i) => {
      if (i) across(list);
      const r = fill(list, row(list, 'Item', 'Dimension/Space/400')); fill(r, text(title, 'Font/Body/MD', 'Color/Text/Default')); r.appendChild(text(year, 'Font/Body/SM', 'Color/Text/Subtle'));
    });
    const tools = row(canvas, 'Toolbar', 'Dimension/Space/200');
    E.tools.forEach((group, i) => {
      if (i) upright(tools, 'Dimension/Size/600');
      const g = row(tools, 'Group', 'Dimension/Space/100');
      for (const glyph of group) { const b = __variantInstance(sets['Icon Button'], 'Variant=Tertiary, Size=Medium, Shape=Rounded, Selected=False, State=Default'); __setProps(b.children.find((n) => n.name === 'Icon'), { Glyph: sets[glyph].id }); g.appendChild(b); }
    });
    const meta = row(canvas, 'Meta', 'Dimension/Space/300');
    E.meta.forEach((x, i) => { if (i) upright(meta, 'Dimension/Size/400'); meta.appendChild(text(x, 'Font/Body/SM', 'Color/Text/Subtle')); });
    const surfaces = fill(canvas, row(canvas, 'Surfaces', 'Dimension/Space/300'));
    for (const name of E.surfaces) {
      const c = fill(surfaces, __al(name, 'VERTICAL', 'Dimension/Space/300')); c.fills = [__paint('Elevation/Surface/' + name)]; __pad(c, 'Dimension/Space/400'); __radius(c, 'Dimension/Radius/300');
      c.appendChild(text(name, 'Font/Label/SM', 'Color/Text/Default')); across(c); c.appendChild(text('面の色', 'Font/Label/SM', 'Color/Text/Subtle'));
    }
  }
  return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn dividerExample(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(EXAMPLE)});`);
