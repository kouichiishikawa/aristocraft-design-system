// Compares the design system in Figma with the React components: sizes, colors, text, names. How to use it: README.md
//   node packages/ui/figma/diff/index.js                  everything
//   node packages/ui/figma/diff/index.js Button Tag       only these Figma components
//   --values <folder>   other saved values than values/     --json <file>   every check, for a report
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readCode } from './code-props.js';
import { judge, KINDS } from './judge.js';
import judgements from './judgements.js';
import { compareNames } from './names.js';
import { readValues, runComparison } from './run.js';
import { loadTokens } from './tokens.js';
import { compareVariables } from './variables.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const dir = option('--values') ?? here('./values'), jsonFile = option('--json');

const values = readValues(dir);
for (const name of args) if (!values.sets.some((s) => s.name === name)) throw new Error(`no component "${name}". Known: ${values.sets.map((s) => s.name).join(', ')}`);
const results = await runComparison({ values, only: args });
const code = readCode(here('../../src/components'));

const diffs = [], sets = [];
for (const r of results) {
  const set = values.sets.find((s) => s.name === r.set), rule = r.code;
  const names = rule ? compareNames({ set, rule, props: { ...code.propsOf(rule.component), ...(rule.also && code.membersOf(rule.also)) }, fallback: rule.defaultsFrom && code.propsOf(rule.defaultsFrom) }) : { rows: [], unused: [] };
  for (const c of r.cases) {
    for (const check of c.checks) if (!check.ok) diffs.push({ set: r.set, variant: c.name, ...check });
    for (const l of c.left) if (!l.why) diffs.push({ set: r.set, variant: c.name, layer: l.layer, key: '対応', figma: 'ある', code: 'specs/ に書いていない' });
  }
  for (const m of r.missing ?? []) if (!m.why) diffs.push({ set: r.set, ...m, key: '対応', figma: 'ある', code: 'どの組み合わせ（configs）でも比べていない' });
  if (r.why === null) diffs.push({ set: r.set, variant: '', layer: '', key: '対応', figma: 'ある', code: 'specs/ に書いていない' });
  for (const row of names.rows) if (row.ok === false) diffs.push({ set: r.set, variant: '', layer: '', key: row.what, figma: row.figma, code: row.code });
  sets.push({ ...r, names, checks: r.cases.flatMap((c) => c.checks).length });
}
const variables = args.length ? [] : compareVariables(values.variables, loadTokens().figma);
for (const v of variables) if (!v.ok) diffs.push({ set: '変数', variant: '', ...v });

const { judged, open, stale } = judge(diffs, judgements);
const count = (list, key) => list.reduce((n, x) => n + key(x), 0);
for (const s of sets) console.log(`${s.set}: ${s.planned}件のうち${s.compared}件、値${s.checks}個、名前${s.names.rows.length}個${s.why ? `（${s.why}）` : ''}`);
console.log(`\nvariant: 予定${count(sets, (s) => s.planned)}件のうち${count(sets, (s) => s.compared)}件を比べた。値${count(sets, (s) => s.checks)}個、名前${count(sets, (s) => s.names.rows.length)}個、変数とスタイル${variables.length}個`);
for (const [kind, title] of Object.entries(KINDS)) {
  const group = judged.filter((j) => j.kind === kind && j.diffs.length);
  if (group.length) console.log(`\n${title}: ${group.length}種類、${count(group, (j) => j.diffs.length)}個`);
  for (const j of group) console.log(`  - ${j.title}（${j.diffs.length}個）`);
}
if (open.length) {
  const kinds = Map.groupBy(open, (d) => `${d.set} · ${d.layer || '全体'} · ${d.key}: Figma ${d.figma} / コード ${d.code}`);
  console.log(`\n判断の無いずれ: ${kinds.size}種類、${open.length}個`);
  for (const [text, list] of kinds) console.log(`  - ${text}（${list.length}個。例: ${list[0].variant || '名前'}）`);
}
if (stale.length && !args.length) console.log(`\n今は当たるずれが無い判断（消してよいか確認する）:\n${stale.map((j) => `  - ${j.title}`).join('\n')}`);
if (jsonFile) writeFileSync(jsonFile, JSON.stringify({ sets, variables, judged, open }));
process.exitCode = open.length ? 1 : 0;
