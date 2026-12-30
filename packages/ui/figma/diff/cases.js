// Turns the variants of one Figma component into the cases that the browser draws.
import { childPaths, layout } from './layout.js';

/** `Variant=Primary, Size=Small` → `{ Variant: 'Primary', Size: 'Small' }` */
export const parseVariant = (name = '') => Object.fromEntries(name.split(', ').filter((s) => s.includes('=')).map((s) => s.split('=')));

/** One case per variant and per configuration of the spec (`{ switches, only, variant }`). `variant`: only the variants with these values. */
export function casesOf(set, spec) {
  return Object.entries(set.variants).flatMap(([name, tree]) => {
    const facts = factsOf(tree);
    return spec.configs
      .map((config, i) => ({ key: `${set.name}|${name}|${i}`, name, tree, config }))
      .filter(({ config }) => Object.keys(config.switches).every((s) => s in facts.on || s in facts.shown))
      .filter(({ config }) => Object.entries(config.variant ?? {}).every(([k, value]) => parseVariant(name)[k] === value))
      .map((c) => ({ ...c, variant: parseVariant(name), ...facts, on: { ...facts.on, ...c.config.switches } }));
  });
}

/**
 * What the cases never compare: `[{ variant, layer, why }]`. `layer: ''` = the whole variant. `why` = the reason, or null if nobody wrote one.
 * A hidden part of a nested component is compared where that component itself is.
 */
export function uncovered(set, cases, spec) {
  return Object.entries(set.variants).flatMap(([variant, tree]) => {
    const own = cases.filter((c) => c.name === variant);
    if (!own.length) return [{ variant, layer: '', why: null }];
    const seen = new Set(own.flatMap((c) => [...layout(tree, { switches: c.config.switches }).keys()].filter((l) => !c.config.only || c.config.only.includes(l))));
    const { shown, mains } = factsOf(tree);
    const missing = Object.keys(shown).filter((l) => !seen.has(l));
    return missing.filter((l) => !missing.some((m) => l.startsWith(`${m}/`))).map((layer) => {
      const nested = Object.keys(mains).some((m) => layer.startsWith(`${m}/`));
      return { variant, layer, why: nested ? '中の部品が隠している層。その部品のところで比べる' : spec.layers[layer]?.skip ?? null };
    });
  });
}

/** What the drawing needs from Figma: the switches with their defaults, the texts, the variants of nested components, what is shown. */
function factsOf(tree) {
  const facts = { on: {}, texts: {}, mains: {}, shown: {}, isText: {}, width: tree.sizing?.[0] === 'F' ? tree.w : undefined };
  const walk = (node, path) => {
    const paths = childPaths(node, path);
    node.c.forEach((c, i) => {
      if (c.refs?.visible) facts.on[c.refs.visible] ??= !c.hidden;
      if (c.text !== undefined) facts.texts[paths[i]] = c.text;
      if (c.main) facts.mains[paths[i]] = parseVariant(c.main.split('|')[1]);
      facts.shown[paths[i]] = !c.hidden;
      facts.isText[paths[i]] = c.t === 'TEXT';
      walk(c, paths[i]);
    });
  };
  walk(tree, '');
  return facts;
}
