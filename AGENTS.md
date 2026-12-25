# パッケージの境目の決まり

- `packages/tokens` は `packages/ui`・`packages/a2ui`・`examples` を import しない。`packages/ui` は `packages/a2ui` と `examples` を import しない。`packages/a2ui` は `examples` を import しない。依存の向きを tokens ← ui ← a2ui ← examples の一方向に保ち、UI をサイトのフレームワークとA2UIから独立させるため
  - 例外: `packages/ui/.storybook/main.ts` は `packages/a2ui/src` のstoryを読む。公開するStorybookを1つに保つため（ADR 0005 §1）
- `packages/ui/src` は `@aristocraft/tokens` の JS を import しない。tokens と ui の約束は CSS 変数名（`--ac-*`）だけにするため
- `packages/ui/src` で Tailwind や CSS-in-JS（styled-components、Emotion など）を使わない。CSS Modules とトークンの CSS 変数で書く。Next.js でも Astro でも同じ部品を使うため
- `packages/ui/src` の headless の土台は Base UI だけにする。Radix や React Aria Components などを足さない。アクセシビリティの検証を Base UI に任せ、土台を 1 つに保つため

この4つは `npm run check:rules` で検査する（`docs/rule-checks.md`）

# 試験

- CIでときどき落ちる試験を見つけたら、流し直す前に `docs/flaky-tests.md` に記録する

# Code Review Rules

- `packages/ui/figma` の生成スクリプトを変えたら、もう一度流したときの動きを見る。前に作った部品は、文書フレームの中へ移っていたり、名前に `(old)` が付いていたりする。それでも元の部品を見つけ、同じ名前の部品を2つ作らず、使っている側で上書きした文字を消さないこと
- `scripts/check-rules` の検査を変えたら、`check-rules.test.js` にまだ無い書き方を当てて見る。引用符の有無、フォルダ経由のexport、CSSの `@value` の名前と値のように、同じ意味の別の書き方や、見た目の似た別の意味の書き方を選ぶ。正しいコードを違反にせず、違反を見逃さないこと
