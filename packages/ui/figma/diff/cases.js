// Turns the variants of one Figma component into the cases that the browser draws.
import { childPaths } from './layout.js';

/** `Variant=Primary, Size=Small` → `{ Variant: 'Primary', Size: 'Small' }` */
export const parseVariant = (name = '') => Object.fromEntries(name.split(', ').filter((s) => s.includes('=')).map((s) => s.split('=')));

/** One case per variant and per configuration of the spec (`{ switches, only }`). */
export function casesOf(set, spec) {
  return Object.entries(set.variants).flatMap(([name, tree]) => {
    const facts = factsOf(tree);
    return spec.configs
      .map((config, i) => ({ key: `${set.name}|${name}|${i}`, name, tree, config }))
      .filter(({ config }) => Object.keys(config.switches).every((s) => s in facts.on || s in facts.shown))
      .map((c) => ({ ...c, variant: parseVariant(name), ...facts, on: { ...facts.on, ...c.config.switches } }));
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
