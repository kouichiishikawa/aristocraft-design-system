# パッケージの境目の決まり

- `packages/tokens` は `packages/ui`・`packages/a2ui`・`examples` を import しない。`packages/ui` は `packages/a2ui` と `examples` を import しない。`packages/a2ui` は `examples` を import しない。依存の向きを tokens ← ui ← a2ui ← examples の一方向に保ち、UI をサイトのフレームワークとA2UIから独立させるため
  - 例外: `packages/ui/.storybook/main.ts` は `packages/a2ui/src` のstoryを読む。公開するStorybookを1つに保つため（ADR 0005 §1）
- `packages/ui/src` は `@aristocraft/tokens` の JS を import しない。tokens と ui の約束は CSS 変数名（`--ac-*`）だけにするため
- `packages/ui/src` で Tailwind や CSS-in-JS（styled-components、Emotion など）を使わない。CSS Modules とトークンの CSS 変数で書く。Next.js でも Astro でも同じ部品を使うため
- `packages/ui/src` の headless の土台は Base UI だけにする。Radix や React Aria Components などを足さない。アクセシビリティの検証を Base UI に任せ、土台を 1 つに保つため

この4つは `npm run check:rules` で検査する（`docs/rule-checks.md`）
