// Prints the `use_figma` script that lays out the Accordion page with the component page template v3 (figma/lib/page.js).
//   node figma/accordion-doc-stage.js → use_figma   (run accordion-stage.js all first)
// Accordion Item has no page of its own, so its master lives in Parts.
// Re-run after editing; the previous frame is kept as "Accordion (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { ACCORDION_GRID, ITEM_STATES } from './accordion-grid.js';

const SPEC = {
  page: 'Accordion', set: 'Accordion', width: 1720, // two canvases of 848, each with room for a pair of 360
  header: {
    status: 'Ready', title: 'Accordion', updated: '2026-12-31', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-accordion--default',
    summary: '見出しを押すと、下の中身が開いたり閉じたりする一覧。よくある質問や、いつもは見なくてよい詳しい設定に使う。見る場所を切り替えるだけならTabsを使う。',
  },
  example: { description: '上から、基本、見出しに入れるもの、指したときとキーボード、長い文字、中身に部品を入れた形。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '線のカードと同じ枠と角。中身のItemsはスロットで、Accordion Itemを部品を外さずに増やしたり減らしたりできる。1つだけでもよい。',
    grid: { cols: [], groups: ['Accordion'], sub: [['', 56]], colW: ACCORDION_GRID.box.w, rowH: 0, pad: 0, groupStride: 0 },
  },
};
// box: { caption, w, items: [{ title, open?: text | true (= the form), state?, icon?, detail?, value?, share?: the value takes half of the row }] }
const FAQ = [
  { title: '作品はいつでも削除できますか？' },
  { title: 'ほかの人と一緒に編集するには、どうすればよいですか？', open: '作品を開いて「共有」を押し、相手のメールアドレスを入力します。相手が承認すると、同じ作品を編集できます。' },
  { title: '支払いの方法を変えたい' },
];
const ROWS = [
  [{ caption: '基本。最初は全部閉じておく。いくつでも同時に開ける', w: 640, items: FAQ }],
  [
    { caption: '右側の短い文字。今の値を、開かなくても見せる', w: 360, items: [{ title: '公開の範囲', value: '全員' }, { title: '言語', value: '日本語', open: '画面とメールの言葉を変えられます。' }] },
    { caption: '説明の2行目', w: 360, items: [{ title: '公開の範囲', detail: '作品を見られる人' }, { title: '言語', detail: '画面とメールの言葉', open: '画面とメールの言葉を変えられます。' }] },
  ],
  [
    { caption: 'アイコン。全部に付けるか、どれにも付けない', w: 360, items: [{ title: '公開の範囲', icon: 'Icon/Eye' }, { title: '言語', icon: 'Icon/Globe', open: '画面とメールの言葉を変えられます。' }] },
    { caption: '3つを同時に付けた形', w: 360, items: [{ title: '公開の範囲', detail: '作品を見られる人', value: '全員', icon: 'Icon/Eye' }, { title: '言語', detail: '画面とメールの言葉', value: '日本語', icon: 'Icon/Globe', open: '画面とメールの言葉を変えられます。' }] },
  ],
  [
    { caption: '指したとき・押している間・使えない項目', w: 360, items: [{ title: '公開の範囲', state: 'Hovered' }, { title: '言語', state: 'Pressed' }, { title: '支払い', value: '準備中', state: 'Disabled' }] },
    { caption: 'キーボードで移ったとき。輪は箱の内側に出る', w: 360, items: [{ title: '公開の範囲', state: 'Focused' }, { title: '言語' }, { title: '支払い', state: 'Focused' }] },
  ],
  [
    { caption: '長い題名（343）。折り返し、省略しない', w: 343, items: [FAQ[0], FAQ[1]] },
    { caption: '長い右側の文字（343）。題名と半分ずつの幅で折り返す', w: 343, items: [{ title: '知らせを受け取る方法', value: 'メールとアプリ、週に1回のまとめ', share: true, icon: 'Icon/Mail' }, { title: '言語', value: '日本語', icon: 'Icon/Globe' }] },
  ],
  [
    { caption: '中身に入力欄とボタンを入れた形', w: 360, items: [{ title: '連絡先', open: true }, { title: '支払いの方法' }] },
    { caption: '1つだけ', w: 360, items: [{ title: '詳しい設定' }] },
  ],
];
const DOC = String.raw`
async function accordionSections(out, ROWS, ITEM_STATES) {
  figma.skipInvisibleInstanceChildren = false;
  const styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Label/LG', 'Font/Body/SM', 'Font/Body/MD']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const doc = await __docIndex(), S = await __resolveSets(new Set(['Accordion', 'Accordion Item', 'Text Field', 'Button', ...ROWS.flat().flatMap((b) => b.items).filter((i) => i.icon).map((i) => i.icon)])), made = [];
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Accordion'));
  const slot = (i, name) => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name), clear = (i, name) => { for (const old of [...slot(i, name).children]) old.remove(); return () => slot(i, name); };
  const item = (o, n) => {
    const i = __variantInstance(S['Accordion Item'], 'Open=' + (o.open ? 'True' : 'False') + ', State=' + (o.state ?? 'Default'), { Title: o.title, 'Show Divider': n > 0, 'Show Description': !!o.detail, 'Show Value': !!o.value, 'Show Icon': !!o.icon, ...(o.detail ? { Description: o.detail } : {}), ...(o.value ? { Value: o.value } : {}) });
    if (o.icon) __setProps(i.findOne((x) => x.name === 'Icon' && x.parent.name === 'Icon Area'), { Glyph: S[o.icon].id });
    if (!o.open) return i;
    const at = clear(i, 'Content');
    if (o.open !== true) { const t = figma.createText(); t.name = 'Body'; t.textStyleId = styles.find((s) => s.name === 'Font/Body/MD').id; t.characters = o.open; t.fills = [__paint('Color/Text/Subtle')]; at().appendChild(t); t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; return i; }
    const f = S['Text Field'].children.find((c) => /Size=Medium/.test(c.name) && /Shape=Rounded/.test(c.name) && /Filled=False/.test(c.name) && /State=Default/.test(c.name)).createInstance(); at().appendChild(f); f.layoutSizingHorizontal = 'FILL';
    __setProps(f.children.find((x) => x.name === 'Field Label'), { Label: 'メールアドレス' });
    at().appendChild(__variantInstance(S.Button, 'Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default', { Label: '保存する' })); at().setBoundVariable('itemSpacing', __v('Dimension/Space/400'));
    return i;
  };
  const box = (b) => {
    const c = __al(b.caption, 'VERTICAL', 'Dimension/Space/300'); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: b.caption }));
    const a = __variantInstance(S.Accordion); c.appendChild(a); a.resize(b.w, a.height); a.layoutSizingVertical = 'HUG'; const at = clear(a, 'Items');
    b.items.forEach((o, n) => { const i = item(o, n); at().appendChild(i); i.layoutSizingHorizontal = 'FILL';
      if (o.share) i.findOne((x) => x.type === 'TEXT' && x.name === 'Value').layoutSizingHorizontal = 'FILL'; // a text of an instance takes Fill, but not a width in px
    });
    made.push([a.id, b.caption, Math.round(a.width) + 'x' + Math.round(a.height)]); return c;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ROWS) { const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/1000'); canvas.appendChild(r); for (const b of row) r.appendChild(box(b)); }
  const set = S['Accordion Item'], sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'Accordionの中に並べる項目。アイコン・2行目・右側の文字は、Show Icon・Show Description・Show Valueで出す。先頭の項目だけ、Show Dividerを消す。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + set.width, HEAD + set.height); grid.appendChild(set); set.x = GUT; set.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  for (const s of ITEM_STATES) cap('_Doc/Caption', s, GUT + set.children.find((c) => c.name.endsWith('State=' + s)).x, null);
  for (const [open, label] of [['False', 'Closed'], ['True', 'Open']]) cap('_Doc/Caption Strong', label, 0, HEAD + set.children.find((c) => c.name === 'Open=' + open + ', State=Default').y + 28);
  out.parts = sec.id; return { ...out, made };
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn accordionSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)}, ${JSON.stringify(ITEM_STATES)});`);
