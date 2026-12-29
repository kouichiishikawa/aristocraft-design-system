// Shared `use_figma` snippet: the component set an earlier run made, wherever it is on the page (the document frame, a section).
// The exact name wins. Without one, a set renamed "(old)" is the original and gets its name back; two of those need a decision.
export const ORIGINAL_LIB = String.raw`
const __originalSet = (page, name) => {
  const sets = page.findAll((n) => n.type === 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
  const exact = sets.filter((n) => n.name === name), found = exact.length ? exact : sets;
  if (found.length > 1) throw new Error(name + ': more than one candidate, rename or delete the ones not to use: ' + found.map((n) => n.id).join(' / '));
  if (found[0] && !exact.length) found[0].name = name;
  return found[0] ?? null;
};`;
