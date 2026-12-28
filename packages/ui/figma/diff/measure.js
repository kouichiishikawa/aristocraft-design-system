// Runs in the browser: the values of one element, as plain data. `rule` is the entry of the layer in the spec:
//   at     selector inside the root, or several (the first one on the screen counts); '' = the root
//   text   'control' = an <input>, 'block' = the whole content box (a <textarea>); the text of other elements is found by itself
//   from   pseudo-element that has the color of the text, e.g. '::placeholder'
//   line   pseudo-element that draws the line, e.g. '::before'
//   svg    a shape inside an <svg>: its own fill and stroke
//   ring   an outline: true = of the element, '::after' = of that pseudo-element
//   center the box is turned (a dot of Spinner): only its middle counts
//   inline a text link: as high as its line, whatever the browser says about the box
//   dim    pseudo-element that has the opacity
//   Besides the values, `others` lists the looks that no key has (a filter, a turn, …), so that none is lost in silence.
//   tokens a value that the code has on another element: { '左の余白の変数': { at: '.Tag-content', css: 'paddingLeft' } }

const NUMBERS = ['width', 'height', 'minWidth', 'minHeight', 'maxHeight', 'rowGap', 'columnGap', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'];
const SIDES = ['Top', 'Right', 'Bottom', 'Left'], CORNERS = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'];

export function read(el, rule, root, isText) {
  const s = getComputedStyle(el), box = el.getBoundingClientRect(), base = root.getBoundingClientRect();
  const out = { x: box.left - base.left, y: box.top - base.top, w: box.width, h: box.height, shown: s.visibility === 'visible' };
  if (root.matches('a') && rule.inline !== false && getComputedStyle(root).display === 'inline') out.y += (parseFloat(getComputedStyle(root).lineHeight) - base.height) / 2;
  for (const n of NUMBERS) out[n] = parseFloat(s[n.startsWith('border') ? `${n}Width` : n]) || 0;
  if (rule.inline && s.display === 'inline') { out.h = parseFloat(s.lineHeight); out.y = 0; }
  if (rule.center) { out.x += (box.width - out.width) / 2; out.y += (box.height - out.height) / 2; out.w = out.width; out.h = out.height; }

  Object.assign(out, { fill: s.backgroundColor, smooth: CORNERS.map((c) => bend(s[`corner${c}Shape`])), radii: CORNERS.map((c) => parseFloat(s[`border${c}Radius`]) || 0), shadow: s.boxShadow });
  out.color = rule.from ? getComputedStyle(el, rule.from).color : s.color;
  out.opacity = getComputedStyle(el, rule.dim).opacity;
  out.total = parents(el, root).reduce((n, e) => n * getComputedStyle(e).opacity, out.opacity * (rule.dim ? s.opacity : 1));
  out.inks = inks(el);
  out.string = stringOf(el, rule);
  out.cut = s.textOverflow === 'ellipsis';
  out.others = others(s, rule);

  if (rule.svg) {
    const line = s.stroke === 'none' ? 0 : parseFloat(s.strokeWidth);
    return Object.assign(out, { fill: s.fill === 'none' ? null : faint(s.fill, s.fillOpacity), stroke: line ? faint(s.stroke, s.strokeOpacity) : null, strokeWidths: SIDES.map(() => line), x: out.x - line / 2, y: out.y - line / 2, w: out.w + line, h: out.h + line, tokens: {} });
  }

  const line = rule.line ? getComputedStyle(el, rule.line) : s;
  out.strokeWidths = SIDES.map((side) => parseFloat(line[`border${side}Width`]) || 0);
  out.stroke = SIDES.map((side, i) => (out.strokeWidths[i] ? line[`border${side}Color`] : null));
  if (rule.ring) {
    const ring = rule.ring === true ? s : getComputedStyle(el, rule.ring);
    const gap = parseFloat(ring.outlineOffset) || 0;
    Object.assign(out, { x: out.x - gap, y: out.y - gap, w: out.w + 2 * gap, h: out.h + 2 * gap, fill: null, stroke: ring.outlineStyle === 'none' ? null : ring.outlineColor, strokeWidths: SIDES.map(() => parseFloat(ring.outlineWidth)) });
    // The outline runs outside: its radius grows by the gap. corner.module.css has 1.6 times the radius of Figma.
    out.shown &&= ring.outlineStyle !== 'none';
    out.radii = out.radii.map((v, i) => v + (v < 9999 ? gap * (out.smooth[i] ? 1.6 : 1) : 0));
  }

  Object.assign(out, { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, underline: s.textDecorationLine.includes('underline') });
  const text = isText && (rule.text ?? textRect(el));
  if (text) Object.assign(out, placeText(text, el, out, s, base));

  out.tokens = {};
  for (const [key, { at, css }] of Object.entries(rule.tokens ?? {})) {
    const from = [at].flat().map((q) => (q === '' ? root : root.querySelector(q))).find(Boolean);
    out.tokens[key] = from ? getComputedStyle(from)[css] : null;
  }
  return out;
}

/** 1.8 for `superellipse(1.8)`, 0 for a round corner. */
const bend = (shape) => { const n = parseFloat(/^superellipse\((.+)\)$/.exec(shape)?.[1] ?? 1); return n === 1 ? 0 : n; };

/** The elements around `el`, up to `end` with it. */
function parents(el, end) {
  const list = [];
  for (let e = el; e !== end && e.parentElement; ) list.push(e = e.parentElement);
  return list;
}

/** A color with an opacity on top: `rgb(1, 2, 3)` and 0.5 → `rgba(1, 2, 3, 0.5)`. */
function faint(color, opacity) {
  if (+opacity === 1 || color === 'none') return color;
  const [r, g, b, a = 1] = color.match(/[\d.]+/g);
  return `rgba(${r}, ${g}, ${b}, ${a * opacity})`;
}

/** The colors that an icon or a Spinner really paints, each once: the lines and faces of its shapes, or the grounds of its dots. */
function inks(el) {
  const isDrawn = (e) => e.getClientRects().length > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const shapes = [...el.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse')];
  const paint = (e) => {
    const s = getComputedStyle(e), opacity = parents(e, el).slice(0, -1).reduce((n, g) => n * getComputedStyle(g).opacity, +s.opacity);
    return [parseFloat(s.strokeWidth) ? faint(s.stroke, s.strokeOpacity * opacity) : 'none', faint(s.fill, s.fillOpacity * opacity)];
  };
  // The dots of a Spinner fade one after another. Their opacities are compared in Spinner itself.
  const dot = (e) => [getComputedStyle(e), getComputedStyle(e, '::before')].filter((s) => +s.opacity).map((s) => s.backgroundColor);
  const paints = shapes.length ? shapes.filter((e) => isDrawn(e) && !e.closest('defs, clipPath, mask, symbol')).flatMap(paint) : [...el.children].filter(isDrawn).flatMap(dot);
  return [...new Set(paints)].filter((p) => p !== 'none' && !/, 0\)$/.test(p.startsWith('rgba') ? p : ''));
}

/** The characters on the screen that belong to the element itself, with what `::before` and `::after` write. */
function stringOf(el, rule) {
  if (rule.from === '::placeholder') return el.value ? '' : el.placeholder;
  if (el.matches('input, textarea')) return el.value;
  const written = (pseudo) => { const { content, display } = getComputedStyle(el, pseudo); return display !== 'none' && /^".*"$/s.test(content) ? JSON.parse(content) : ''; };
  return written('::before') + [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('') + written('::after');
}

/** Looks that have no key of their own. Moving a box is not one: its place is compared. */
const USUAL = { mixBlendMode: 'normal', filter: 'none', backdropFilter: 'none', backgroundImage: 'none', clipPath: 'none', maskImage: 'none', textTransform: 'none', fontStyle: 'normal', textShadow: 'none', rotate: 'none', scale: 'none' };
const STILL = { rotate: '0deg', scale: '1' };
function others(s, rule) {
  const list = Object.entries(USUAL).filter(([key, usual]) => s[key] !== usual && s[key] !== STILL[key]).map(([key]) => `${key} ${s[key]}`);
  if (s.transform !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(s.transform) && !rule.center) list.push(`transform ${s.transform}`);
  const lines = new Set(SIDES.filter((side) => parseFloat(s[`border${side}Width`])).map((side) => s[`border${side}Style`]));
  if (rule.ring === true) lines.add(s.outlineStyle);
  for (const style of lines) if (style !== 'solid' && style !== 'none') list.push(`borderStyle ${style}`);
  return list;
}

/** The box of the text that is directly in the element, without the text of its children. */
function textRect(el) {
  const range = document.createRange();
  const rects = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).map((n) => { range.selectNodeContents(n); return range.getBoundingClientRect(); });
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left)), right = Math.max(...rects.map((r) => r.right));
  return { left, width: right - left, top: rects[0].top, height: textHeight(el) };
}

/** Figma's text layer is as high as its line. The browser gives the height of the letters, and rounds down the space above them. */
function placeText(text, el, out, s, base) {
  const line = parseFloat(s.lineHeight);
  if (text === 'block') return { x: out.x + out.paddingLeft, y: out.y + out.paddingTop, w: out.w - out.paddingLeft - out.paddingRight, h: out.h - out.paddingTop - out.paddingBottom };
  if (text === 'control') return { y: out.y + (out.h - line) / 2, h: line };
  const lines = textLines(el);
  return { isText: true, textWidth: text.width, x: text.left - base.left, w: Math.max(out.w - (text.left - el.getBoundingClientRect().left), 0), y: text.top - base.top - Math.floor((line - text.height) / 2), h: line * lines };
}
function lineRects(el) {
  const range = document.createRange();
  range.selectNodeContents([...el.childNodes].find((n) => n.nodeType === 3 && n.data.trim()));
  return [...range.getClientRects()];
}
const textLines = (el) => new Set(lineRects(el).map((r) => Math.round(r.top))).size;
const textHeight = (el) => lineRects(el)[0].height;
