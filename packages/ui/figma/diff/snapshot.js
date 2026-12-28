// The saved values of Figma: unpacking what reader.js returned, and walking the trees in it.

/** Undoes `pack` in reader.js. */
export function unpack(packed) {
  const value = (i) => { const c = packed.charCodeAt(i); return c < 92 ? c - 35 : c - 36; };
  let done = '';
  for (let i = 0; i < packed.length; ) {
    if (packed[i] !== '`') { done += packed[i++]; continue; }
    const distance = value(i + 1) * 7225 + value(i + 2) * 85 + value(i + 3), length = value(i + 4) + 1;
    const from = done.length - distance;
    for (let k = 0; k < length; k++) done += done[from + k];
    i += 5;
  }
  return JSON.parse(done.replace(/["^]/g, (c) => (c === '^' ? '"' : '^')));
}

/** One object per page, each with only the rows of the table that it uses. */
export function splitPages({ pages, table }) {
  return pages.map((page) => {
    const rows = [], at = new Map();
    const move = (i) => {
      if (at.has(i)) return at.get(i);
      const { c, ...node } = table[i];
      if (c) node.c = c.map(move);
      at.set(i, rows.push(node) - 1);
      return at.get(i);
    };
    const sets = page.sets.map((set) => ({ ...set, variants: Object.fromEntries(Object.entries(set.variants).map(([name, i]) => [name, move(i)])) }));
    return { ...page, sets, table: rows };
  });
}

/** The saved page with every variant as a tree: `{ page, sets: [{ name, props, variants: { name: node } }] }`. */
export function openPage({ page, sets, table }) {
  const tree = (i) => ({ ...table[i], c: (table[i].c ?? []).map(tree) });
  return { ...page, sets: sets.map((set) => ({ ...set, variants: Object.fromEntries(Object.entries(set.variants).map(([name, i]) => [name, tree(i)])) })) };
}
