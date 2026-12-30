// Writes docs/audits/ from the files that run/all.ts and run/pixels.ts saved. Stops when something is missing.
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { colorsBySize, differences, missingComponents, missingStates } from '../lib/coverage.ts';
import { colorProposals, layoutProposals, proposalFor, type LayoutItem, type Proposal } from '../proposals.ts';
import { planned, type Row } from './colors.ts';
import { stepNames, type KeyResult } from './keyboard.ts';
import { ZOOMS, type LayoutResult } from './layout.ts';
import { outFile, SURFACES, THEMES, withPage, type Plan } from './page.ts';
import { colorsHash } from './pixels.ts';

const repo = (path: string) => fileURLToPath(new URL(`../../../../${path}`, import.meta.url));
const source = (path: string) => readFileSync(repo(path), 'utf8');
const load = <T>(name: string): T => JSON.parse(readFileSync(outFile(name), 'utf8'));
// The samples as they are now, not as they were when something was measured.
let plan!: Plan;
await withPage(async (session) => { plan = await session.plan(); });
const rows = load<Row[]>('colors.json');
const keys = load<KeyResult[]>('keyboard.json');
const layouts = load<LayoutResult[]>('layout.json');
const pixels = load<{ of: string; seen: number; missing: string[] }>('pixels.json');

const stop = (what: string, list: string[]) => { if (list.length) throw new Error(`${what}:\n${list.join('\n')}`); };
stop('見本の無い部品', missingComponents(source('packages/ui/src/index.ts'), plan.entries.map((e) => e.component)));
stop('見本の無い状態', missingStates(source('docs/components/README.md'), plan));
stop('sizeかshapeで色が変わるCSS', globSync(repo('packages/ui/src/**/*.module.css')).flatMap((file) => colorsBySize(readFileSync(file, 'utf8')).map((rule) => `${file}: ${rule}`)));
// Each result against the samples of today: a script that was not run again shows up here.
const name = (...parts: (string | undefined)[]) => parts.join(' / ');
stop('色の結果が今の見本と違う。run/colors.tsを流す', differences(
  plan.samples.flatMap((s) => THEMES.flatMap((theme) => (s.own ? ['自分の面'] : SURFACES).flatMap((surface) => s.targets.map((t) => name(s.component, s.look, s.state, t.id, t.rule, surface, theme))))),
  rows.map((r) => name(r.component, r.look, r.state, r.target, r.rule, r.surface, r.theme))));
const wantedKeys = THEMES.flatMap((theme) => plan.entries.flatMap(({ component, keyboard }) => (typeof keyboard === 'string' ? [] : keyboard.map((test) => name(component, test.id, theme, ...stepNames(test.steps))))));
stop('キーボードの結果が今の見本と違う。run/keyboard.tsを流す', differences(wantedKeys, keys.map((k) => name(k.component, k.test, k.theme, ...k.steps))));
const wantedLayouts = plan.entries.flatMap(({ component }) => ['normal', 'long'].flatMap((text) => ZOOMS.map(({ id }) => name(component, text, id))));
stop('拡大の結果が今の見本と違う。run/layout.tsを流す', differences(wantedLayouts, layouts.map((l) => name(l.component, l.text, l.zoom))));
if (pixels.of !== colorsHash() || pixels.seen !== rows.length || pixels.missing.length) throw new Error('画素での照合が終わっていないか、合わない。run/pixels.tsを流す');

const table = (head: string[], body: (string | number)[][]) => [`| ${head.join(' | ')} |`, `|${' --- |'.repeat(head.length)}`, ...body.map((line) => `| ${line.join(' | ')} |`)].join('\n');
const PLACES = THEMES.flatMap((theme) => SURFACES.map((surface) => ({ theme, surface, name: `${theme === 'light' ? 'Light' : 'Dark'} ${surface[0]!.toUpperCase()}${surface.slice(1)}` })));
/** Never rounded up over the limit: 4.496 is shown as 4.49. */
const cut = (n: number) => (Math.floor(n * 100) / 100).toFixed(2);
const group = <T>(list: T[], by: (item: T) => string) => {
  const groups = new Map<string, T[]>();
  for (const item of list) groups.set(by(item), [...(groups.get(by(item)) ?? []), item]);
  return [...groups.values()];
};

// Every row, eight places on one line.
const quote = (cell: string | number) => (/[",\n]/.test(String(cell)) ? `"${String(cell).replaceAll('"', '""')}"` : cell);
const csv = [['部品', '種類', '状態', '測ったもの', '扱い', '要る比', ...PLACES.flatMap(({ name }) => [`${name} 比`, `${name} Lc`]), '理由']];
const RULES: Record<string, string> = { text: '文字', graphic: '図形', exempt: '対象外', reference: '参考' };
for (const same of group(rows, (r) => [r.component, r.look, r.state, r.target].join('\n'))) {
  const [first] = same as [Row];
  const cells = PLACES.flatMap(({ theme, surface }) => {
    const row = same.find((r) => r.theme === theme && (r.surface === surface || (r.surface === '自分の面' && surface === 'overlay')));
    return row ? [cut(row.ratio), row.lc.toFixed(1)] : ['', ''];
  });
  csv.push([first.component, first.look, first.state, first.target, RULES[first.rule]!, String(first.need ?? ''), ...cells, first.why ?? '']);
}

const below = rows.filter((row) => row.pass === false);
const found = group(below, (row) => proposalFor(colorProposals, row).id).map((list) => ({ proposal: proposalFor(colorProposals, list[0]!), list }));
const items: LayoutItem[] = layouts.flatMap(({ component, text, zoom, problems, lost }) => [
  ...problems.map((problem) => ({ component, text, zoom, problem, lost: null })), ...lost.map((l) => ({ component, text, zoom, problem: null, lost: l }))]);
const layoutFound = group(items, (item) => proposalFor(layoutProposals, item).id).map((list) => ({ proposal: proposalFor(layoutProposals, list[0]!), list }));
const byList = <T, U>(list: { proposal: Proposal<T>; list: U[] }[], order: Proposal<T>[]) => list.sort((a, b) => order.indexOf(a.proposal) - order.indexOf(b.proposal));
byList(found, colorProposals);
byList(layoutFound, layoutProposals);

const belowLines = (list: Row[]) => table(['部品', '種類', '測ったもの', '状態', '届かない面（比 / APCA）'], group(list, (r) => [r.component, r.look, r.target, r.state].join('\n')).map((same) => {
  const [r] = same as [Row];
  return [r.component, r.look, r.target, r.state, same.map((s) => `${s.surface === '自分の面' ? (s.theme === 'light' ? 'Light 自分の面' : 'Dark 自分の面') : PLACES.find((p) => p.theme === s.theme && p.surface === s.surface)!.name} ${cut(s.ratio)} / ${s.lc.toFixed(1)}`).join('、')];
}));

const failed = keys.filter((k) => k.failed.length);
const layoutCell = (component: string, zoom: string) => {
  const ids = [...new Set(items.filter((i) => i.component === component && i.zoom === zoom).map((i) => proposalFor(layoutProposals, i).id))];
  return ids.length ? ids.join('、') : '欠けない';
};
const counts = (rule: string) => rows.filter((r) => r.rule === rule).length;
const samples = plan.samples.length;
const own = plan.samples.filter((s) => s.own);
const targets = (list: Plan['samples']) => list.reduce((sum, s) => sum + s.targets.length, 0);

const summary = `# 部品の色と操作の点検

\`packages/ui/audit/run/report.ts\` が書いた文書。手で直さず、測り直して書き直す（方法は [packages/ui/audit/README.md](../../packages/ui/audit/README.md)）。測った日: ${new Date().toLocaleDateString('sv')}。元の課題: DEV-1223。

案の意味: **承知**は、本人が知ったうえで選んだもの。**仕様**は、決めたとおりの動き。**文書に書いた**は、避け方を使い方の文書に書いたもの。**直す・文書に書く・本人に聞く**は、まだ終わっていないもの。

## 結果

| 点検 | 予定 | 測った | 届かない・問題あり |
| --- | --- | --- | --- |
| 文字と枠の色（WCAG 2.2 AA） | ${planned(plan)}件 | ${rows.length}件 | ${below.length}件（うち、本人が承知で選んだもの ${found.filter((f) => f.proposal.plan === '承知').reduce((n, f) => n + f.list.length, 0)}件） |
| キーボードの操作とフォーカスの輪 | ${wantedKeys.length}件 | ${keys.length}件 | ${failed.length}件 |
| 拡大と長い文 | ${wantedLayouts.length}件 | ${layouts.length}件 | ${layouts.filter((l) => l.problems.length || l.scrolls || l.lost.length).length}件 |

## 色の案

${table(['番号', '案', '対象', '件数', '理由と中身'], found.map(({ proposal: p, list }) => [p.id, p.plan, p.title, list.length, p.note]))}

1件ずつの値は [below-aa.md](below-aa.md)、届いたものも含む全件は [colors.csv](colors.csv) にある。

## 拡大と長い文の案

${table(['番号', '案', '対象', '箇所', '理由と中身'], layoutFound.map(({ proposal: p, list }) => [p.id, p.plan, p.title, list.length, p.note]))}

部品ごとの記録は [operation.md](operation.md) にある。

## 件数の数え方

- 部品: \`packages/ui/src/index.ts\` が公開する${plan.entries.length}個すべて。\`TooltipProvider\` と \`DialogClose\` は自分では何も描かないので、色は測らず、操作と拡大だけを見る
- 見本: 種類（variant、色、値）と状態の組で${samples}個。\`docs/components/README.md\` の「部品 × 状態」の表にある状態は、すべて見本にある
- 色の件数 = 見本ごとに測るもの × 面4つ × テーマ2つ。Selectの開いた一覧、Menu、Tooltipの吹き出し、DialogとDrawer、Toastは自分の面を持つので、テーマごとに1回だけ測る。${targets(plan.samples) - targets(own)} × 8 + ${targets(own)} × 2 = ${planned(plan)}
- sizeとshapeは数に入れていない。sizeかshapeで色を変えるCSSが無いことを、文書を書くたびに確認している
- 扱い: 文字 ${counts('text')}件（4.5。大きい文字は3）、図形 ${counts('graphic')}件（3）、対象外 ${counts('exempt')}件（無効の部品。WCAGが比を求めない）、参考 ${counts('reference')}件（無くても使える線や面。測るだけ）
- 合否はWCAG 2.2 AAで決める。APCA（Lc）は参考で、暗い地に明るい文字だと負の数になる

## 確かさ

- 色は \`getComputedStyle\` から読み、半透明の色は下の面に重ねた。同じ${pixels.seen}件の2色を、画面を撮った画像の画素からも探し、すべて見つかった（1段までの丸めの差は同じとみなす）
- 訪問済みのリンクの色は、ブラウザの開発者用の機能で訪問済みにして、画素から読んだ
- 比とLcは、別に書かれた \`docs/reference/color.py\` でも全件を計算し、合否の違いは0件だった
- わざと薄くした文字、消した輪、はみ出す幅などを見つけられることは \`packages/ui/audit/audit.test.ts\` で確認している
- 見たのはChromiumだけ。SafariとFirefox、読み上げソフトでは確認していない

## 動きの規則

DEV-1223のコメントにある「同時に動くものは全体の1/3まで」と、\`docs/pf-08-motion-state.md\` の「ずらしの合計は500msを超えない」も見た。ずらして動くのは、CSSの \`animation-delay\` があるSpinnerの8つの点だけ。順に現れる動きではなく、回って見せるための位相のずれなので、どちらの規則にも当たらないと読んだ。
`;

const operation = `# 部品ごとの操作と拡大の記録

\`packages/ui/audit/run/report.ts\` が書いた文書。まとめは [README.md](README.md)。

## キーボードとフォーカスの輪

マウスを使わず、前のボタンからTabで入り、操作し、Tabで出て、Shift+Tabで戻る。輪は、フォーカスの前と後の画像で3:1以上変わった画素を数え、部品のまわりを2pxで囲む量（まわりの長さ × 2の8割）と比べる。

${table(['部品', '試したこと', '押したキー', 'Light', 'Dark'], group(keys, (k) => `${k.component}\n${k.test}`).map((pair) => {
  const cell = (theme: string) => { const k = pair.find((p) => p.theme === theme)!; return `${k.failed.length ? k.failed.join('。') : '操作できる'}。輪 ${k.ring!.strong}（要る量 ${k.ring!.around}）`; };
  return [pair[0]!.component, pair[0]!.test, pair[0]!.steps.join(' → '), cell('light'), cell('dark')];
}))}

単独で試していない部品:

${plan.entries.filter((e) => typeof e.keyboard === 'string').map((e) => `- ${e.component}: ${e.keyboard}`).join('\n')}

## 拡大と長い文

すべてのsizeを並べて測った。200%は640×512、400%は320×256の画面にあたる（1280×1024を拡大したとき）。「文字だけ200%」は、文字の大きさと行の高さのトークンだけを2倍にしたもの。どの拡大でも、Tabで進んだ先が画面の外や別のものの下に隠れないかも見た。番号は [README.md](README.md) の案。

${table(['部品', ...ZOOMS.map((z) => z.id)], plan.entries.map((e) => [e.component, ...ZOOMS.map((z) => layoutCell(e.component, z.id))]))}

### 問題のあった箇所

${layoutFound.map(({ proposal: p, list }) => `**${p.id} ${p.title}（${p.plan}）**\n\n${list.map((i) => `- ${i.component}、${i.text === 'long' ? '長い文' : 'ふつうの文'}、${i.zoom}: ${i.problem ? `${i.problem.what} ${i.problem.kind} ${i.problem.px}px` : i.lost}`).join('\n')}`).join('\n\n')}
`;

const belowDoc = `# WCAG 2.2 AAに届かない組

\`packages/ui/audit/run/report.ts\` が書いた文書。${below.length}件。要る比は、文字が4.5、図形・枠・印が3。比は切り捨て。まとめと案の理由は [README.md](README.md)。

${found.map(({ proposal: p, list }) => `## ${p.id} ${p.title}\n\n案: ${p.plan}（${list.length}件）\n\n${belowLines(list)}`).join('\n\n')}
`;

mkdirSync(repo('docs/audits'), { recursive: true });
for (const [name, text] of [['README.md', summary], ['operation.md', operation], ['below-aa.md', belowDoc], ['colors.csv', `${csv.map((line) => line.map(quote).join(',')).join('\n')}\n`]] as const) writeFileSync(repo(`docs/audits/${name}`), text);
console.log(`書いた: docs/audits/（色 ${rows.length}件、案の無い届かない組 0件）`);
