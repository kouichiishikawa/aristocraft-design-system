// The place of every layer, worked out from the values of Auto Layout.
// Text is a little wider or narrower in the browser than in Figma. Instead of allowing a difference, the width measured in the
// browser is put into Figma's layout: everything else then has to match exactly.

/**
 * `switches`: `{ 'Icon Before': true }`. `text(path)`: `{ width, height }` of a text in the browser. `valueOf(name)`: the number of a variable.
 * Returns `Map(path → { node, x, y, w, h, hugs, count, total })`; `count` = how many children are laid out, `total` = its opacity with that of its parents.
 */
export function layout(tree, { switches = {}, text = () => undefined, valueOf = () => 0 } = {}) {
  const root = prepare(tree, '', { switches, text, valueOf });
  size(root, root.w);
  const out = new Map();
  place(root, 0, 0, out, 1);
  return out;
}

/** Path of each child: its name, with `#1`, `#2` when siblings share it. */
export const childPaths = (node, path) =>
  node.c.map((c) => {
    const same = node.c.filter((x) => x.n === c.n);
    return (path ? `${path}/` : '') + c.n + (same.length > 1 ? `#${same.indexOf(c) + 1}` : '');
  });

/** A switch is the name of a property, or the path of one layer where nested components share the name. */
const isShown = (node, path, switches) => switches[path] ?? switches[node.refs?.visible] ?? !node.hidden;
const pads = (n) => (n.pad ?? '0 0 0 0').split(' ').map(Number);
const sum = (list) => list.reduce((a, b) => a + b, 0);

function prepare(node, path, from, inHug = false) {
  const paths = childPaths(node, path);
  const [top, right, bottom, left] = pads(node);
  const wasIn = node.c.filter((c) => !c.hidden && !c.abs);
  const gap = typeof node.gap === 'number' ? node.gap : 0;
  const innerW = node.w - left - right;
  // Figma gives FIXED for FILL here, so what fills is found from the numbers.
  const isHug = node.sizing?.[0] === 'H' || inHug;
  const isFull = node.dir && Math.abs(sum(wasIn.map((c) => c.w)) + gap * (wasIn.length - 1) - innerW) < 0.6 && node.sizing?.[0] !== 'H';
  const soft = (c) => c.sizing?.[0] === 'F' && !c.bound?.width && !/^(INSTANCE|ELLIPSE|RECTANGLE|VECTOR)$/.test(c.t);
  const kids = [];
  node.c.forEach((c, i) => {
    if (!isShown(c, paths[i], from.switches)) return;
    const kid = prepare(c, paths[i], from, isHug && soft(c) && c.sizing[0] === 'F');
    kid.fills = c.abs ? /Ring$/.test(c.n) : node.dir === 'V' ? c.sizing?.[0] === 'F' && !c.bound?.width && (c.hidden || Math.abs(c.w - innerW) < 0.6) : isFull && soft(c) && !c.hidden;
    kids.push(kid);
  });
  const hugs = node.t === 'TEXT' && (isHug || (node.hidden && !isWide(node)));
  return { node, path, kids, gap, pad: { top, right, bottom, left }, hugs, isHug, text: from.text(path), wrapGap: node.bound?.counterAxisSpacing && from.valueOf(node.bound.counterAxisSpacing), w: (hugs && from.text(path)?.width) || node.w };
}
/** A hidden text that fills its parent has a round width; one that hugs is narrow. */
const isWide = (node) => node.w >= 150;

function size(box, width) {
  const { node, kids, gap, pad } = box;
  const flow = kids.filter((k) => !k.node.abs), row = node.dir === 'H';
  const across = pad.left + pad.right;
  for (const k of flow) if (!k.fills) size(k, k.w);
  if (node.dir && box.isHug) {
    for (const k of flow) if (k.fills) size(k, k.w);
    width = across + (row ? sum(flow.map((k) => k.w)) + gap * Math.max(0, flow.length - 1) : Math.max(0, ...flow.map((k) => k.w)));
    width = Math.max(width, node.minWidth ?? 0);
  }
  box.w = width;
  const free = width - across - gap * Math.max(0, flow.length - 1) - sum(flow.filter((k) => !k.fills).map((k) => k.w));
  const fillers = flow.filter((k) => k.fills);
  const parts = row ? shares(fillers.map((k) => k.node.w)) : [];
  fillers.forEach((k, i) => size(k, row ? free * parts[i] : width - across));
  // A narrower text breaks into more lines; where, only the browser knows.
  box.h = (node.t === 'TEXT' && width < node.w - 1 && box.text?.height) || node.h;
  if (box.wrapGap) wrap(box, flow, width - across);
  if (node.dir && node.sizing?.[1] === 'H') {
    const inner = box.rows ? sum(box.rows.map((r) => r.h)) + box.wrapGap * (box.rows.length - 1) : row ? Math.max(0, ...flow.map((k) => k.h)) : sum(flow.map((k) => k.h)) + gap * Math.max(0, flow.length - 1);
    box.h = Math.max(pad.top + pad.bottom + inner, node.minHeight ?? 0);
  }
  for (const k of kids.filter((x) => x.node.abs)) {
    size(k, k.fills ? k.node.w + box.w - node.w : k.w);
    if (k.fills) k.h = k.node.h + box.h - node.h;
  }
}

/**
 * The part of the free width that each layer of a row takes, from the widths in Figma. Layers that fill share it equally, and Figma
 * rounds them to whole pixels (160 and 159). A larger difference was set by hand (256 and 384), so it is kept.
 */
function shares(widths) {
  const equal = Math.max(...widths) - Math.min(...widths) < 1.01;
  return widths.map((w) => (equal ? 1 / widths.length : w / sum(widths)));
}

/** Rows of a frame that wraps. */
function wrap(box, flow, room) {
  box.rows = [{ w: -box.gap, h: 0 }];
  for (const k of flow) {
    if (box.rows.at(-1).w + box.gap + k.w > room + 0.01) box.rows.push({ w: -box.gap, h: 0 });
    const line = box.rows.at(-1);
    Object.assign(k, { rowX: line.w + box.gap, rowY: sum(box.rows.slice(0, -1).map((r) => r.h + box.wrapGap)) });
    Object.assign(line, { w: k.rowX + k.w, h: Math.max(line.h, k.h) });
  }
}

function place(box, x, y, out, around) {
  const { node, kids, gap, pad } = box, total = around * (node.op ?? 1);
  out.set(box.path, { node, x, y, w: box.w, h: box.h, hugs: box.hugs, total, count: kids.filter((k) => !k.node.abs).length });
  const flow = kids.filter((k) => !k.node.abs), row = node.dir === 'H';
  const [main, cross] = (node.align ?? 'MIN MIN').split(' ');
  const length = sum(flow.map((k) => (row ? k.w : k.h))) + gap * Math.max(0, flow.length - 1);
  const room = row ? box.w - pad.left - pad.right : box.h - pad.top - pad.bottom;
  const between = node.gap === 'between' && flow.length > 1 ? (room - length) / (flow.length - 1) : 0;
  let at = (row ? pad.left : pad.top) + shift(main, room - length);
  const put = (k, kx, ky) => {
    const isCut = node.clip && (kx + k.w <= x || kx >= x + box.w); // pushed out of a frame that clips
    if (!isCut) place(k, kx, ky, out, total);
  };
  for (const k of kids) {
    if (!node.dir || k.node.abs) { place(k, x + (k.node.x ?? 0), y + (k.node.y ?? 0), out, total); continue; }
    if (box.rows) { put(k, x + pad.left + k.rowX, y + pad.top + k.rowY); continue; }
    if (row) put(k, x + at, y + pad.top + shift(cross, box.h - pad.top - pad.bottom - k.h), out);
    else put(k, x + pad.left + shift(cross, box.w - pad.left - pad.right - k.w), y + at, out);
    at += (row ? k.w : k.h) + gap + between;
  }
}
const shift = (align, free) => (align === 'CENTER' ? free / 2 : align === 'MAX' ? free : 0);
