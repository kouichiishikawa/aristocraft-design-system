# ADR 0001: モノレポと packages / examples の境界

- 日付: 2026-09-29（PF-04）
- 状態: 採用（2026-12-24 改訂: tokensのJSを参照しない範囲を `packages/ui/src` と明記。DEV-1150。同日改訂: `packages/a2ui` を追加。DEV-611。2026-12-27: 公開APIの一覧をコードへのリンクに変更。DEV-1263）

## 文脈

PF-09 までは tokens 単体のリポジトリだった。PF-04 の目的は「UI をサイトのフレームワークから独立させる構成」を決めること。正本（tokens）、部品（ui）、サイトの薄いサンプルを 1 つの CI で検証したい。

## 決定

npm workspaces のモノレポにする（追加ツールなし）。

| ワークスペース | 役割 |
|---|---|
| `packages/tokens`（`@aristocraft/tokens`） | DTCG の正本と生成物 |
| `packages/ui`（`@aristocraft/ui`） | React 19 の部品 |
| `packages/fonts`（`@aristocraft/fonts`） | Inter Display の `@font-face` と woff2（2026-10-06 追加） |
| `packages/a2ui`（`@aristocraft/a2ui`） | uiの部品をA2UI 1.0のカタログとして出す（2026-12-24 追加、[ADR 0005](0005-a2ui-catalog.md)） |
| `examples/next`、`examples/astro` | 消費側の薄いサンプル。`test` = ビルド |

公開APIは、各 `package.json` の `exports` が正本: [tokens](../../packages/tokens/package.json)、[ui](../../packages/ui/package.json)、[fonts](../../packages/fonts/package.json)、[a2ui](../../packages/a2ui/package.json)。`examples/` は公開APIを持たない。

- 依存の向きは tokens ← ui ← a2ui ← examples の一方向。配るコード（`packages/ui/src`）は tokens の CSS 変数名だけに依存し、JS では参照しない
  - 例外: `packages/ui/figma/` のFigma投入用スクリプトは、名前の変換規則を `@aristocraft/tokens/figma-name` からimportしてよい
  - 理由（2026-12-24 改訂、DEV-1150）: `packages/ui` の `files` は `dist` だけで、`figma/` は配らない。変換規則をtokens側の1か所に保つため、2026-09-30（4470c85）から参照している。元の文はui全体を指していて、この実物と食い違っていた
  - 例外: `packages/ui/.storybook/main.ts` は `packages/a2ui/src` のstoryを読む。公開するStorybookを1つに保つため（ADR 0005 §1）。`packages/ui/src` からは参照しない
- 内部依存は `"*"` で書く（npm が symlink する）。React は ui と a2ui の peerDependency（`^19`）
- ルートの `npm test` が `--ws --if-present` で tokens → ui → a2ui → examples の順に走る。CI もこれ 1 本。順番はルートの `workspaces` に書いた順で決まるので、`packages/*` にまとめない（a2uiがuiのビルドより先に走り、`dist` の無いCIで失敗する）

## 結果

- 1 コミットで tokens 変更 → 部品 → サンプルまで検証される（PF-05 の往復検証の土台）
- 公開パッケージ化は未定。今は `private: true`。npm 公開が必要になれば `files` と `exports` はそのまま使える
- 先週の PF-09 のパスは `packages/tokens/` 配下に移った（CI、Figma スクリプト、docs は追従済み）
