// Prints the `use_figma` script that lays out the Toast page with the component page template v3 (figma/lib/page.js).
//   node figma/toast-doc-stage.js → use_figma   (run toast-stage.js first)
// Re-run after editing; the previous frame is kept as "Toast (old)", and the component moves to the new one.
import { PAGE_LIB } from './lib/page.js';
import { TOAST_GRID as g } from './toast-grid.js';

const SPEC = {
  page: 'Toast', set: 'Toast', width: 1944, // two canvases of 960, each with room for two columns
  header: {
    status: 'Ready', title: 'Toast', updated: '2026-12-30', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-toast--default',
    summary: '操作の結果を伝え、数秒で消える短い通知。見逃しても困らないことだけに使う。直すまで残す知らせはBanner、答えるまで進めない確認はDialog、1つの欄の間違いは欄の下のエラーを使う。',
  },
  example: { description: '上から、種類とボタン、処理中からの変わり方と説明の2行目、長い文、重なり方、出す場所、Dialogが開いているとき。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '種類は4つで、アイコンは種類で決まる。ボタンはShow Actionで出す。処理中には、閉じるボタンもボタンも付かない。幅は400までで、置いたあとに文に合わせて縮める。',
    grid: { cols: ['1文だけ', '説明の2行目あり'], groups: ['Default', 'Success', 'Error', 'Loading'], sub: [['', 60]], colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: g.rowH },
  },
};
// toast: { type, text, detail?, action?, w? } — w: a fixed width; without one the box fits the text, 400 at most
const copied = { type: 'Default', text: 'リンクをコピーしました。' }, saved = { type: 'Success', text: '変更を保存しました。' };
const deleted = { type: 'Default', text: '作品を削除しました。', action: '元に戻す' }, failed = { type: 'Error', text: '画像を追加できませんでした。', action: '再試行' };
const three = [deleted, saved, copied]; // the newest first
const ROWS = [
  [
    { caption: 'ふつうと成功は5秒で消え、ボタン付きとエラーは残る', list: [copied, saved, deleted, failed] },
    { caption: '処理中から、同じ箱のまま完了か失敗に変わる', list: [{ type: 'Loading', text: 'PDFを書き出しています。' }, { type: 'Success', text: 'PDFを書き出しました。', action: '開く' }, { type: 'Error', text: 'PDFを書き出せませんでした。', action: '再試行' }] },
  ],
  [
    { caption: '説明の2行目', list: [{ type: 'Success', text: '作品を公開しました。', detail: '反映まで5分ほどかかります。' }, { type: 'Default', text: '3件をアーカイブしました。', detail: '「アーカイブ」から戻せます。', action: '元に戻す' }] },
    { caption: '長い文。折り返し、省略しない', list: [{ type: 'Success', text: '「春の展示会のポスターと案内状」をPortfolio 2027に追加しました。', action: '見る' }, { type: 'Error', text: '画像を追加できませんでした。', detail: '通信が切れています。つながってから、もう一度追加してください。', action: '再試行' }] },
  ],
  [
    { caption: 'いくつも出たとき。新しいものを手前に重ね、3つまで見せる', stack: three },
    { caption: 'マウスを乗せるか、キーボードで中に入ると広がる', open: three },
  ],
  [
    { caption: 'パソコン。下の中央、画面の端から24', screen: 'desktop', toast: saved },
    { caption: 'スマホ。下に幅いっぱい、端から16', screen: 'phone', toast: saved },
  ],
  [{ caption: 'Dialogが開いているときも、暗い幕より上に出る', screen: 'dialog', toast: failed, title: '画像を選ぶ' }],
];
const DOC = String.raw`
async function toastExample(out, ROWS) {
  figma.skipInvisibleInstanceChildren = false;
  const styles = await figma.getLocalTextStylesAsync(), style = (n) => styles.find((s) => s.name === n);
  for (const n of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD', 'Font/Heading/MD', 'Font/Heading/LG']) await figma.loadFontAsync(style(n).fontName);
  for (const s of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style: s }); // see lib/field.js
  const S = await __resolveSets(new Set(['Toast', 'Dialog'])), doc = await __docIndex(), made = []; await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Toast'));
  const add = (parent, n, x, y) => { parent.appendChild(n); if (x !== undefined) { n.x = x; n.y = y; } return n; };
  const write = (name, chars) => { const t = figma.createText(); t.textStyleId = style(name).id; t.characters = chars; t.fills = [__paint('Color/Text/Default')]; return t; };
  const wide = (name, chars) => { const t = write(name, chars), w = t.width; t.remove(); return Math.ceil(w); };
  const toast = (o, w) => {
    const i = __variantInstance(S.Toast, 'Type=' + o.type + ', Described=' + (o.detail ? 'True' : 'False'), { 'Show Action': !!o.action, ...(o.detail ? { Title: o.text, Description: o.detail } : { Message: o.text }) });
    if (o.action) __setProps(i.findOne((n) => n.name === 'Action'), { Label: o.action });
    const words = o.detail ? Math.max(wide('Font/Label/MD', o.text), wide('Font/Body/SM', o.detail)) : wide('Font/Body/SM', o.text), end = i.findOne((n) => n.name === 'End');
    const fit = 16 + (o.type === 'Default' ? 0 : 32) + words + (end ? 12 + end.width + 8 : 16);
    i.resize(w ?? Math.min(400, fit), i.height); i.layoutSizingVertical = 'HUG'; made.push([i.id, o.type, Math.round(i.width), Math.round(i.height)]); return i;
  };
  const frame = (name, w, h) => { const f = figma.createFrame(); f.name = name; f.resize(w, h); f.fills = []; f.clipsContent = false; return f; };
  const screen = (r) => {
    const phone = r.screen === 'phone', [w, h] = phone ? [375, 480] : r.screen === 'dialog' ? [880, 480] : [464, 480], pad = phone ? 16 : 24, f = frame('Screen', w, h);
    f.fills = [__paint('Elevation/Surface/Default')]; f.strokes = [__paint('Color/Border/Subtle')]; f.strokeAlign = 'INSIDE'; f.clipsContent = true; __radius(f, 'Dimension/Radius/400');
    add(f, write('Font/Heading/LG', '作品'), pad, 24);
    const cols = phone ? 1 : r.screen === 'dialog' ? 3 : 2, cw = (w - pad * 2 - 16 * (cols - 1)) / cols;
    for (let y = 80; y < h; y += 176) for (let c = 0; c < cols; c++) { const b = figma.createRectangle(); b.name = 'Placeholder'; b.resize(cw, 160); b.fills = [__paint('Color/Background/Neutral/Default')]; __radius(b, 'Dimension/Radius/300'); add(f, b, pad + c * (cw + 16), y); }
    if (r.title) {
      const b = figma.createRectangle(); b.name = 'Blanket'; b.resize(w, h); b.fills = [__paint('Color/Background/Blanket')]; add(f, b, 0, 0);
      const d = __variantInstance(S.Dialog, 'Variant=Default, Size=Medium, Layout=Wide', { Title: r.title }); add(f, d, Math.round((w - d.width) / 2), 72);
    }
    const t = toast(r.toast, phone ? w - 32 : undefined); add(f, t, Math.round((w - t.width) / 2), h - pad - t.height);
    return f;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ROWS) {
    const line = add(canvas, __al('Row', 'HORIZONTAL', 'Dimension/Space/1000'));
    for (const r of row) {
      const box = add(line, __al(r.caption, 'VERTICAL', 'Dimension/Space/300')); add(box, __instance(doc, '_Doc/Caption', null, { Text: r.caption }));
      if (row.length > 1) { box.counterAxisSizingMode = 'FIXED'; box.resize(r.screen === 'phone' ? 375 : r.screen ? 464 : 420, box.height); box.primaryAxisSizingMode = 'AUTO'; }
      if (r.list) { const l = add(box, __al('Toasts', 'VERTICAL', 'Dimension/Space/300')); for (const o of r.list) add(l, toast(o)); }
      if (r.open) { const l = add(box, __al('Toasts', 'VERTICAL', 'Dimension/Space/200')); for (const o of [...r.open].reverse()) add(l, toast(o, 400)); }
      if (r.stack) { // the ones behind: 95% and 90% wide, 10 higher each; only the front one shows its content
        const f = add(box, frame('Stack', 400, 68));
        r.stack.map((o, n) => [o, n]).reverse().forEach(([o, n]) => { const t = toast(o, 400 - n * 20); add(f, t, n * 10, 20 - n * 10); if (n) for (const c of t.children) c.opacity = 0; });
      }
      if (r.screen) add(box, screen(r));
    }
  }
  return { ...out, made };
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn toastExample(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)});`);
