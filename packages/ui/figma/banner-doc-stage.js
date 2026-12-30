// Prints the `use_figma` script that lays out the Banner page with the component page template v3 (figma/lib/page.js).
//   node figma/banner-doc-stage.js → use_figma   (run banner-stage.js first)
// Re-run after editing; the previous frame is kept as "Banner (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { BANNER_GRID as g } from './banner-grid.js';

const SPEC = {
  page: 'Banner', set: 'Banner', width: 1464, // two canvases of 720, each with room for a banner of 640
  header: {
    status: 'Ready', title: 'Banner', updated: '2026-12-30', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-banner--default',
    summary: '消すか、直るまで残るお知らせの箱。中身の中に置く。数秒で消える通知はToast、答えるまで進めない確認はDialog、1つの欄の間違いは欄の下のエラーを使う。',
  },
  example: { description: '上から、5つの種類、題名とボタン、狭い所、長い文、Dialogの中。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '種類は5つで、アイコンは種類で決まる。ボタンは、箱の幅が480以上なら右（Wide）、狭ければ文の下（Narrow）。右に入りきらない長さのボタンも、文の下に置く。ボタンと閉じるボタンは、Show ActionsとShow Closeで出す。',
    grid: { cols: ['Wide', 'Narrow'], groups: ['Info', 'Success', 'Warning', 'Error', 'Neutral'], sub: [['題名なし', 56], ['題名あり', 80]], colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: g.groupStride },
  },
};
// { caption, narrow?, items: [{ status, title?, text, actions?: [label, label?], close? }], dialog?: the title of the Dialog around them }
const info = { status: 'Info', text: '明日の2:00〜4:00は、メンテナンスのため使えません。', close: true };
const card = { status: 'Error', title: '支払いを確認できませんでした', text: 'カードの有効期限が切れています。別のカードを登録してください。', actions: ['カードを変える'] };
const news = { status: 'Info', title: 'PDFで書き出せるようになりました', text: '設定の「書き出し」から選べます。これまでの形式も、そのまま使えます。', actions: ['PDFで書き出す', '形式を比べる'], close: true };
const space = { status: 'Warning', text: '保存できる容量は、残り1GBです。', actions: ['容量を増やす'] };
const ROWS = [
  { caption: '5つの種類。1文で済むときは題名なし', items: [info, { status: 'Success', text: 'Portfolioを公開しました。反映まで5分ほどかかります。', close: true }, space, { status: 'Error', text: '3か所に直すところがあります。' }, { status: 'Neutral', text: 'この作品は、自分だけが見られます。', actions: ['公開する'] }] },
  { caption: '題名とボタン。ボタンは2つまで', items: [card, news] },
  { caption: '狭い所（343）。ボタンは文の下', narrow: true, items: [info, space, card, news] },
  { caption: '長い文と長い題名。折り返し、省略しない', items: [{ status: 'Warning', title: 'Safari 15より前のブラウザでは、2027年4月1日から、作品の編集と公開ができなくなります', text: '見るだけなら、これまでのブラウザでも使えます。Your existing works stay online. 編集を続けるときは、それまでにブラウザを新しくしてください。', actions: ['対応するブラウザを見る'] }] },
  { caption: 'Dialogの中', dialog: '連絡先を編集', items: [{ status: 'Info', text: '保存すると、公開中のページにもすぐ反映されます。' }, { status: 'Success', text: '前回の変更は保存されています。' }, { status: 'Warning', text: 'ほかの人も、この連絡先を編集しています。' }, { status: 'Error', text: '保存できませんでした。通信を確認して、もう一度保存してください。' }, { status: 'Neutral', text: 'この連絡先は、自分だけが見られます。' }] },
];
const DOC = String.raw`
async function bannerExample(out, ROWS) {
  figma.skipInvisibleInstanceChildren = false;
  const styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD', 'Font/Heading/MD']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const S = await __resolveSets(new Set(['Banner', 'Button', 'Dialog'])), doc = await __docIndex(), made = []; await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Banner'));
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const slot = (i, name) => i.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name);
  const button = (label, n) => __variantInstance(S.Button, 'Variant=' + (n ? 'Tertiary' : 'Default') + ', Size=Small, Shape=Rounded, Selected=False, State=Default', { Label: label });
  const banner = (parent, o, narrow) => {
    const i = fill(parent, __variantInstance(S.Banner, 'Status=' + o.status + ', Titled=' + (o.title ? 'True' : 'False') + ', Layout=' + (narrow ? 'Narrow' : 'Wide'), { 'Show Actions': true })); // a hidden slot of an instance may not be readable
    if (o.actions) { for (const old of [...slot(i, 'Actions').children]) old.remove(); o.actions.forEach((label, n) => slot(i, 'Actions').appendChild(button(label, n))); }
    __setProps(i, { Message: o.text, ...(o.title ? { Title: o.title } : {}), 'Show Actions': !!o.actions, 'Show Close': !!o.close }); made.push([i.id, o.status, Math.round(i.width), Math.round(i.height)]);
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const r of ROWS) {
    const box = fill(canvas, __al(r.caption, 'VERTICAL', 'Dimension/Space/300')); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: r.caption }));
    if (r.dialog) {
      const d = __variantInstance(S.Dialog, 'Variant=Default, Size=Medium, Layout=Wide'); box.appendChild(d); for (const old of [...slot(d, 'Content').children]) old.remove();
      for (const o of r.items) banner(slot(d, 'Content'), o); __setProps(d, { Title: r.dialog, 'Show Actions': false }); continue;
    }
    const list = __al('Banners', 'VERTICAL', 'Dimension/Space/300'); box.appendChild(list); if (r.narrow) { list.resize(343, list.height); list.layoutSizingVertical = 'HUG'; } else list.layoutSizingHorizontal = 'FILL';
    for (const o of r.items) banner(list, o, r.narrow);
  }
  return { ...out, made };
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn bannerExample(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)});`);
