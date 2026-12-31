// Runs in the browser: the values of one element, as plain data. `rule` is the entry of the layer in the spec:
//   at     selector inside the root, or several (the first one on the screen counts); '' = the root
//   text   'control' = an <input>, 'block' = the whole content box (a <textarea>); the text of other elements is found by itself
//   from   pseudo-element that has the color of the text, e.g. '::placeholder'
//   empty  the same, only while the <input> is empty: Figma has one layer for the value and the placeholder
//   line   pseudo-element that draws the line, e.g. '::before'
//   svg    a shape inside an <svg>: its own fill and stroke
//   bar    a line on one side that Figma draws as a filled box (Divider): its color is the fill
//   face   selector inside the element: a child that lies exactly on it and draws its ground and shadow (SegmentedControl)
//   ring   an outline: true = of the element, '::after' = of that pseudo-element
//   center the box is turned (a dot of Spinner): only its middle counts
//   inline a text link: as high as its line, whatever the browser says about the box
//   dim    pseudo-element that has the opacity
//   Besides the values, `others` lists the looks that no key has (a filter, a turn, …), so that none is lost in silence.
//   tokens a value that the code has on another element: { '左の余白の変数': { at: '.Tag-content', css: 'paddingLeft' } }

const NUMBERS = ['width', 'height', 'minWidth', 'minHeight', 'maxHeight', 'rowGap', 'columnGap', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'];
const SIDES = ['Top', 'Right', 'Bottom', 'Left'], CORNERS = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'];

/** `hasRing`: a layer compares the outline of this element, this one or another. */
export function read(el, rule, root, isText, hasRing = rule.ring === true) {
  if (rule.empty && el.matches(':placeholder-shown')) rule = { ...rule, from: rule.empty };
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
  out.others = others(el, s, rule, hasRing);
  if (rule.face) wearFace(out, el, s, el.querySelector(rule.face));

  if (rule.svg) {
    const line = s.stroke === 'none' ? 0 : parseFloat(s.strokeWidth);
    return Object.assign(out, { fill: s.fill === 'none' ? null : faint(s.fill, s.fillOpacity), stroke: line ? faint(s.stroke, s.strokeOpacity) : null, strokeWidths: SIDES.map(() => line), x: out.x - line / 2, y: out.y - line / 2, w: out.w + line, h: out.h + line, tokens: {} });
  }

  const line = rule.line ? getComputedStyle(el, rule.line) : s;
  out.strokeWidths = SIDES.map((side) => (rule.line && isGone(line) ? 0 : parseFloat(line[`border${side}Width`]) || 0));
  out.stroke = SIDES.map((side, i) => (out.strokeWidths[i] ? faint(line[`border${side}Color`], rule.line ? line.opacity : 1) : null));
  if (rule.bar) {
    // Only when it is the one thing drawn: with a second line or a ground besides it, both stay lines and are differences.
    const drawn = out.stroke.filter(Boolean);
    if (drawn.length === 1 && /, 0\)$/.test(out.fill)) Object.assign(out, { fill: drawn[0], stroke: SIDES.map(() => null), strokeWidths: SIDES.map(() => 0) });
  }
  if (rule.ring) {
    const ring = rule.ring === true ? s : getComputedStyle(el, rule.ring);
    const gap = parseFloat(ring.outlineOffset) || 0, isDrawn = ring.outlineStyle !== 'none' && (rule.ring === true || !isGone(ring));
    Object.assign(out, { x: out.x - gap, y: out.y - gap, w: out.w + 2 * gap, h: out.h + 2 * gap, fill: null, stroke: isDrawn ? faint(ring.outlineColor, rule.ring === true ? 1 : ring.opacity) : null, strokeWidths: SIDES.map(() => parseFloat(ring.outlineWidth)) });
    // The outline runs outside: its radius grows by the gap. corner.module.css has 1.6 times the radius of Figma.
    out.shown &&= isDrawn;
    out.radii = out.radii.map((v, i) => v + (v < 9999 ? gap * (out.smooth[i] ? 1.6 : 1) : 0));
  }

  Object.assign(out, { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, underline: s.textDecorationLine.includes('underline') });
  const text = isText && (rule.text ?? textRect(el));
  // The place of what is typed into a field cannot be measured, so its alignment is read. Other text shows it in its place.
  if (isText && rule.text) out.others.push(...aligned(rule.from ? getComputedStyle(el, rule.from) : s));
  if (text) Object.assign(out, placeText(text, el, out, s, base));

  out.tokens = {};
  for (const [key, { at, css }] of Object.entries(rule.tokens ?? {})) {
    const from = [at].flat().map((q) => (q === '' ? root : root.querySelector(q))).find(Boolean);
    out.tokens[key] = from ? getComputedStyle(from)[css] : null;
  }
  return out;
}

/** Takes the ground and the shadow from `face`. What the element draws besides it, and a face that does not lie on it, is a difference. */
function wearFace(out, el, s, face) {
  const f = face && getComputedStyle(face);
  if (!face?.checkVisibility({ visibilityProperty: true })) return;
  if (!/, 0\)$/.test(s.backgroundColor)) out.others.push('ground besides the face');
  if (s.boxShadow !== 'none') out.others.push('shadow besides the face');
  const [a, b] = [el, face].map((e) => e.getBoundingClientRect());
  for (const side of ['x', 'y', 'width', 'height']) if (Math.abs(a[side] - b[side]) > 0.05) out.others.push(`face ${side} ${b[side] - a[side]}px`);
  for (const c of CORNERS) for (const key of [`border${c}Radius`, `corner${c}Shape`]) if (f[key] !== s[key]) out.others.push(`face ${key} ${f[key]}`);
  out.others.push(...others(face, f, {}, false).map((look) => `face ${look}`));
  if (SIDES.some((side) => parseFloat(f[`border${side}Width`]))) out.others.push('face border');
  Object.assign(out, { fill: faint(f.backgroundColor, f.opacity), shadow: f.boxShadow });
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

/** A pseudo-element that is not on the screen. It still has all its styles. */
const isGone = (s) => ['none', 'normal'].includes(s.content) || s.display === 'none' || s.visibility !== 'visible';

/** The alignment that is not that of Figma's text layers (left), written as reader.js writes it. */
function aligned({ textAlign, direction }) {
  const isRtl = direction === 'rtl', side = { start: isRtl ? 'right' : 'left', end: isRtl ? 'left' : 'right' }[textAlign] ?? textAlign;
  return side === 'left' ? [] : [`textAlignHorizontal ${side.toUpperCase()}`];
}

/** Looks that have no key of their own. Moving a box is not one: its place is compared. */
const USUAL = { mixBlendMode: 'normal', filter: 'none', backdropFilter: 'none', backgroundImage: 'none', clipPath: 'none', maskImage: 'none', textTransform: 'none', fontStyle: 'normal', textShadow: 'none', rotate: 'none', scale: 'none' };
const STILL = { rotate: '0deg', scale: '1' };
function others(el, s, rule, hasRing) {
  const list = looks(s, rule.center), pseudo = rule.line ?? (rule.ring === true ? undefined : rule.ring);
  const hasBorder = SIDES.some((side) => parseFloat(s[`border${side}Width`])), hasOutline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  list.push(...kinds(s, 'border'));
  if (rule.line && hasBorder) list.push(`border besides ${rule.line}`);
  if (hasOutline && !hasRing) list.push(`outline ${s.outlineStyle} ${s.outlineWidth}`);
  if (rule.ring === true) list.push(...kinds(s, 'outline'));
  if (rule.svg && s.stroke !== 'none' && s.strokeDasharray !== 'none') list.push(`strokeDasharray ${s.strokeDasharray}`);
  if (!['none', 'underline'].includes(s.textDecorationLine)) list.push(`textDecorationLine ${s.textDecorationLine}`);
  if (s.textDecorationLine !== 'none' && s.textDecorationStyle !== 'solid') list.push(`textDecorationStyle ${s.textDecorationStyle}`);
  const drawn = pseudo && getComputedStyle(el, pseudo);
  if (drawn && !isGone(drawn)) list.push(...kinds(drawn, rule.line ? 'border' : 'outline'), ...[...looks(drawn), ...offEdge(drawn, s)].map((look) => `${pseudo} ${look}`));
  return [...new Set(list)];
}
function looks(s, isCentered) {
  const list = Object.entries(USUAL).filter(([key, usual]) => s[key] !== usual && s[key] !== STILL[key]).map(([key]) => `${key} ${s[key]}`);
  if (s.transform !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(s.transform) && !isCentered) list.push(`transform ${s.transform}`);
  return list;
}
/** The kinds of the lines that are not solid. `what`: border or outline. */
function kinds(s, what) {
  const lines = what === 'outline' ? [''] : SIDES;
  const styles = lines.filter((side) => parseFloat(s[`${what}${side}Width`])).map((side) => s[`${what}${side}Style`]);
  return [...new Set(styles)].filter((style) => style !== 'solid' && style !== 'none').map((style) => `${what}Style ${style}`);
}
/** The place and the corners of a layer are read from its element, so what draws its line has to lie on the edge of that element. */
function offEdge(pseudo, s) {
  const list = [], px = (v) => parseFloat(v) || 0;
  if (pseudo.position !== 'absolute' || s.position === 'static') list.push(`position ${pseudo.position}`);
  for (const side of SIDES) {
    const off = px(s[`border${side}Width`]) + px(pseudo[side.toLowerCase()]) + px(pseudo[`margin${side}`]);
    if (Math.abs(off) > 0.05) list.push(`${side.toLowerCase()} ${off}px`);
  }
  for (const c of CORNERS) for (const key of [`border${c}Radius`, `corner${c}Shape`]) if (pseudo[key] !== s[key]) list.push(`${key} ${pseudo[key]}`);
  if (pseudo.transform !== 'none' && /^matrix\(1, 0, 0, 1,/.test(pseudo.transform)) list.push(`transform ${pseudo.transform}`);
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
