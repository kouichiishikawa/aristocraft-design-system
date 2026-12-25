// Prints the `use_figma` script that lays out the Icon Button page with the component page template v3 (figma/lib/page.js).
//   node figma/icon-button-doc-stage.js → use_figma   (run icon-button-stage.js first)
// Re-run after editing SPEC; the previous frame is kept as "Icon Button (old)".
import { PAGE_LIB } from './lib/page.js';

const ib = (glyph, { variant = 'Tertiary', size = 'Medium', shape = 'Rounded', selected = 'False', state = 'Default' } = {}) =>
  ({ glyph, variant: `Variant=${variant}, Size=${size}, Shape=${shape}, Selected=${selected}, State=${state}` });
const D = 'Default', on = (state) => ib('Icon/Headphones', { selected: 'True', state });
const SPEC = {
  page: 'Icon Button', set: 'Icon Button', width: 1232,
  header: {
    status: 'Ready', title: 'Icon Button',
    summary: 'アイコンだけのボタン。メニュー、テーマ切替、閉じる、再生、SNSへのリンクに使う。画面に文字が出ないので、読み上げ用の名前（label）が必須。',
    updated: '2026-12-25', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-iconbutton--variants',
  },
  example: {
    description: '上から、種類、大きさ（角丸と円）、操作の状態、オン（Selected）の状態、SNSのロゴ。LightとDarkは同じ構成。',
    rows: [
      [ib('Icon/Menu'), ib('Icon/Sun', { variant: D }), ib('Icon/Play', { variant: 'Primary' })],
      [...['Small', 'Medium', 'Large'].map((size) => ib('Icon/Play', { variant: D, size })), ...['Small', 'Medium', 'Large'].map((size) => ib('Icon/Play', { variant: D, size, shape: 'Circle' }))],
      ['Default', 'Hovered', 'Pressed', 'Focused', 'Disabled', 'Loading'].map((state) => ib('Icon/Headphones', { state })),
      ['Default', 'Hovered', 'Pressed', 'Focused', 'Disabled'].map(on),
      ['GitHub', 'Instagram', 'YouTube', 'Spotify', 'Note'].map((b) => ib('Brand/' + b, { shape: 'Circle' })),
    ],
  },
  components: {
    description: '全138 variant。行はSizeとShape、列はState。オンの見た目（Selected）はどのVariantでも同じなので、Tertiaryにだけ30個置く。オンのLoadingは無い。',
    grid: {
      cols: ['Default', 'Hovered', 'Pressed', 'Focused', 'Disabled', 'Loading'], groups: ['Tertiary', 'Default', 'Primary', 'Selected'],
      sub: [['Medium · Rounded', 40], ['Medium · Circle', 40], ['Small · Rounded', 32], ['Small · Circle', 32], ['Large · Rounded', 48], ['Large · Circle', 48]],
      colW: 160, rowH: 72, pad: 32, groupStride: 6 * 72 + 32,
    },
  },
  parts: [],
};
// The glyph is a property of the nested Icon, so it is set on the finished page (Loading has a Spinner and no glyph).
const GLYPHS = String.raw`
async function setGlyphs(exampleId, rows) {
  const icons = figma.root.children.find((p) => p.name === 'Icons'); await figma.setCurrentPageAsync(icons);
  const ids = {};
  for (const name of new Set(rows.flat())) { const c = icons.findOne((n) => n.type === 'COMPONENT' && n.name === name); if (!c) throw new Error('glyph missing: ' + name); ids[name] = c.id; }
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Icon Button'));
  let count = 0;
  for (const canvas of (await figma.getNodeByIdAsync(exampleId)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas'))
    canvas.children.forEach((row, r) => row.children.forEach((button, i) => {
      const icon = button.children.find((n) => n.name === 'Icon'); if (!icon) return;
      icon.setProperties({ [Object.keys(icon.componentProperties).find((k) => k.startsWith('Glyph'))]: ids[rows[r][i]] }); count++;
    }));
  return count;
}`;
process.stdout.write(`${PAGE_LIB}\n${GLYPHS}\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});
out.glyphs = await setGlyphs(out.example, ${JSON.stringify(SPEC.example.rows.map((r) => r.map((e) => e.glyph)))});\nreturn out;`);
