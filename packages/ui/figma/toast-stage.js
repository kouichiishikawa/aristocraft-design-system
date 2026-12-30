// Prints the `use_figma` script that builds or updates the component of the "Toast" page.
//   node figma/toast-stage.js → use_figma   (run icons-stage.js, spinner-stage.js, button-stage.js and icon-button-stage.js first; add --check to see the differences without writing)
// Toast — Type 4 × Described 2 = 8. Design: docs/components/toast.md
//
//   Icon Area > Icon      fixed by Type, so it has no property. Default has none, Loading has the Spinner
//   Words > Message                              Described=False
//   Words > Title Area > Title, Description      Described=True. The first line is 24 high in both
//   End > Action, Close   32px high. Loading has none: it cannot be closed
// A frame cannot hug a short text and also wrap a long one, so the variants are 400 wide and an instance is made narrower by hand (tried 2026-12-30).
// Each text property has one Text Style, so Figma's linked-text bug (lib/label-set.js) cannot mix two of them.
import { fieldLib } from './lib/field.js';
import { TOAST_GRID } from './toast-grid.js';

const TYPES = { // [icon, its color]; default first: Figma takes the top-left variant as the default
  Default: null,
  Success: ['Icon/Circle Check', 'Color/Icon/Status/Success'],
  Error: ['Icon/Circle Alert', 'Color/Icon/Status/Error'],
  Loading: ['Spinner'],
};
const TEXTS = { Message: '操作の結果を1文で書きます。', Title: '操作の結果を1文で書きます。', Description: 'くわしい説明を1文で書きます。' };
const DESCRIPTION = '操作の結果を伝え、数秒で消える短い通知。画面の下の中央に、ほかの物の上に重ねて出す。見逃しても困らないことだけに使う。Type: Default（アイコンなし）· Success · Error（もう一度試せば済む軽い失敗）· Loading（終わるとSuccessかErrorに変わる）。Described=Trueで説明の2行目が付く。ボタン（Show Action）は1つまで。DefaultとSuccessは5秒で消え、ボタン付きとErrorは閉じるまで残る。幅は400まで。置いたあとに、短い文では右の端を縮めて文に合わせる。いくつも重なるときは400、スマホでは幅いっぱいにそろえる。長い文は折り返し、省略しない。直すまで残す知らせはBanner、答えるまで進めない確認はDialog、1つの欄の間違いは欄の下のエラーを使う。実装: toast.success(message, { description, action })';

const BODY = String.raw`
const TYPES = __TYPES__, G = __GRID__, TEXTS = __TEXTS__, S = (n) => 'Dimension/Space/' + n;
const icon = await loadIcons(Object.values(TYPES).filter((x) => x && x[1]).map((x) => x[0])), spinner = await main('Spinner', 'Spinner'), buttons = await main('Button', 'Button'), iconButtons = await main('Icon Button', 'Icon Button'), iconX = await main('Icons', 'Icon/X');
const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Floating'); if (!shadow) throw new Error('style missing: Elevation/Shadow/Floating');
const items = Object.keys(TYPES).flatMap((type, r) => ['False', 'True'].map((d, c) => ({ type, look: TYPES[type], described: d === 'True', end: type !== 'Loading', x: G.pad + c * G.colW, y: G.pad + r * G.rowH, name: 'Type=' + type + ', Described=' + d,
  layers: [...(TYPES[type] ? ['Icon Area/Icon'] : []), ...(d === 'True' ? ['Words/Title Area/Title', 'Words/Description'] : ['Words/Message']), ...(type !== 'Loading' ? ['End/Action', 'End/Close'] : [])] })));
const fillW = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const words = (parent, name, style, ink) => { const t = text(name, style, TEXTS[name], ink); parent.appendChild(t); fillText(t); };
const create = (i) => {
  const c = component('HORIZONTAL'); c.resize(G.width, 48); c.counterAxisSizingMode = 'AUTO';
  if (i.look) { const a = auto('Icon Area', 'HORIZONTAL'); c.appendChild(a); if (i.look[1]) a.appendChild(icon('Medium', i.look[0], 'Icon', i.look[1])); else { const s = variant(spinner, 'Size=Medium').createInstance(); s.name = 'Icon'; a.appendChild(s); } }
  const w = fillW(c, auto('Words', 'VERTICAL'));
  if (i.described) { words(fillW(w, auto('Title Area', 'VERTICAL')), 'Title', 'Font/Label/MD', 'Color/Text/Default'); words(w, 'Description', 'Font/Body/SM', 'Color/Text/Subtle'); } else words(w, 'Message', 'Font/Body/SM', 'Color/Text/Default');
  if (!i.end) return c;
  const e = auto('End', 'HORIZONTAL'); c.appendChild(e);
  exposed(e, props(variant(buttons, 'Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label: '元に戻す' }), 'Action');
  const x = variant(iconButtons, 'Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(); x.name = 'Close'; props(x.children.find((n) => n.name === 'Icon'), { Glyph: iconX.id }); e.appendChild(x);
  return c;
};
const update = (c, i) => {
  const R = 'Dimension/Radius/400', W = 'Border/Width/Default';
  bind(c, { minHeight: 'Dimension/Size/1200', paddingLeft: S(400), paddingRight: S(i.end ? 200 : 400), paddingTop: S(200), paddingBottom: S(200), itemSpacing: S(300), topLeftRadius: R, topRightRadius: R, bottomLeftRadius: R, bottomRightRadius: R, strokeTopWeight: W, strokeRightWeight: W, strokeBottomWeight: W, strokeLeftWeight: W });
  put(c, 'maxWidth', G.width); put(c, 'cornerSmoothing', 0.6); color(c, 'fills', 'Elevation/Surface/Overlay'); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
  if (c.effectStyleId !== shadow.id) write(c, 'effect', () => { c.effectStyleId = shadow.id; });
  if (i.look) bind(layer(c, 'Icon Area'), { paddingTop: S(150) }); // 4 + 2: the icon (20) is centered on the first line (24)
  if (i.look?.[1]) for (const s of layer(c, 'Icon Area/Icon').findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', i.look[1]);
  bind(layer(c, 'Words'), { paddingTop: S(100), paddingBottom: S(100) });
  if (i.described) bind(layer(c, 'Words/Title Area'), { paddingTop: S('050'), paddingBottom: S('050') });
  for (const [path, style, ink] of [['Words/Message', 'Font/Body/SM', 'Default'], ['Words/Title Area/Title', 'Font/Label/MD', 'Default'], ['Words/Description', 'Font/Body/SM', 'Subtle']]) { const t = layer(c, path); if (t) { put(t, 'textStyleId', styles[style].id); color(t, 'fills', 'Color/Text/' + ink); } }
  if (i.end) bind(layer(c, 'End'), { itemSpacing: S(100) });
};
const { id } = await buildField({ page: 'Toast', name: 'Toast', x: 0, y: 0, isSet: true, description: __DESCRIPTION__, items, size: [G.pad * 2 + G.colW + G.width, G.pad * 2 + 3 * G.rowH + 72], create, update, links: [
  ['End/Action', 'Show Action', 'visible', false], ['Words/Message', 'Message', 'characters', TEXTS.Message], ['Words/Title Area/Title', 'Title', 'characters', TEXTS.Title], ['Words/Description', 'Description', 'characters', TEXTS.Description]] });
return { ...report(), changes: out.created ? out.changes.length : out.changes, id, at: items.map((i) => [i.c.id, i.name, i.c.width, i.c.height]) };`;

export const toastScript = (check) => `${fieldLib(check)}${BODY}`.replace('__TYPES__', () => JSON.stringify(TYPES)).replace('__GRID__', () => JSON.stringify(TOAST_GRID)).replace('__TEXTS__', () => JSON.stringify(TEXTS)).replace('__DESCRIPTION__', () => JSON.stringify(DESCRIPTION));
if (process.argv[1]?.endsWith('toast-stage.js')) process.stdout.write(toastScript());
