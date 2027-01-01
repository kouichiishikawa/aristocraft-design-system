// Prints the page of Checkbox or Radio (template v3, lib/page.js): `choicePage(kind, header, example, texts)`.
// Example items: { group, options: [option, …] } | { option } | { states: true } (every Control). See checkbox-doc-stage.js.
import { PAGE_LIB } from './page.js';
import { CHOICE_GRID, CHOICE_STATES } from './choice.js';

const DOC = String.raw`
async function choiceSections(KIND, sets, out, EX, T) {
  const P = figma.root.children.find((p) => p.name === KIND);
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s])), TEXT = { Medium: 'Font/Body/MD', Small: 'Font/Body/SM' };
  for (const n of ['Font/Label/MD', ...Object.values(TEXT)]) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const doc = await __docIndex(); await figma.setCurrentPageAsync(P);
  const option = sets[KIND], group = sets[KIND + ' Group'], control = sets[KIND + ' Control'];
  const child = (n, name) => n.children.find((x) => x.name === name), at = (n, path) => path.split('/').reduce(child, n);
  const measure = (style, chars) => { const t = figma.createText(); t.textStyleId = styles[style].id; t.characters = chars; const w = t.width; t.remove(); return w; };
  // o = { label, checked, state, size, required, support, link: the part of the label that is a link, fill }
  const makeOption = (o, size, state) => {
    const i = __variantInstance(option, 'Size=' + size + ', Checked=' + (o.checked ?? 'Off') + ', State=' + (o.state ?? state), { Label: o.label, ...(o.support ? { 'Show Support Text': true } : {}), ...(o.required ? { Required: true } : {}) });
    if (o.support) __setProps(at(i, 'Text/Support Text'), { Text: o.support });
    if (o.link) { const t = at(i, 'Text/Label Row/Label'), a = o.label.indexOf(o.link), z = a + o.link.length; t.setRangeFills(a, z, [__paint('Color/Link/Default')]); t.setRangeTextDecoration(a, z, 'UNDERLINE'); }
    return i;
  };
  const snug = (i, o, size) => i.resize(Math.ceil(Math.max((size === 'Medium' ? 28 : 24) + measure(TEXT[size], o.label) + (o.required ? 12 : 0), o.support ? 28 + measure('Font/Body/SM', o.support) + 24 : 0)) + 1, i.height);
  const canvases = (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas');
  for (const canvas of canvases) for (const row of EX) {
    const r = __al('Row', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); r.layoutSizingHorizontal = 'FILL';
    for (const column of row) {
      const c = __al('Column', 'VERTICAL', 'Dimension/Space/600'); r.appendChild(c); c.layoutSizingHorizontal = 'FILL';
      for (const it of column) {
        const size = it.size ?? 'Medium', state = it.state ?? 'Default';
        if (it.states) {
          const m = __al('States', 'VERTICAL', 'Dimension/Space/400'); c.appendChild(m);
          for (const checked of [...new Set(control.children.map((v) => v.name.match(/Checked=(\w+)/)[1]))]) {
            const line = __al(checked, 'HORIZONTAL', 'Dimension/Space/800'); m.appendChild(line);
            for (const s of STATES) { const cell = __al(s, 'HORIZONTAL'); line.appendChild(cell); cell.appendChild(__variantInstance(control, 'Size=Medium, Checked=' + checked + ', State=' + s)); }
          }
        } else if (it.group) {
          const g = __variantInstance(group, 'Size=' + size + ', Orientation=' + (it.orientation ?? 'Vertical') + ', State=' + state, { 'Show Support Text': !!it.support }); c.appendChild(g); g.layoutSizingHorizontal = 'FILL';
          __setProps(child(g, 'Field Label'), { Label: it.group, Required: !!it.required });
          if (it.support) __setProps(child(g, 'Support Text'), { Text: it.support });
          const slot = () => g.findAllWithCriteria({ types: ['SLOT'] })[0];
          for (const old of [...slot().children]) old.remove();
          for (const o of it.options) { const i = makeOption(o, size, state); slot().appendChild(i); if (it.orientation === 'Horizontal') snug(i, o, size); else i.layoutSizingHorizontal = 'FILL'; }
        } else { const i = makeOption(it, size, state); c.appendChild(i); if (it.fill) i.layoutSizingHorizontal = 'FILL'; else snug(i, it, size); }
      }
    }
  }
  // A set in a grid of its own: captions come from the variant names (last property = column, the others = row)
  const frame = await figma.getNodeByIdAsync(out.doc), GUT = 208, HEAD = 32;
  const gridSection = (name, description, s) => {
    const sec = __al(name, 'VERTICAL', 'Dimension/Space/800'); frame.appendChild(sec); sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: name, Description: description }));
    const g = figma.createFrame(); g.name = 'Grid'; g.fills = []; g.clipsContent = false; sec.appendChild(g); g.resize(GUT + s.width, HEAD + s.height); g.appendChild(s); s.x = GUT; s.y = HEAD;
    const cap = (kind, text, x, y) => { const t = __instance(doc, kind, null, { Text: text }); g.appendChild(t); t.x = x; t.y = y; return t; };
    const seen = new Set(), top = Math.min(...s.children.map((c) => c.y)), left = Math.min(...s.children.map((c) => c.x)); let last;
    for (const c of s.children) {
      const values = c.name.split(', ').map((p) => p.split('=')[1]);
      if (c.y === top) cap('_Doc/Caption', values.at(-1), GUT + c.x, 0);
      if (c.x !== left || seen.has(c.y)) continue;
      seen.add(c.y); const y = HEAD + c.y + 2;
      if (values[0] !== last) { cap('_Doc/Caption Strong', values[0], 0, y); last = values[0]; }
      cap('_Doc/Caption', values.slice(1, -1).join(' · '), 96, y);
    }
    return sec.id;
  };
  out.group = gridSection('Group', T.group, group); out.parts = gridSection('Parts', T.parts, control);
  return out;
}`;

export const CHOICE_PAGE_LIB = `${PAGE_LIB}\nconst STATES = ${JSON.stringify(CHOICE_STATES)};${DOC}`;
export const choicePage = (...page) => `${CHOICE_PAGE_LIB}\n${choiceCall(...page)}`;

function choiceCall(kind, { header, example, components, group, parts }, rows) {
  const g = CHOICE_GRID.option, sub = kind === 'Checkbox' ? ['Off', 'On', 'Mixed'] : ['Off', 'On'];
  const spec = {
    page: kind, set: kind, width: 208 + g.pad * 2 + CHOICE_STATES.length * g.colW, header, example: { description: example, rows: [] },
    components: { description: components, grid: { cols: CHOICE_STATES, groups: ['Medium', 'Small'], sub: sub.map((s) => [s, 28]), colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: sub.length * g.rowH } },
  };
  // The sets are looked up first, also by their "(old)" names, so that two candidates stop the script before the page is made.
  return `const sets = await __resolveSets(new Set(${JSON.stringify([kind, `${kind} Group`, `${kind} Control`])}));\nreturn choiceSections('${kind}', sets, await buildComponentPage(${JSON.stringify(spec)}), ${JSON.stringify(rows)}, ${JSON.stringify({ group, parts })});`;
}
