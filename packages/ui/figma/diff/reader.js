// The code below runs inside Figma (use_figma). It only reads: no create, remove or assignment to a node.
// `read-stage.js` puts the target in front of it. Defaults are left out so that a page of variants stays small.
figma.skipInvisibleInstanceChildren = false;
const cache = new Map();
const once = async (key, load) => { if (!cache.has(key)) cache.set(key, await load()); return cache.get(key); };
const varName = (alias) => once(alias.id, async () => (await figma.variables.getVariableByIdAsync(alias.id))?.name ?? alias.id);
const style = (id) => (id && id !== figma.mixed ? once(`style ${id}`, () => figma.getStyleByIdAsync(id)) : null);
const styleName = (id) => once(id, async () => (await figma.getStyleByIdAsync(id))?.name ?? id);
const FONT_KEYS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'paragraphSpacing', 'paragraphIndent'];
const r = (n) => Math.round(n * 100) / 100;
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const paints = async (list) => {
  const out = [];
  if (list === figma.mixed) return ['mixed'];
  for (const p of list ?? []) {
    if (p.visible === false) continue;
    if (p.type !== 'SOLID') { out.push(p.type); continue; }
    const v = p.boundVariables?.color;
    out.push([v ? await varName(v) : null, hex(p.color), r(p.opacity ?? 1), ...(p.blendMode && p.blendMode !== 'NORMAL' ? [p.blendMode] : [])]);
  }
  return out;
};
/** `[['DROP_SHADOW 0 4 8 0', paint], …]` */
const effects = async (list) => {
  const out = [];
  for (const e of list) if (e.visible !== false) out.push([[e.type, e.offset && r(e.offset.x), e.offset && r(e.offset.y), r(e.radius ?? 0), r(e.spread ?? 0), e.blendMode && e.blendMode !== 'NORMAL' && e.blendMode].filter((x) => x !== undefined && x !== false).join(' '), e.color ? [e.boundVariables?.color ? await varName(e.boundVariables.color) : null, hex(e.color), r(e.color.a ?? 1)] : null]);
  return out;
};
/** Looks that have no field of their own, so that none is lost in silence. The comparison reports every one. */
const USUAL = { blendMode: ['PASS_THROUGH', 'NORMAL'], rotation: [0], textCase: ['ORIGINAL'], textDecorationStyle: ['SOLID', null], paragraphSpacing: [0], paragraphIndent: [0], textAlignVertical: ['TOP'], textAlignHorizontal: ['LEFT'] };
const oddities = (n) => {
  const list = Object.entries(USUAL).filter(([k, usual]) => n[k] !== undefined && !usual.includes(typeof n[k] === 'number' ? r(n[k]) : n[k])).map(([k]) => `${k} ${n[k] === figma.mixed ? 'mixed' : n[k]}`);
  if (n.strokes?.length && n.dashPattern?.length) list.push(`dash ${n.dashPattern.join(' ')}`);
  const modes = Object.keys(n.explicitVariableModes ?? {}).length;
  if (modes) list.push(`variable modes ${modes}`);
  return list;
};
const read = async (n) => {
  const o = { n: n.name, t: n.type, w: r(n.width), h: r(n.height) };
  const put = (k, v, skip) => { if (v !== undefined && v !== null && v !== skip && !(Array.isArray(v) && !v.length)) o[k] = v; };
  put('x', n.parent?.type === 'COMPONENT_SET' ? 0 : r(n.x), 0);
  put('y', n.parent?.type === 'COMPONENT_SET' ? 0 : r(n.y), 0);
  if (!n.visible) o.hidden = 1;
  put('op', r(n.opacity ?? 1), 1);
  put('odd', oddities(n));
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    o.dir = n.layoutMode[0];
    put('pad', [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(r).join(' '), '0 0 0 0');
    put('gap', n.primaryAxisAlignItems === 'SPACE_BETWEEN' ? 'between' : r(n.itemSpacing), 0);
    o.align = `${n.primaryAxisAlignItems} ${n.counterAxisAlignItems}`;
  }
  if ('layoutSizingHorizontal' in n) o.sizing = n.layoutSizingHorizontal[0] + n.layoutSizingVertical[0];
  if (n.layoutPositioning === 'ABSOLUTE') o.abs = 1;
  for (const k of ['minWidth', 'maxWidth', 'minHeight', 'maxHeight']) put(k, n[k]);
  if ('topLeftRadius' in n) {
    put('rad', [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius].map(r).join(' '), '0 0 0 0');
    put('smooth', r(n.cornerSmoothing ?? 0), 0);
  }
  if (n.clipsContent) o.clip = 1;
  if (n.isMask) o.mask = n.maskType;
  if ('fills' in n) put('fill', await paints(n.fills));
  if ('strokes' in n && n.strokes.length) {
    put('stroke', await paints(n.strokes));
    if (o.stroke) {
      o.sw = 'strokeTopWeight' in n ? [n.strokeTopWeight, n.strokeRightWeight, n.strokeBottomWeight, n.strokeLeftWeight].map(r).join(' ') : r(n.strokeWeight);
      o.sa = n.strokeAlign;
    }
  }
  // `fx` is there when the layer has no style, or has effects of its own on top of it.
  if (n.effectStyleId) o.effect = await styleName(n.effectStyleId);
  else if (n.effects?.length) o.effect = n.effects.map((e) => e.type).join();
  if (n.effects?.length && JSON.stringify(n.effects) !== JSON.stringify((await style(n.effectStyleId))?.effects)) put('fx', await effects(n.effects));
  if (n.type === 'TEXT') {
    o.text = n.characters;
    if (n.textStyleId) o.style = n.textStyleId === figma.mixed ? 'mixed' : await styleName(n.textStyleId);
    const f = (k, from = n) => (from[k] === figma.mixed ? 'mixed' : from[k]);
    const unit = (v) => (v === 'mixed' ? v : v.unit === 'AUTO' ? 'auto' : r(v.value) + (v.unit === 'PERCENT' ? '%' : 'px'));
    const fontOf = (from) => [f('fontName', from).family ?? 'mixed', f('fontName', from).style ?? 'mixed', f('fontSize', from), unit(f('lineHeight', from)), unit(f('letterSpacing', from))].join('|');
    o.font = fontOf(n);
    // A text can keep its style and still have a font or a variable of its own.
    const base = await style(n.textStyleId), binds = (from) => JSON.stringify(FONT_KEYS.map((k) => [...new Set([from.boundVariables?.[k] ?? []].flat().map((v) => v.id))]));
    if (base && fontOf(base) !== o.font) o.over = 1;
    if (base && binds(base) !== binds(n)) o.rebound = 1;
    put('deco', f('textDecoration'), 'NONE');
    put('trunc', n.textTruncation, 'DISABLED');
  }
  const bound = {};
  for (const [k, v] of Object.entries(n.boundVariables ?? {})) {
    if (['fills', 'strokes', 'effects', 'componentProperties'].includes(k)) continue;
    const names = [];
    for (const one of [v].flat()) names.push(await varName(one));
    bound[k] = [...new Set(names)].join(' + ');
  }
  if (Object.keys(bound).length) o.bound = bound;
  const refs = n.componentPropertyReferences;
  if (refs && Object.keys(refs).length) o.refs = refs;
  if (n.type === 'INSTANCE') {
    const main = await n.getMainComponentAsync();
    o.main = main?.parent?.type === 'COMPONENT_SET' ? `${main.parent.name}|${main.name}` : main?.name;
  }
  return keep(o, 'children' in n ? n.children : []);
};
// Equal subtrees are written once: `table` holds the nodes, `c` holds the row numbers of the children.
let unread = 0;
const table = [], digest = [], rows = new Map();
const hash = (s) => { let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const keep = async (o, children) => {
  const c = [];
  for (const child of children) c.push(await safe(child));
  const own = JSON.stringify(o);
  if (c.length) o.c = c;
  const key = JSON.stringify(o);
  if (!rows.has(key)) { rows.set(key, table.push(o) - 1); digest.push(hash(own + c.map((i) => digest[i]).join())); }
  return rows.get(key);
};
const safe = async (n) => { try { return await read(n); } catch (e) { unread += 1; return keep({ n: n.name, t: n.type, unread: String(e.message).slice(0, 80) }, []); } };
const props = (n) => Object.fromEntries(Object.entries(n.componentPropertyDefinitions).map(([k, d]) => [k, { type: d.type, default: d.defaultValue, ...(d.variantOptions && { options: d.variantOptions }) }]));
const out = [];
for (const pageId of PAGES) {
  const page = await figma.getNodeByIdAsync(pageId);
  await page.loadAsync();
  const owners = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] }).filter((n) => n.parent.type !== 'COMPONENT_SET');
  const sets = [];
  for (const set of owners) {
    const variants = {};
    for (const v of set.type === 'COMPONENT_SET' ? set.children : [set]) variants[v.name] = await safe(v);
    sets.push({ id: set.id, name: set.name, props: props(set), variants });
  }
  const used = table.length, print = {};
  for (const top of page.children) {
    print[`${top.id} ${top.name}`] = digest[await safe(top)];
    if (top.type === 'FRAME') for (const part of top.children) print[`${part.id} ${top.name} > ${part.name}`] = digest[await safe(part)];
  }
  out.push({ page: page.name, pageId, unread, print, ...(DATA ? { sets, table: table.slice(0, used) } : { count: sets.map((x) => `${x.id} ${x.name} ${Object.keys(x.variants).length}`) }) });
  unread = 0;
  table.length = 0; digest.length = 0; rows.clear();
}
// What the comparison does not need is dropped here, after the fingerprint was taken from everything: positions that
// Auto Layout decides, and the insides of an icon or a Spinner (`ink` keeps their color).
const rowsOut = [], seen = new Map();
/** Every paint that is visible inside an icon, each once. The dots of a Spinner keep their opacities to themselves (specs/label.jsx). */
const ink = (o, from, fades, opacity = 1, out = []) => {
  for (const i of o.c ?? []) {
    const k = from[i], now = opacity * (fades ? 1 : k.op ?? 1);
    if (k.hidden || !now) continue;
    for (const p of [...(k.fill ?? []), ...(k.stroke ?? [])]) {
      const seen = typeof p === 'string' ? p : [p[0], p[1], r(p[2] * now), ...p.slice(3)];
      if (!out.some((x) => JSON.stringify(x) === JSON.stringify(seen))) out.push(seen);
    }
    if (k.t !== 'BOOLEAN_OPERATION') ink(k, from, fades, now, out);
  }
  return out;
};
/** The variables of the corners or sides that have a value or a variable: one name, or `mixed`. */
const SIDES = { radius: ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'], stroke: ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'] };
const sideOf = (short, bound, value) => { const names = new Set(SIDES[short].filter((k, i) => bound[k] || +(String(value ?? 0).split(' ')[i] ?? 0)).map((k) => bound[k])); return names.size > 1 ? 'mixed' : [...names][0]; };
const slim = (i, from, inLayout) => {
  const { x, y, c, bound, refs, font, over, rebound, ...o } = from[i];
  if (!inLayout || o.abs) Object.assign(o, x && { x }, y && { y });
  if (o.align === 'MIN MIN') delete o.align;
  if (font && (!o.style || over)) o.font = font;
  if (refs) o.refs = Object.fromEntries(Object.entries(refs).map(([k, v]) => [k, v.replace(/#.*/, '')]));
  if (bound) {
    o.bound = {};
    for (const [k, v] of Object.entries(bound)) {
      if (o.style && !rebound && FONT_KEYS.includes(k)) continue;
      const short = Object.keys(SIDES).find((s) => SIDES[s].includes(k));
      o.bound[short ?? k] = short ? sideOf(short, bound, short === 'radius' ? o.rad : o.sw) : v;
    }
    if (!Object.keys(o.bound).length) delete o.bound;
  }
  if (/^(Icon|Spinner)\||^(Icon|Brand)\//.test(o.main ?? '') || /^(Icon|Brand)\//.test(o.n)) { const color = ink(from[i], from, /^Spinner/.test(o.main ?? '')); if (color.length) o.ink = color; }
  else if (c) o.c = c.map((k) => slim(k, from, !!o.dir));
  const key = JSON.stringify(o);
  if (!seen.has(key)) seen.set(key, rowsOut.push(o) - 1);
  return seen.get(key);
};
// use_figma returns 64 KB at most, so repeated text is replaced with ` + distance (3 characters) + length (1 character).
// `unpack` in snapshot.js undoes it. " and ^ are swapped, because every " would be escaped once more on the way out.
const pack = (s) => {
  const at = new Map(), code = (n) => String.fromCharCode(n < 57 ? n + 35 : n + 36);
  let o = '', i = 0;
  const note = (k) => { if (k + 5 < s.length) { const g = s.slice(k, k + 6), l = at.get(g) ?? []; l.push(k); if (l.length > 24) l.shift(); at.set(g, l); } };
  while (i < s.length) {
    let len = 0, from = 0;
    for (const k of at.get(s.slice(i, i + 6)) ?? []) { let m = 6; while (m < 85 && i + m < s.length && s[k + m] === s[i + m]) m++; if (m >= len) { len = m; from = k; } }
    const d = i - from;
    if (len && d < 614125) { o += '`' + code(Math.floor(d / 7225)) + code(Math.floor(d / 85) % 85) + code(d % 85) + code(len - 1); for (const e = i + len; i < e; i++) note(i); }
    else { note(i); o += s[i++]; }
  }
  return o;
};
if (DATA) for (const page of out) {
  for (const set of page.sets) for (const k of Object.keys(set.variants)) set.variants[k] = slim(set.variants[k], page.table, false);
  delete page.table;
}
const text = JSON.stringify(DATA ? { pages: out, table: rowsOut } : out).replace(/["^`]/g, (c) => (c === '"' ? '^' : c === '^' ? '"' : '\\u0060')); // a real ` is written as JSON's escape
return DATA ? { bytes: text.length, packed: pack(text) } : out;
