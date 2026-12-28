// Compares one variant of Figma with what was measured in the browser. Works on plain data: no Figma, no browser.
import { colorOf } from './tokens.js';
import { layout } from './layout.js';

/** Positions and sizes may differ by this much, in px: both sides are rounded (Figma to 0.01, the browser to 1/64). */
export const SAME = 0.05;
const WEIGHT = { Regular: 400, Medium: 500, 'Semi Bold': 600, Bold: 700 };
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * `figma` = the tree of the variant, `code` = `{ path: { light, dark, names } }` from measure.js, `spec.layers` = where each layer is.
 * Returns `{ checks: [{ layer, key, figma, code, ok }], left: [{ layer, key, why }], widths: [{ layer, figma, code }] }`.
 */
export function compareVariant({ figma, code, spec, switches, only, variables, nameOf }) {
  const checks = [], left = [], widths = [];
  const boxes = layout(figma, { switches, text: (path) => code[path]?.light.isText && { width: code[path].light.textWidth, height: code[path].light.h }, valueOf: (name) => parseFloat(variables.variables[name]) });
  for (const [layer, box] of boxes) {
    if (only && !only.includes(layer)) continue;
    const rule = spec.layers[layer];
    if (!rule) { left.push({ layer, key: '*', why: null }); continue; }
    if (rule.skip) { left.push({ layer, key: '*', why: rule.skip }); continue; }
    const got = code[layer];
    if (!got?.light.shown) { checks.push({ layer, key: 'layer', figma: 'ある', code: 'ない', ok: false }); continue; }
    if (box.hugs) widths.push({ layer, figma: box.node.w, code: r2(got.light.textWidth) });
    const a = figmaFacts(box, variables), b = codeFacts(box, got, rule, nameOf);
    for (const key of Object.keys(a)) {
      if (box.hugs && key === 'w') { left.push({ layer, key, why: '文字の幅は書体で変わる。値だけを記録する' }); continue; }
      if (layer === '' && (key === 'x' || key === 'y')) continue; // the origin
      if (rule.omit?.[key]) { left.push({ layer, key, why: rule.omit[key] }); continue; }
      if (key === '間隔の変数' && box.count < 2) { left.push({ layer, key, why: '並ぶものが1つなので、間隔は効かない' }); continue; }
      if (rule.ring && key === '角丸の変数' && a[key] !== b[key]) { left.push({ layer, key, why: '輪の角丸は、部品の角丸に2pxを足して出す。値で比べる' }); continue; }
      checks.push({ layer, key, figma: a[key], code: b[key] ?? null, ok: same(a[key], b[key] ?? null) });
    }
  }
  // A layer that the browser draws and Figma hides (or lacks) is a difference too.
  const drawn = new Set([...boxes.keys()].map((layer) => String(spec.layers[layer]?.at)));
  for (const layer of Object.keys(code)) if (!boxes.has(layer) && code[layer].light.shown && !only && !drawn.has(String(spec.layers[layer].at))) checks.push({ layer, key: 'layer', figma: 'ない', code: 'ある', ok: false });
  return { checks, left, widths };
}

const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= SAME : a === b);

/** Every value of a layer that can be compared. A color has two entries: the value in both modes, and the name of the variable. */
function figmaFacts({ node, x, y, w, h }, { variables, styles }) {
  const f = { x: r2(x), y: r2(y), w: r2(w), h: r2(h) };
  const color = (key, paints) => {
    const p = paints?.[0];
    const [, dark] = (variables[p?.[0]] ?? '').split('|');
    f[key] = p ? `${colorOf(p)} · ${dark ? colorOf(dark) : colorOf(p)}` : null;
    f[`${key}の変数`] = p?.[0] ?? null;
  };
  if (node.t === 'TEXT') {
    color('文字の色', node.fill);
    const [size, line, spacing, weight] = (styles[node.style] ?? node.font?.split('|').toSpliced(0, 2).join('|') ?? '').split('|');
    Object.assign(f, { 文字の大きさ: +size, 行の高さ: line, 字間: spacing, 太さ: WEIGHT[weight], 'Text Style': node.style?.replace(/ Underlined$/, '') ?? null, 下線: node.deco === 'UNDERLINE' });
  } else if (node.ink) color('アイコンの色', node.ink);
  else {
    color('塗り', node.fill);
    color('線', node.stroke);
    f['線の太さ'] = node.stroke ? parseFloat(node.sw) : null;
    f['角丸'] = parseFloat(node.rad ?? 0);
    if (f['角丸'] && f['角丸'] < 9999) f['角のなめらかさ'] = node.smooth ?? 0;
    if (node.effect) f['影'] = node.effect;
  }
  if (node.op !== undefined || node.bound?.opacity) f['不透明度'] = node.op ?? 1;
  for (const [key, name] of Object.entries(node.bound ?? {})) if (!key.startsWith('font')) f[`${KEYS[key] ?? key}の変数`] = name;
  return f;
}
const KEYS = { width: '幅', height: '高さ', minWidth: '最小の幅', minHeight: '最小の高さ', maxHeight: '最大の高さ', itemSpacing: '間隔', counterAxisSpacing: '折り返しの間隔', paddingTop: '上の余白', paddingRight: '右の余白', paddingBottom: '下の余白', paddingLeft: '左の余白', radius: '角丸', stroke: '線の太さ', strokeWeight: '線の太さ', opacity: '不透明度' };

function codeFacts({ node }, { light, dark, names }, rule, nameOf) {
  const f = { x: r2(light.x), y: r2(light.y), w: r2(light.w), h: r2(light.h) };
  const color = (key, get) => {
    const name = nameOf('color', get(names));
    const [a, b] = [colorOf(get(light)), colorOf(get(dark))];
    const nothing = !name && (!a || a.endsWith('/0'));
    f[key] = nothing ? null : `${a} · ${b}`;
    f[`${key}の変数`] = name;
  };
  const px = (v) => nameOf('px', v);
  if (node.t === 'TEXT') {
    color('文字の色', (s) => s.color);
    const size = parseFloat(light.fontSize), spacing = light.letterSpacing === 'normal' ? 0 : parseFloat(light.letterSpacing);
    const styles = [nameOf('family', names.fontFamily), px(names.fontSize), nameOf('weight', names.fontWeight), px(names.lineHeight), px(names.letterSpacing)];
    Object.assign(f, { 文字の大きさ: size, 行の高さ: light.lineHeight, 字間: `${r2((spacing / size) * 100)}%`, 太さ: +light.fontWeight, 'Text Style': [...new Set(styles)].join(' + '), 下線: light.underline });
  } else if (node.ink) color('アイコンの色', (s) => s.color);
  else {
    color('塗り', (s) => s.fill);
    color('線', (s) => s.stroke);
    f['線の太さ'] = f['線'] === null ? null : light.strokeWidth;
    if (f['線'] === null) f['線の変数'] = null;
    f['角丸'] = radius(light);
    f['角のなめらかさ'] = light.smooth ? 0.6 : 0;
    if (light.shadow !== 'none') f['影'] = nameOf('shadow', names.shadow);
  }
  f['不透明度'] = +light.opacity;
  const first = (...list) => list.map(px).find(Boolean) ?? null;
  const side = (s) => first(names[`padding${s}`] + names[`border${s}`], names[`padding${s}`]);
  Object.assign(f, {
    幅の変数: first(names.minWidth, names.width), 高さの変数: first(names.minHeight, names.height), 最小の幅の変数: px(names.minWidth), 最小の高さの変数: px(names.minHeight), 最大の高さの変数: px(names.maxHeight),
    間隔の変数: px(node.dir === 'V' ? names.rowGap : names.columnGap), 上の余白の変数: side('Top'), 右の余白の変数: side('Right'), 下の余白の変数: side('Bottom'), 左の余白の変数: side('Left'),
    角丸の変数: px(names.ownRadius === undefined ? radius(names) : r2(names.smooth ? names.ownRadius / 1.6 : names.ownRadius)), 折り返しの間隔の変数: px(names.rowGap), 線の太さの変数: px(names.strokeWidth), 不透明度の変数: nameOf('number', names.opacity),
  });
  for (const key of Object.keys(rule.tokens ?? {})) f[key] = px(names.tokens[key]);
  return f;
}
/** corner.module.css draws Figma's radius with 1.6 times the size, as a superellipse. */
const radius = (s) => r2(s.smooth ? s.radius / 1.6 : s.radius);
