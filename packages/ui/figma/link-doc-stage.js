// Prints the `use_figma` script that lays out the Link page with the component page template v3 (figma/lib/page.js).
//   node figma/link-doc-stage.js → use_figma   (run link-stage.js first)
// The Example starts with links in context (paragraph / "read more" / footer), which page.js rows cannot express: CONTEXT.
// Re-run after editing SPEC; the previous frame is kept as "Link (old)".
// The last section shows the underline of the code, which Figma cannot draw: UNDERLINE. Its pictures are outlines of the
// text and the line that Chromium drew (link-underline.json).
import { readFileSync } from 'node:fs';
import { PAGE_LIB } from './lib/page.js';

const link = (Label, variant = 'Default', state = 'Default', External = false) => ({ variant: `Variant=${variant}, State=${state}`, props: { Label, External } });
const STATES = ['Default', 'Hovered', 'Pressed', 'Focused'];
const SPEC = {
  page: 'Link', set: 'Link', width: 1232,
  header: {
    status: 'Ready', title: 'Link',
    summary: '別のページや外のサイトへ移るためのテキストリンク。本文の途中、フッター、段落の外の3つの置き場所に合わせて種類を選ぶ。',
    updated: '2026-12-29', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-link--variants',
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
const UNDERLINE = {
  description: 'コードの下線は、gやyの足をよける、端の丸い線になる。Figmaの下線の設定ではこの形を作れないので、部品は普通の下線のままにする。',
  columns: ['Figmaの部品', 'コード（見本の絵）'],
  rows: JSON.parse(readFileSync(new URL('./link-underline.json', import.meta.url), 'utf8')),
  notes: [
    '文字の足と線の間は、線の太さの1.1倍。線の太さは、文字の大きさに合わせて変わる。',
    '足の間に残る短い線（太さの3倍より短いもの）は引かない。例えば、yとpの間。',
    '日本語の下は、英語と同じ高さに、まっすぐ引く。文字には触れない。',
    '線の色は文字と同じ。訪問済み、乗せたとき、押したときも、文字と一緒に変わる。',
    'ポインタで指したときは、線をもう一度書く。キーボードで選んだとき、押したとき、タッチ、動きを減らす設定では動かない。',
  ],
};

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
const underline = String.raw`
{
  const doc = await __docIndex(), style = (n) => styles.find((s) => s.name === n), link = () => [__paint('Color/Link/Default')];
  for (const s of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style: s });
  for (const n of ['Font/Heading/XXXL', 'Font/Label/LG']) await figma.loadFontAsync(style(n).fontName);
  const caption = (Text, set = '_Doc/Caption') => __instance(doc, set, null, { Text });
  const section = __al('Underline', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(section);
  section.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Underline', Description: UNDERLINE.description }));
  const canvas = __al('Canvas', 'VERTICAL', 'Dimension/Space/600'); section.appendChild(canvas);
  canvas.fills = [__paint('Elevation/Surface/Default')]; canvas.strokes = [__paint('Color/Border/Subtle')]; canvas.strokeAlign = 'INSIDE'; canvas.strokeWeight = 1; canvas.strokesIncludedInLayout = false;
  __pad(canvas, 'Dimension/Space/1000'); __radius(canvas, 'Dimension/Radius/300');
  const row = (name, cells) => {
    const r = __al(name, 'HORIZONTAL', 'Dimension/Space/300'); r.counterAxisAlignItems = 'CENTER'; canvas.appendChild(r);
    [208, 460, 460].forEach((w, i) => {
      const c = __al(name === 'Columns' && i ? 'Column' : ['Name', 'Figma', 'Code'][i], 'VERTICAL'); r.appendChild(c);
      c.resize(w, 16); c.layoutSizingHorizontal = 'FIXED'; if (cells[i]) { c.appendChild(cells[i]); c.layoutSizingVertical = 'HUG'; }
    });
  };
  row('Columns', [null, ...UNDERLINE.columns.map((t) => caption(t))]);
  for (const s of UNDERLINE.rows) {
    const part = __variantInstance(linkSet, 'Variant=Default, State=Default', { Label: s.text }), t = part.findOne((n) => n.name === 'Label');
    await t.setTextStyleIdAsync(style(s.size > 20 ? 'Font/Heading/XXXL' : 'Font/Body/MD').id); t.textDecoration = 'UNDERLINE';
    // 8px more than the text, for the line under it. Then the frame goes back to the height of the text.
    const H = s.h + 8, pic = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="' + s.w + '" height="' + H + '" viewBox="0 0 ' + s.w + ' ' + H + '"><path d="' + s.glyphs + '" fill="#000"/><path d="' + s.line + '" stroke="#000" stroke-width="' + s.t + '" stroke-linecap="round" fill="none"/></svg>');
    pic.name = 'Code: ' + s.text; pic.clipsContent = false; pic.resizeWithoutConstraints(s.w, s.h);
    for (const v of pic.findAll((n) => n.type === 'VECTOR')) { if (v.fills.length) v.fills = link(); if (v.strokes.length) v.strokes = link(); }
    row(s.name, [caption(s.name, '_Doc/Caption Strong'), part, pic]);
  }
  const notes = __al('Notes', 'VERTICAL', 'Dimension/Space/100'); section.appendChild(notes);
  for (const n of UNDERLINE.notes) notes.appendChild(caption(n));
  out.underline = section.id;
}`;
// use_figma takes 50,000 characters, and the outlines need most of them: the comments and the indents stay here.
const script = `${PAGE_LIB}\nconst CONTEXT = ${JSON.stringify(CONTEXT)}, UNDERLINE = ${JSON.stringify(UNDERLINE)};\nconst out = await buildComponentPage(${JSON.stringify(SPEC)});${context}${underline}\nreturn out;`;
process.stdout.write(script.replace(/^ *\/\/.*\n/gm, '').replace(/^ +/gm, ''));
