// Prints the `use_figma` script that lays out the Link page with the component page template v3 (figma/lib/page.js).
//   node figma/link-doc-stage.js → use_figma   (run link-stage.js first)
// The Example starts with links in context (paragraph / "read more" / footer), which page.js rows cannot express: CONTEXT.
// Re-run after editing SPEC; the previous frame is kept as "Link (old)".
import { PAGE_LIB } from './lib/page.js';

const link = (Label, variant = 'Default', state = 'Default', External = false) => ({ variant: `Variant=${variant}, State=${state}`, props: { Label, External } });
const STATES = ['Default', 'Hovered', 'Pressed', 'Focused'];
const SPEC = {
  page: 'Link', set: 'Link', width: 1232,
  header: {
    status: 'Ready', title: 'Link',
    summary: '別のページや外のサイトへ移るためのテキストリンク。本文の途中、フッター、段落の外の3つの置き場所に合わせて種類を選ぶ。',
    updated: '2026-12-25', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-link--variants',
  },
  example: {
    description: '上から、本文の途中（Default。3つめは訪問済み）、段落の外（Standalone）、フッター（Subtle）、状態、外のサイトへのリンク。LightとDarkは同じ構成。',
    rows: [
      [...STATES, 'Visited'].map((s) => link(s, 'Default', s)),
      STATES.map((s) => link(s, 'Subtle', s)),
      STATES.map((s) => link(s, 'Standalone', s)),
      ['Default', 'Subtle', 'Standalone'].map((v) => link(v, v, 'Default', true)),
    ],
  },
  components: {
    description: '全13 variant（Variant 3 × State 4と、DefaultのVisited）。Pressedの見た目はHoveredと同じ。Externalをオンにすると斜めの矢印が付き、Standaloneでは右の矢印と入れ替わる。',
    grid: { cols: [...STATES, 'Visited'], groups: ['Default', 'Subtle', 'Standalone'], sub: [[null, 24]], colW: 160, rowH: 0, pad: 32, groupStride: 72 },
  },
  parts: [],
};
// A block = lines; a line = strings and links. `body` puts the link in the paragraph's own Text Style (code inherits the font).
const CONTEXT = [
  { name: 'Paragraph', body: true, lines: [
    ['色と余白の決め方は', link('デザイントークンの記事'), 'にまとめました。'],
    ['コントラストの基準には', link('WCAG 2.2', 'Default', 'Default', true), 'を使っています。'],
    ['前の版は', link('2025年の記録', 'Default', 'Visited'), 'に残しています。'],
  ] },
  { name: 'Read More', gap: 'Dimension/Space/300', lines: [['作品ごとに、考えたことと手を動かした順番を書いています。'], [link('制作の過程を読む', 'Standalone')]] },
  { name: 'Footer', lines: [[link('Works', 'Subtle'), link('About', 'Subtle'), link('Blog', 'Subtle'), link('GitHub', 'Subtle', 'Default', true)]], lineGap: 'Dimension/Space/600' },
];

const context = String.raw`
const styles = await figma.getLocalTextStylesAsync(), body = styles.find((s) => s.name === 'Font/Body/MD');
await figma.loadFontAsync(body.fontName);
const linkSet = figma.currentPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Link');
for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.name === 'Canvas')) {
  let at = 0;
  for (const b of CONTEXT) {
    const block = __al(b.name, 'VERTICAL', b.gap); canvas.insertChild(at++, block);
    for (const line of b.lines) {
      const l = __al('Line', 'HORIZONTAL', b.lineGap); l.counterAxisAlignItems = 'BASELINE'; block.appendChild(l);
      for (const e of line) {
        if (typeof e === 'string') { const t = figma.createText(); t.textStyleId = body.id; t.characters = e; t.fills = [__paint('Color/Text/Default')]; l.appendChild(t); continue; }
        const i = __variantInstance(linkSet, e.variant, e.props); l.appendChild(i);
        if (b.body) { const t = i.findOne((n) => n.name === 'Label'); await t.setTextStyleIdAsync(body.id); t.textDecoration = 'UNDERLINE'; }
      }
    }
  }
}`;
process.stdout.write(`${PAGE_LIB}\nconst CONTEXT = ${JSON.stringify(CONTEXT)};\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});${context}\nreturn out;`);
