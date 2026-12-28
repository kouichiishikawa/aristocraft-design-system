// Puts each difference under the judgement that covers it. A difference without one is new: the command then ends with 1.
export const KINDS = { figma: 'Figmaを直す', code: 'コードを直す', undecided: '直す側が決まっていないもの', known: '承知のもの', limit: '測り方の限界' };

const list = (x) => (x === undefined ? undefined : [x].flat());
const fits = (rule, value) => rule === undefined || list(rule).some((r) => (r instanceof RegExp ? r.test(value) : r === value));

/**
 * `rule`: `{ set, layer, key, variant, figma, code, within }`, each a value, a RegExp or a list of them.
 * `within` = the largest difference in px that the judgement covers. More than that is a new difference.
 */
export const covers = (rule, diff) =>
  ['set', 'layer', 'key', 'variant', 'figma', 'code'].every((k) => fits(rule[k], diff[k])) && (rule.within === undefined || Math.abs(diff.figma - diff.code) <= rule.within);

/** `diffs`: `[{ set, layer, key, variant, figma, code }]`. Returns `{ judged: [{ ...judgement, diffs }], open: [diff], stale: [judgement] }`. */
export function judge(diffs, judgements) {
  const judged = judgements.map((j) => ({ ...j, diffs: [] })), open = [];
  for (const diff of diffs) (judged.find((j) => [j.where].flat().some((rule) => covers(rule, diff)))?.diffs ?? open).push(diff);
  return { judged, open, stale: judged.filter((j) => !j.diffs.length) };
}
