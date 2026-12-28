// Turns the result of `index.js --json <file>` into the tables of a report in docs/audits/ (Markdown).
//   node packages/ui/figma/diff/report.js <file> counts | judgements | skipped | names
import { readFileSync } from 'node:fs';
import { KINDS } from './judge.js';

const [file, part] = process.argv.slice(2);
const { sets, judged } = JSON.parse(readFileSync(file, 'utf8'));
const cell = (x) => String(x ?? '').replaceAll('|', '\\|');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n');
const sum = (list, key) => list.reduce((n, x) => n + key(x), 0);
const cases = (s) => s.cases.length;

const parts = {
  counts() {
    const rows = sets.map((s) => [s.set, s.planned, s.compared, cases(s), s.checks.toLocaleString(), sum(judged, (j) => j.diffs.filter((d) => d.set === s.set && d.variant).length), s.why ?? '']);
    return table(['Figmaの部品', '予定', '比べた', '描いた数', '比べた値', 'ずれ', '比べられない理由'], [...rows, ['合計', sum(sets, (s) => s.planned), sum(sets, (s) => s.compared), sum(sets, cases), sum(sets, (s) => s.checks).toLocaleString(), sum(judged, (j) => j.diffs.filter((d) => d.variant).length), '']]);
  },
  judgements: () => Object.entries(KINDS).filter(([kind]) => judged.some((j) => j.kind === kind)).map(([kind, title]) => `### ${title}\n\n${table(['ずれ', '個数', '理由', ...(judged.some((j) => j.kind === kind && j.fix) ? ['直し方の案'] : [])], judged.filter((j) => j.kind === kind).map((j) => [j.title, j.diffs.length, j.why, ...(j.fix ? [j.fix] : [])]))}`).join('\n\n'),
  /** What was not compared, for which reason, and how far the texts differ. */
  skipped() {
    const left = sets.flatMap((s) => [...s.cases.flatMap((c) => c.left), ...(s.missing ?? []).map((m) => ({ ...m, key: '*' }))]), widths = sets.flatMap((s) => s.cases.flatMap((c) => c.widths));
    const why = [...Map.groupBy(left, (l) => l.why)].map(([reason, list]) => [reason, [...new Set(list.map((l) => (l.key === '*' ? '層の全部' : l.key)))].join('、'), list.length]);
    const gaps = widths.map((w) => Math.abs(w.figma - w.code) / w.figma);
    return `${table(['理由', '比べない値', '個数'], why.toSorted((a, b) => b[2] - a[2]))}\n\n文字の幅: ${widths.length}個。差は最大で${(Math.max(...gaps) * 100).toFixed(1)}%、中央の値は${(gaps.toSorted((a, b) => a - b)[Math.floor(gaps.length / 2)] * 100).toFixed(1)}%`;
  },
  names() {
    const mark = (row) => (row.ok ? '同じ' : row.ok === null ? `比べない（${row.why}）` : KINDS[judged.find((j) => j.diffs.some((d) => d.key === row.what && !d.variant && d.figma === row.figma && d.code === row.code))?.kind] ?? '判断が無い');
    const used = new Map();
    for (const s of sets.filter((x) => x.code)) used.set(s.code.component, (used.get(s.code.component) ?? s.names.unused).filter((p) => s.names.unused.includes(p)));
    // One line per property: its name, its values (or states) and its default.
    const lines = (rows) => [...Map.groupBy(rows, (r) => r.what.split(': ')[0])].map(([property, list]) => {
      const part = (name) => list.find((r) => r.what === `${property}: ${name}`);
      const both = (r) => (!r ? '' : r.figma === r.code ? r.figma : `${r.figma} → ${r.code}`);
      const rest = list.filter((r) => !['名前', '値', '既定'].some((name) => r === part(name)));
      return [property, part('名前')?.code ?? '', [both(part('値')), ...rest.map(both)].filter(Boolean).join('、'), both(part('既定')), [...new Set(list.map(mark))].join('、')];
    });
    return sets.filter((s) => s.names.rows.length).map((s) => `### ${s.set} — \`${s.code.component}\`\n\n${table(['Figma', 'コードのprop', '値', '既定', '結果'], lines(s.names.rows))}`)
      .concat(`### コードだけにあるprop\n\n${table(['部品', 'prop'], [...used].map(([name, list]) => [`\`${name}\``, list.map((p) => `\`${p}\``).join('、') || 'なし']))}`).join('\n\n');
  },
};
console.log(parts[part]());
