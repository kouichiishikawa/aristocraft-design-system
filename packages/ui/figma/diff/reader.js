// The code below runs inside Figma (use_figma). It only reads: no create, remove or assignment to a node.
// `read-stage.js` puts the target in front of it. Defaults are left out so that a page of variants stays small.
figma.skipInvisibleInstanceChildren = false;
const cache = new Map();
const once = async (key, load) => { if (!cache.has(key)) cache.set(key, await load()); return cache.get(key); };
const varName = (alias) => once(alias.id, async () => (await figma.variables.getVariableByIdAsync(alias.id))?.name ?? alias.id);
const styleName = (id) => once(id, async () => (await figma.getStyleByIdAsync(id))?.name ?? id);
const r = (n) => Math.round(n * 100) / 100;
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const paints = async (list) => {
  const out = [];
  for (const p of list === figma.mixed ? [] : list ?? []) {
    if (p.visible === false) continue;
    if (p.type !== 'SOLID') { out.push(p.type); continue; }
    const v = p.boundVariables?.color;
    out.push([v ? await varName(v) : null, hex(p.color), r(p.opacity ?? 1)]);
  }
  return out;
};
const read = async (n) => {
  const o = { n: n.name, t: n.type, w: r(n.width), h: r(n.height) };
  const put = (k, v, skip) => { if (v !== undefined && v !== null && v !== skip && !(Array.isArray(v) && !v.length)) o[k] = v; };
  put('x', n.parent?.type === 'COMPONENT_SET' ? 0 : r(n.x), 0);
  put('y', n.parent?.type === 'COMPONENT_SET' ? 0 : r(n.y), 0);
  if (!n.visible) o.hidden = 1;
  put('op', r(n.opacity ?? 1), 1);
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
  if (n.effectStyleId) o.effect = await styleName(n.effectStyleId);
  else if (n.effects?.length) o.effect = n.effects.map((e) => e.type).join();
  if (n.type === 'TEXT') {
    o.text = n.characters;
    if (n.textStyleId) o.style = n.textStyleId === figma.mixed ? 'mixed' : await styleName(n.textStyleId);
    const f = (k) => (n[k] === figma.mixed ? 'mixed' : n[k]);
    const unit = (v) => (v === 'mixed' ? v : v.unit === 'AUTO' ? 'auto' : r(v.value) + (v.unit === 'PERCENT' ? '%' : 'px'));
    o.font = [f('fontName').family, f('fontName').style, f('fontSize'), unit(f('lineHeight')), unit(f('letterSpacing'))].join('|');
    put('deco', f('textDecoration'), 'NONE');
    put('trunc', n.textTruncation, 'DISABLED');
  }
  const bound = {};
  for (const [k, v] of Object.entries(n.boundVariables ?? {})) {
    if (['fills', 'strokes', 'effects', 'componentProperties'].includes(k)) continue;
    bound[k] = await varName(Array.isArray(v) ? v[0] : v);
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
const ink = (o, from) => { for (const i of o.c ?? []) { const k = from[i]; const f = k.fill ?? k.stroke ?? ink(k, from); if (f) return f; } };
const slim = (i, from, inLayout) => {
  const { x, y, c, bound, refs, font, ...o } = from[i];
  if (!inLayout || o.abs) Object.assign(o, x && { x }, y && { y });
  if (o.align === 'MIN MIN') delete o.align;
  if (font && !o.style) o.font = font;
  if (refs) o.refs = Object.fromEntries(Object.entries(refs).map(([k, v]) => [k, v.replace(/#.*/, '')]));
  if (bound) {
    o.bound = {};
    for (const [k, v] of Object.entries(bound)) {
      if (o.style && k.startsWith('font')) continue;
      const short = k.replace(/^(top|bottom)(Left|Right)Radius$/, 'radius').replace(/^stroke(Top|Right|Bottom|Left)Weight$/, 'stroke');
      o.bound[short] = o.bound[short] && o.bound[short] !== v ? 'mixed' : v;
    }
    if (!Object.keys(o.bound).length) delete o.bound;
  }
  if (/^(Icon|Spinner)\||^(Icon|Brand)\//.test(o.main ?? '') || /^(Icon|Brand)\//.test(o.n)) { const color = ink(from[i], from); if (color) o.ink = color; }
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
