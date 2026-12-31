// Shared `use_figma` snippet (after lib/field.js): one text property for variants whose texts differ in style or colour.
// Figma bug (see lib/label-set.js): a write on one linked text is copied to all of them. So when a text needs a write, its property is
// deleted, the texts are written, and buildField links them to a new one. Deleting drops the texts that the instances set: they are read
// first and put back at the end.
//   const r = await relinker({ name, items, texts: [{ prop, def, path, style: (item) => Text Style, ink: (item) => variable }] });
//   update: (c, i) => { r.unlink(); r.dress(c, i); … }      after buildField: await r.restore();
export const RELINK_LIB = String.raw`
const relinker = async ({ name, items, texts }) => {
  const set = await findLabelSet({ name, variant: true }), pairs = (n) => n.split(',').map((x) => x.trim()).sort().join(), saved = [];
  const keys = Object.fromEntries(texts.map((t) => [t.prop, set && key(set.componentPropertyDefinitions, t.prop)]));
  const inked = (n, ink) => n.fills.length === 1 && n.fills[0].visible !== false && n.fills[0].boundVariables?.color?.id === v(ink).id;
  const wrong = (t) => items.some((i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), n = c && layer(c, t.path); return n && (n.textStyleId !== styles[t.style(i)].id || !inked(n, t.ink(i)) || n.componentPropertyReferences?.characters !== keys[t.prop]); });
  const relinked = set ? texts.filter((t) => keys[t.prop] && wrong(t)) : [];
  const linked = (c, k) => c.findOne((n) => n.type === 'TEXT' && n.componentPropertyReferences?.characters === k);
  const before = relinked.flatMap((t) => set.children.map((c) => [c, linked(c, keys[t.prop]), t.prop]).filter((x) => x[1]));
  for (const t of relinked) {
    const old = set.componentPropertyDefinitions[keys[t.prop]].defaultValue;
    for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[keys[t.prop]]?.value; if (x !== undefined) saved.push({ inst, prop: t.prop, value: x === old ? t.def : x }); }
  }
  saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
  let todo = relinked;
  return {
    unlink() { for (const t of todo) write(set, t.prop + ' is linked again', () => set.deleteComponentProperty(keys[t.prop])); todo = []; }, // from update, because buildField has checked everything by then
    dress(c, i) { for (const t of texts) { const n = layer(c, t.path); if (n) { put(n, 'textStyleId', styles[t.style(i)].id); color(n, 'fills', t.ink(i)); } } },
    restore() {
      if (CHECK || !relinked.length) return;
      const now = (prop) => key(set.componentPropertyDefinitions, prop);
      for (const [c, n, prop] of before) if (out.extra.includes(c.name)) n.componentPropertyReferences = { ...n.componentPropertyReferences, characters: now(prop) }; // variants added by hand
      for (const { inst, prop, value } of saved) if (inst.componentProperties[now(prop)].value !== value) inst.setProperties({ [now(prop)]: value });
    },
  };
};`;
