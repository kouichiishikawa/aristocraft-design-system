// Prints the `use_figma` script that lays out the Menu page with the component page template v3 (figma/lib/page.js).
//   node figma/menu-doc-stage.js → use_figma   (run menu-stage.js all first)
// Menu Item, Menu Group Label and Menu Divider have no page of their own, so their masters live in Parts.
// Re-run after editing; the previous frame is kept as "Menu (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { MENU_GRID, ITEM_STATES } from './menu-grid.js';

const g = MENU_GRID.menu;
const SPEC = {
  page: 'Menu', set: 'Menu', width: 2120,
  header: {
    status: 'Ready', title: 'Menu', updated: '2026-12-30', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-menu--default',
    summary: 'ボタンから開いて、操作を選ぶ一覧。すぐ使う操作はボタンのまま外に出し、たまに使う操作をここにまとめる。値を選ぶときはSelectを使う。',
  },
  example: { description: '上から、基本・アイコンとキー操作・説明、チェックの付く項目・横に開く2段目・キーボードで動かしたとき、3つの大きさ、スマホ。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '大きさは、開くボタンと同じ3つ。項目の左端が、ボタンの文字の左端とそろう。中身はスロットで、部品を外さずに入れ替えられる。',
    grid: { cols: ['Medium · 40', 'Small · 32', 'Large · 48'], groups: ['Size'], sub: [['', g.rowH]], colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: g.rowH },
  },
};
// screen: { caption, trigger: label | null (= the "…" IconButton), size, w, items, sub?: { at, w, items }, phone? }
// w = the width the code gives: the longest item, at least 160
// item: '-' (Menu Divider) | { group } | { label, type, state, icon, detail, key, off }
const move = [{ label: '仕事' }, { label: '個人', state: 'Highlighted' }, { label: 'アーカイブ' }];
const del = { label: '削除する', type: 'Danger' }, base = [{ label: '名前を変える', state: 'Highlighted' }, { label: '複製する' }, { label: 'アーカイブする' }, '-', del];
const still = base.map((i) => (i.state ? { label: i.label } : i)), nested = [{ label: '名前を変える' }, { label: '複製する' }, { label: '移動する', type: 'Submenu', state: 'Highlighted' }, '-', del];
const ROWS = [
  [
    { caption: '基本。削除は線で分けて最後に置く', trigger: '操作', w: 160, items: base },
    { caption: 'アイコンとキー操作の表示', trigger: null, w: 200, items: [{ label: '複製する', icon: 'Icon/Copy', key: '⌘D' }, { label: 'リンクをコピー', icon: 'Icon/Link', key: '⌘L', state: 'Highlighted' }, { label: '書き出す', icon: 'Icon/Download', key: '⌘E' }, '-', { label: '共有をやめる', icon: 'Icon/Circle X', type: 'Danger' }] },
    { caption: '説明の2行目', trigger: '公開', w: 240, items: [{ label: '公開する', icon: 'Icon/Globe', detail: 'だれでも見られるようになる', state: 'Highlighted' }, { label: '下書きに戻す', icon: 'Icon/Eye Off', detail: '自分だけが見られる' }] },
  ],
  [
    { caption: 'チェック（1つだけ選ぶ組と、オン・オフ）', trigger: '表示', w: 168, items: [{ group: '並べ替え' }, { label: '新しい順', type: 'Check' }, { label: '名前の順', type: 'Check', off: true, state: 'Highlighted' }, '-', { label: '完了も表示する', type: 'Check' }] },
    { caption: '横に開く2段目', trigger: '操作', w: 160, items: nested, sub: { at: 2, w: 160, items: move } },
    { caption: 'キーボードで動かしたとき・使えない項目', trigger: '操作', w: 160, items: [{ label: '名前を変える', state: 'Focused' }, { label: '複製する' }, { label: '書き出す', detail: '保存すると使える', state: 'Disabled' }, '-', del] },
  ],
  [
    { caption: 'Small', trigger: '操作', size: 'Small', w: 160, items: base },
    { caption: 'Medium', trigger: '操作', w: 160, items: base },
    { caption: 'Large', trigger: '操作', size: 'Large', w: 160, items: base },
  ],
  [
    { caption: 'スマホ。ボタンのそばに、同じ形で出す', phone: true, trigger: null, w: 160, items: still },
    { caption: 'スマホの2段目。左右に場所が無いときは、下に重ねる', phone: true, trigger: null, w: 264, items: nested.map((i) => (i.type === 'Submenu' ? { ...i, label: '別のプロジェクトへ移動する' } : i)), sub: { at: 2, w: 160, items: move } },
  ],
];
const DOC = String.raw`
async function menuSections(out, ROWS, ITEM_STATES) {
  const P = figma.root.children.find((p) => p.name === 'Menu'), styles = await figma.getLocalTextStylesAsync();
  for (const n of ['Font/Label/MD', 'Font/Body/SM', 'Font/Body/MD', 'Font/Label/LG']) await figma.loadFontAsync(styles.find((s) => s.name === n).fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const doc = await __docIndex(), S = await __resolveSets(new Set(['Button', 'Icon Button', 'Menu', 'Menu Item', 'Menu Group Label', 'Menu Divider', 'Icon/Chevron Down', 'Icon/Ellipsis', ...ROWS.flat().flatMap((s) => s.items).filter((i) => i.icon).map((i) => i.icon)])); await figma.setCurrentPageAsync(P);
  const setIcon = (inst, name, glyph) => __setProps(inst.findOne((n) => n.name === name), { Glyph: S[glyph].id });
  const trigger = (s) => { // while the menu is open the button keeps its hovered colour
    const look = ', Size=' + (s.size ?? 'Medium') + ', Shape=Rounded, Selected=False, State=Hovered';
    if (s.trigger === null) { const b = __variantInstance(S['Icon Button'], 'Variant=' + (s.phone ? 'Tertiary' : 'Default') + look); setIcon(b, 'Icon', 'Icon/Ellipsis'); return b; }
    const b = __variantInstance(S.Button, 'Variant=Default' + look, { Label: s.trigger, 'Icon After': true }); setIcon(b, 'Icon After', 'Icon/Chevron Down'); return b;
  };
  const slotOf = (m) => m.findAllWithCriteria({ types: ['SLOT'] })[0];
  const menu = (items, w, size) => {
    const m = __variantInstance(S.Menu, 'Size=' + size);
    for (const old of [...slotOf(m).children]) old.remove();
    for (const o of items) {
      const i = o === '-' ? __variantInstance(S['Menu Divider'], 'Size=' + size) : o.group ? __variantInstance(S['Menu Group Label'], 'Size=' + size, { Label: o.group })
        : __variantInstance(S['Menu Item'], 'Size=' + size + ', Type=' + (o.type ?? 'Default') + ', State=' + (o.state ?? 'Default'), { Label: o.label, 'Show Icon': !!o.icon, 'Show Description': !!o.detail, ...(o.detail ? { Description: o.detail } : {}), ...(o.key ? { 'Show Shortcut': true, Shortcut: o.key } : {}), ...(o.off ? { Checked: false } : {}) });
      if (o.icon) setIcon(i, 'Icon', o.icon);
      slotOf(m).appendChild(i); i.layoutSizingHorizontal = 'FILL';
    }
    m.resize(w, m.height); m.layoutSizingVertical = 'HUG'; return m;
  };
  const offset = (m, at) => { const s = slotOf(m); return s.y + s.children[at].y; };
  const made = [];
  const screen = (s) => {
    const size = s.size ?? 'Medium', box = __al(s.caption, 'VERTICAL', 'Dimension/Space/300'); box.appendChild(__instance(doc, '_Doc/Caption', null, { Text: s.caption }));
    const m = menu(s.items, s.w, size), sub = s.sub && menu(s.sub.items, s.sub.w, size); made.push(s.caption + ' ' + m.width + 'x' + m.height);
    if (!s.phone) {
      const open = __al('Open', 'VERTICAL', 'Dimension/Space/100'); box.appendChild(open); open.appendChild(trigger(s));
      if (!sub) { open.appendChild(m); return box; }
      const pair = __al('Levels', 'HORIZONTAL', 'Dimension/Space/100'); open.appendChild(pair); pair.appendChild(m);
      const second = __al('Second Level', 'VERTICAL'); pair.appendChild(second); second.paddingTop = offset(m, s.sub.at) - 4; second.appendChild(sub); return box; // its first item is level with the item that opened it
    }
    const f = __al('Phone', 'VERTICAL', 'Dimension/Space/400'); box.appendChild(f); f.resize(375, 420); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.clipsContent = true;
    f.fills = [__paint('Elevation/Surface/Default')]; f.strokes = [__paint('Color/Border/Subtle')]; f.strokeAlign = 'INSIDE'; __pad(f, 'Dimension/Space/400'); __radius(f, 'Dimension/Radius/400');
    const bar = __al('Bar', 'HORIZONTAL'); f.appendChild(bar); bar.layoutSizingHorizontal = 'FILL'; bar.primaryAxisAlignItems = 'SPACE_BETWEEN'; bar.counterAxisAlignItems = 'CENTER';
    const t = figma.createText(); t.textStyleId = styles.find((x) => x.name === 'Font/Label/LG').id; t.characters = '春の作品'; t.fills = [__paint('Color/Text/Default')]; bar.appendChild(t); bar.appendChild(trigger(s));
    for (const h of [160, 120, 120]) { const r = figma.createRectangle(); r.name = 'Placeholder'; r.resize(100, h); r.fills = [__paint('Color/Background/Neutral/Default')]; __radius(r, 'Dimension/Radius/300'); f.appendChild(r); r.layoutSizingHorizontal = 'FILL'; }
    const put = (n, x, y) => { f.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.x = x; n.y = y; };
    put(m, 375 - 16 - s.w, 16 + 40 + 4); if (sub) put(sub, m.x + 4, m.y + offset(m, s.sub.at) + 40 + 4);
    return box;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) for (const row of ROWS) { const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/1000'); canvas.appendChild(r); for (const s of row) r.appendChild(screen(s)); }
  const item = S['Menu Item'], sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'メニューの中に並べる部品。Highlightedはマウスで指しているとき、Focusedはキーボードで動かしたときで、地の色は同じ。使えない項目もキーボードで移れるが、押せない。' }));
  const GUT = 208, HEAD = 32, grid = figma.createFrame(); grid.name = 'Grid'; grid.fills = []; grid.clipsContent = false; sec.appendChild(grid); grid.resize(GUT + item.width, HEAD + item.height); grid.appendChild(item); item.x = GUT; item.y = HEAD;
  const cap = (kind, text, x, cy) => { const t = __instance(doc, kind, null, { Text: text }); grid.appendChild(t); t.x = x; t.y = Math.round(cy === null ? 0 : cy - t.height / 2); };
  const left = Math.min(...item.children.map((c) => c.x)); let last;
  ITEM_STATES.forEach((s) => cap('_Doc/Caption', s, GUT + item.children.find((c) => c.name.endsWith('State=' + s)).x, null));
  for (const c of item.children) if (c.x === left) {
    const [size, type] = c.name.split(', ').map((p) => p.split('=')[1]), cy = HEAD + c.y + c.height / 2;
    if (size !== last) cap('_Doc/Caption Strong', size, 0, cy); last = size;
    cap('_Doc/Caption', type, 96, cy);
  }
  for (const name of ['Menu Group Label', 'Menu Divider']) { const c = __al(name, 'VERTICAL', 'Dimension/Space/300'); sec.appendChild(c); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: name + ' · Medium / Small / Large' })); c.appendChild(S[name]); }
  out.parts = sec.id; out.made = made; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn menuSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(ROWS)}, ${JSON.stringify(ITEM_STATES)});`);
