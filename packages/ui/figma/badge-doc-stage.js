// Prints the `use_figma` script that lays out the Badge page with the component page template v3 (figma/lib/page.js).
// Badge Count is a component of its own on this page, so it gets a row under the set's grid.
//   node figma/badge-doc-stage.js → use_figma   (run badge-stage.js first)
// Re-run after editing SPEC; the previous frame is kept as "Badge (old)".
import { PAGE_LIB } from './lib/page.js';

const LABELS = { Neutral: 'Draft', Success: 'Published', Warning: 'Pending', Error: 'Failed', Info: 'Updated' };
const row = (emphasis, size, props) => Object.entries(LABELS).map(([status, Label]) => ({ variant: `Status=${status}, Emphasis=${emphasis}, Size=${size}`, props: { Label, ...props } }));
const SPEC = {
  page: 'Badge', set: 'Badge', width: 1232,
  header: {
    status: 'Ready', title: 'Badge',
    summary: '公開中や失敗などの状態を示す部品。押せない。色だけに頼らず、必ず文字を入れる。件数にはBadge Count、分類にはTagを使う。',
    updated: '2026-12-24', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-badge--statuses',
  },
  example: {
    description: '上から、Subtle、Bold、アイコンつき、Small、Badge Count。LightとDarkは同じ構成。',
    rows: [
      row('Subtle', 'Medium'), row('Bold', 'Medium'), row('Subtle', 'Medium', { 'Icon Before': true }), row('Subtle', 'Small'), row('Bold', 'Small'),
      ['3', '12', '99+'].map((Label) => ({ set: 'Badge Count', variant: null, props: { Label } })),
    ],
  },
  components: {
    description: 'Badgeは全20 variant（Status 5 × Emphasis 2 × Size 2）。Badge Countは別の部品。',
    grid: { cols: ['Subtle', 'Bold'], groups: Object.keys(LABELS), sub: [['Medium', 24], ['Small', 20]], colW: 160, rowH: 48, pad: 32, groupStride: 2 * 48 + 16 },
  },
  parts: [],
};
const script = String.raw`
${PAGE_LIB}
const out = await buildComponentPage(__SPEC__);
const page = figma.currentPage;
const count = page.findOne((n) => n.type === 'COMPONENT' && n.name === 'Badge Count');
const doc = await __docIndex(); await figma.setCurrentPageAsync(page);
const box = figma.createFrame(); box.name = 'Badge Count'; box.fills = []; box.clipsContent = false;
(await figma.getNodeByIdAsync(out.components)).appendChild(box); box.resize(208 + 32 + 160 * 3, 60);
const put = (n, x, y) => { box.appendChild(n); n.x = x; n.y = y; };
['Default', '2 Digits', 'Over 99'].forEach((t, i) => put(__instance(doc, '_Doc/Caption', null, { Text: t }), 240 + i * 160, 0));
put(__instance(doc, '_Doc/Caption Strong', null, { Text: 'Badge Count' }), 0, 32);
put(count, 240, 32);
['12', '99+'].forEach((t, i) => put(__setProps(count.createInstance(), { Label: t }), 400 + i * 160, 32));
out.countBox = box.id;
return out;`;
process.stdout.write(script.replace('__SPEC__', JSON.stringify(SPEC)));
