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
  const boxes = layout(figma, { switches, text: (path) => code[path]?.light?.isText && { width: code[path].light.textWidth, height: code[path].light.h }, valueOf: (name) => parseFloat(variables.variables[name]) });
  for (const [layer, box] of boxes) {
    if (only && !only.includes(layer)) continue;
    const rule = spec.layers[layer];
    if (!rule) { left.push({ layer, key: '*', why: null }); continue; }
    if (rule.skip) { left.push({ layer, key: '*', why: rule.skip }); continue; }
    const got = code[layer];
    if (!got?.light?.shown || !got.dark?.shown) { checks.push({ layer, key: 'layer', figma: 'ある', code: got?.light?.shown ? '暗い画面に無い' : got?.dark?.shown ? '明るい画面に無い' : 'ない', ok: false }); continue; }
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
  for (const layer of Object.keys(code)) if (!boxes.has(layer) && (code[layer].light?.shown || code[layer].dark?.shown) && !only && !drawn.has(String(spec.layers[layer].at))) checks.push({ layer, key: 'layer', figma: 'ない', code: 'ある', ok: false });
  return { checks, left, widths };
}

const numbers = (v) => (typeof v === 'number' ? [v] : typeof v === 'string' && /^[\d. -]+$/.test(v) ? v.split(' ').map(Number) : null);
function same(a, b) {
  const [m, n] = [numbers(a), numbers(b)];
  return m && n ? m.length === n.length && m.every((v, i) => Math.abs(v - n[i]) <= SAME) : a === b;
}
/** Four corners or four sides: one number when they are equal, else all four. */
const four = (list) => (list.every((v) => v === list[0]) ? r2(list[0]) : list.map(r2).join(' '));
const parts = (text, n = String(text ?? 0).split(' ').map(Number)) => (n.length === 1 ? Array(4).fill(n[0]) : n);
/** The variables that a layer with such a value should have: a value without a variable in Figma counts as null. */
const expected = (node, count) => {
  const [top, right, bottom, left] = parts(node.pad);
  return { paddingTop: top, paddingRight: right, paddingBottom: bottom, paddingLeft: left, itemSpacing: count > 1 && typeof node.gap === 'number' && node.gap, radius: parts(node.rad).some(Boolean), stroke: !!node.stroke };
};

/** Every value of a layer that can be compared. A color has two entries: the value in both modes, and the name of the variable. */
function figmaFacts({ node, count, x, y, w, h }, { variables, styles, effects }) {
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
    f['線の太さ'] = node.stroke ? four(parts(node.sw)) : null;
    const corners = parts(node.rad);
    f['角丸'] = four(corners);
    if (corners.some((c) => c && c < 9999)) f['角のなめらかさ'] = node.smooth ?? 0;
    f['影'] = node.effect ?? null;
    f['影の値'] = node.effect ? effectOf(node.effect, effects, variables) : null;
  }
  f['不透明度'] = node.op ?? 1;
  if (node.t !== 'TEXT' && !node.ink) for (const [key, there] of Object.entries(expected(node, count))) if (there) f[`${KEYS[key]}の変数`] = null;
  for (const [key, name] of Object.entries(node.bound ?? {})) if (!key.startsWith('font')) f[`${KEYS[key] ?? key}の変数`] = name;
  return f;
}
const KEYS = { width: '幅', height: '高さ', minWidth: '最小の幅', minHeight: '最小の高さ', maxHeight: '最大の高さ', itemSpacing: '間隔', counterAxisSpacing: '折り返しの間隔', paddingTop: '上の余白', paddingRight: '右の余白', paddingBottom: '下の余白', paddingLeft: '左の余白', radius: '角丸', stroke: '線の太さ', strokeWeight: '線の太さ', opacity: '不透明度' };

function codeFacts({ node }, { light, dark, names }, rule, nameOf) {
  /** A value that dark mode must not change; if it does, both are shown. */
  const both = (get) => { const [a, b] = [get(light), get(dark)]; return a === b ? a : `明 ${a} / 暗 ${b}`; };
  const f = { x: both((s) => r2(s.x)), y: both((s) => r2(s.y)), w: both((s) => r2(s.w)), h: both((s) => r2(s.h)) };
  const color = (key, get) => {
    const name = nameOf('color', get(names));
    const [a, b] = [colorOf(get(light)), colorOf(get(dark))];
    const nothing = !name && [a, b].every((v) => !v || v.endsWith('/0'));
    f[key] = nothing ? null : `${a} · ${b}`;
    f[`${key}の変数`] = name;
  };
  const px = (v) => nameOf('px', v);
  if (node.t === 'TEXT') {
    color('文字の色', (s) => s.color);
    const size = (s) => parseFloat(s.fontSize), spacing = (s) => `${r2(((parseFloat(s.letterSpacing) || 0) / size(s)) * 100)}%`; // 'normal' = 0
    const styles = [nameOf('family', names.fontFamily), px(names.fontSize), nameOf('weight', names.fontWeight), px(names.lineHeight), px(names.letterSpacing)];
    Object.assign(f, { 文字の大きさ: both(size), 行の高さ: both((s) => s.lineHeight), 字間: both(spacing), 太さ: both((s) => +s.fontWeight), 'Text Style': [...new Set(styles)].join(' + '), 下線: both((s) => s.underline) });
  } else if (node.ink) {
    // One color, or all of them when the shapes differ.
    const paint = (s) => (s.inks.length ? s.inks.map(colorOf).join(' + ') : null);
    f['アイコンの色'] = light.inks.length || dark.inks.length ? `${paint(light)} · ${paint(dark)}` : null;
    f['アイコンの色の変数'] = names.inks.map((v) => nameOf('color', v)).join(' + ') || null;
  }
  else {
    color('塗り', (s) => s.fill);
    color('線', (s) => s.stroke);
    f['線の太さ'] = f['線'] === null ? null : both((s) => four(s.strokeWidths));
    if (f['線'] === null) f['線の変数'] = null;
    f['角丸'] = both((s) => four(radii(s)));
    f['角のなめらかさ'] = both((s) => (s.smooth ? 0.6 : 0));
    const none = light.shadow === 'none' && dark.shadow === 'none';
    f['影'] = none ? null : nameOf('shadow', names.shadow) ?? '変数ではない影';
    f['影の値'] = none ? null : `${shadowOf(light.shadow)} · ${shadowOf(dark.shadow)}`;
  }
  f['不透明度'] = both((s) => +s.opacity);
  const first = (...list) => list.map(px).find(Boolean) ?? null;
  const side = (s) => first(names[`padding${s}`] + names[`border${s}`], names[`padding${s}`]);
  Object.assign(f, {
    幅の変数: first(names.minWidth, names.width), 高さの変数: first(names.minHeight, names.height), 最小の幅の変数: px(names.minWidth), 最小の高さの変数: px(names.minHeight), 最大の高さの変数: px(names.maxHeight),
    間隔の変数: px(node.dir === 'V' ? names.rowGap : names.columnGap), 上の余白の変数: side('Top'), 右の余白の変数: side('Right'), 下の余白の変数: side('Bottom'), 左の余白の変数: side('Left'),
    角丸の変数: px(radii(names).find(Boolean)), 折り返しの間隔の変数: px(names.rowGap), 線の太さの変数: px(names.strokeWidths.find(Boolean)), 不透明度の変数: nameOf('number', names.opacity),
  });
  for (const key of Object.keys(rule.tokens ?? {})) f[key] = px(names.tokens[key]);
  return f;
}
/** corner.module.css draws Figma's radius with 1.6 times the size, as a superellipse. */
const radii = (s) => s.radii.map((v) => r2(s.smooth ? v / 1.6 : v));
/** `rgba(0, 0, 0, 0.08) 0px 4px 8px 0px, …` → `0 4 8 0 #000000/0.08, …` */
const shadowOf = (css) => (css === 'none' ? 'なし' : css.split(/,(?![^(]*\))/).map((one) => {
  const [, color, rest] = /^\s*(rgba?\([^)]*\))\s*(.*)$/.exec(one);
  return `${rest.includes('inset') ? 'inset ' : ''}${rest.match(/-?[\d.]+(?=px)/g).map(Number).join(' ')} ${colorOf(color)}`;
}).join(', '));
/** The same for an Effect Style. Its colors in dark mode are those of the variables `<style>/Layer n`. */
function effectOf(name, effects, variables) {
  const layers = (effects?.[name] ?? '').split(', ').map((l) => l.replace('DROP_SHADOW ', '').replace('INNER_SHADOW ', 'inset '));
  const dark = layers.map((l, i) => { const color = variables[`${name}/Layer ${i + 1}`]?.split('|')[1]; return color ? l.replace(/#.*$/, colorOf(color)) : l; });
  return `${layers.join(', ')} · ${dark.join(', ')}`;
}
