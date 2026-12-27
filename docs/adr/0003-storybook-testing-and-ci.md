# ADR 0003: Storybook、テスト、CI と配信

- 日付: 2026-09-29（PF-04）
- 状態: 採用（2026-12-27 改訂: CIの手順と版の一覧をコードへのリンクに変更。DEV-1263）

## 決定

- **Storybook 10**（`@storybook/react-vite`、Vite 8）。story が唯一の部品ドキュメントであり、テストでもある
- **`@storybook/addon-vitest`**: 各 story を Vitest（browser mode、Playwright Chromium）で描画し `play` を実行。**`@storybook/addon-a11y`** を `test: 'error'` にして axe 違反をテスト失敗にする
- **`@storybook/addon-themes`** で `data-theme` を light / dark に切替（tokens.css と同じ仕組み）
- CI: クリーン環境で、全ワークスペースの `npm test`、コントラストの検査、生成物の差分検査を通す。手順と Node・Python の版は [ci.yml](../../.github/workflows/ci.yml)
- 配信: **GitHub Pages**（`storybook.yml`、main への push で公開、https://kouichiishikawa.github.io/aristocraft-design-system/ ）と **Chromatic 無料枠**（`chromatic.yml`、PR ごとの視覚差分。`CHROMATIC_PROJECT_TOKEN` を secret に入れるまでは skip）

## バージョンの制約（2026-09-29 に確認）

今の版は [package-lock.json](../../package-lock.json) と各 `package.json`。

- Vitest は 4 系を使う。Storybook 10.6 の peer は `^3 || ^4` で、5 系は不可
- TypeScript 7.0.2 で型検査は通る。tsdown の d.ts 生成は「experimental」警告付きで動作

## 結果

- story を書けば docs・テスト・a11y 検査・視覚差分がそろう。部品 1 つにつき story 1 ファイル
- ローカルは `npx playwright install chromium` が必要。CI は `--with-deps` で入れる
- npm 11 の allow-scripts で esbuild などの postinstall が止まる。承認済みの一覧はルート `package.json` の `allowScripts`
