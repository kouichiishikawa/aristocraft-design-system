// Compares the saved values of Figma with the components in the browser. Returns plain data; index.js prints it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser } from './browser.js';
import { casesOf, uncovered } from './cases.js';
import { compareVariant } from './compare.js';
import { openPage } from './snapshot.js';
import { loadTokens, standIns } from './tokens.js';

const PAGES_AT_ONCE = 4;
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
/** The glyphs are the drawings of lucide-react and the logos, not components with values. */
const isGlyph = (name) => /^(Icon|Brand)\//.test(name);

export function readValues(dir) {
  const pages = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'variables.json').map((f) => openPage(json(join(dir, f))));
  return { sets: pages.flatMap((p) => p.sets).filter((s) => !isGlyph(s.name)), glyphs: pages.flatMap((p) => p.sets).filter((s) => isGlyph(s.name)).length, variables: json(join(dir, 'variables.json')) };
}

/** `results`: `[{ set, planned, compared, why, cases: [{ name, switches, checks, left, widths }] }]` */
export async function runComparison({ values, only = [] }) {
  const { sets, variables } = values;
  const { vars, nameOf } = standIns(loadTokens());
  return withBrowser(async ({ specs, measureSet }) => {
    const chosen = sets.filter((s) => !only.length || only.includes(s.name));
    const queue = [];
    /** Runs `job` when one of the few pages is free. */
    const later = (job) => new Promise((done, fail) => { queue.push(() => job().then(done, fail)); });
    const work = async () => { for (let job = queue.shift(); job; job = queue.shift()) await job(); };
    const one = async (set, spec) => {
      const planned = Object.keys(set.variants).length;
      if (!spec) return { set: set.name, planned, compared: 0, why: null, cases: [] };
      if (!spec.drawn) return { set: set.name, planned, compared: 0, why: spec.why, code: spec.code, cases: [] };
      const cases = casesOf(set, spec);
      // Lists are opened one after another, so those cases are split over the pages.
      const size = spec.steps ? 12 : Infinity, parts = [];
      for (let i = 0; i < cases.length; i += size) parts.push(cases.slice(i, i + size).map(({ tree, config, ...c }) => c));
      const measured = Object.assign({}, ...(await Promise.all(parts.map((part) => later(() => measureSet(set.name, part, vars))))));
      return {
        set: set.name, planned, compared: new Set(cases.map((c) => c.name)).size, code: spec.code, missing: uncovered(set, cases, spec),
        cases: cases.map((c) => ({
          name: c.name, switches: c.config.switches,
          ...compareVariant({ figma: c.tree, code: measured[c.key], spec, switches: c.config.switches, only: c.config.only, variables, nameOf }),
        })),
      };
    };
    const results = chosen.map((set) => one(set, specs[set.name]));
    await Promise.all(Array.from({ length: PAGES_AT_ONCE }, work));
    return Promise.all(results);
  });
}
