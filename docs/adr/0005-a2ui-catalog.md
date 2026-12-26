# ADR 0005: A2UIのカタログ

- 日付: 2026-12-24（DEV-610）
- 状態: 採用（実装は `DEV-611`、Storybookの例とCIは `DEV-612`）。2026-12-26に、入力欄の登録で分かったことを追記（`DEV-1214`）

## 文脈

DS v1の完成条件に「公開で使う共通部品をA2UI 1.0のカタログとして登録でき、A2UIのメッセージ（JSON）をその部品で描画できる」がある（[PF-01](../pf-01-requirements.md) §6）。補助AIがA2UIで返すところは範囲外で、費用はかけない（§7）。

A2UIは、エージェントがJSONで画面を伝え、受け取る側が自分の部品で描くプロトコル。使ってよい部品の一覧を**カタログ**と呼ぶ。1.0は仕様の現行版（stable）で、`@a2ui/react` は1.0に対応している。

この文書では、根拠を次の2つに分けて書く。

- **実測**: 2026-12-24に、このリポの写しへ試作の `packages/a2ui` を足して動かした結果。`@a2ui/react` 0.17.0、React 19.3、Chromium。描画の試験は16件
- **文書**: 公式の仕様・README・issueで読んだだけのこと

## 決定

1. **置き場所**は新しいワークスペース `packages/a2ui`（`@aristocraft/a2ui`）。依存の向きは tokens ← ui ← a2ui ← examples
2. **カタログは自前の1つだけ**にする。公式のBasic Catalogは混ぜない
3. **入れる部品**は、P1の共通部品（Focus Ringを除く）と、カタログ専用の `Text`・`Stack`
4. **版**は `@a2ui/react` 0.17.0、`@a2ui/web_core` 0.17.0、`@a2ui/markdown-it` 0.2.5、`zod` 3.25.76に完全固定する
5. **カタログに無い部品はエラーにする**。`MessageProcessor` に検証の設定を必ず渡す
6. **描画はブラウザだけ**で行う。Next.jsでは `ssr: false` で読み込む

## 1. 置き場所

| 案 | 判断 | 理由 |
|---|---|---|
| `packages/a2ui` を足す | **採用** | A2UIを使わない利用側に依存を持ち込まない。A2UIの更新が `packages/ui` に波及しない |
| `packages/ui` の中（`@aristocraft/ui/a2ui`） | 見送り | JSは入口を分ければ混ざらないが、`dependencies` にA2UI・zod 3・Litが入り、下の脆弱性の警告も `ui` に付く。0.x版で破壊的変更が多く、`ui` の更新と切り離せない |
| `examples/` の中 | 見送り | カタログは配るもので、サンプルではない。Storybookからも使う |

容量（実測、minify + gzip、Reactを除く）: 今の4部品だけなら約8KB、カタログとレンダラーを足すと約149KB。

`packages/a2ui` を足すと、次の3か所も変える必要がある。どれも実測で確かめた。

- **ワークスペースの順番**: ルートの `workspaces` が `packages/*` のままだと、a2uiのテストがuiのビルドより先に走り、`dist` の無い環境（CI）で失敗する。`packages/fonts`、`packages/tokens`、`packages/ui`、`packages/a2ui`、`examples/*` の順に並べて書くと通る
- **Storybook**: storyは `packages/a2ui/src` に置き、`packages/ui/.storybook/main.ts` の `stories` に `../../a2ui/src/**/*.stories.@(ts|tsx)` を足す。公開するStorybookを1つに保つため。uiからa2uiを指すのはこの設定だけの例外で、`packages/ui/src` からは参照しない
- **Storybookの別名**: `storybook.yml` はuiをビルドせずにStorybookを作るので、このままだと `@aristocraft/ui` を解決できず失敗する。`packages/ui/vite.config.ts` に `@aristocraft/ui` → `src/index.ts` の別名を足すと通る（storyでは `styles.css` を読み込まない）。既存の25件と合わせて41件が通った

## 2. カタログの作り方

部品ごとに「名前とプロパティの定義（zod）」と「Reactの実装」を書き、`Catalog` にまとめる（実測。型検査も通った形）。

```tsx
import { createComponentImplementation } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { Button } from '@aristocraft/ui';
import { z } from 'zod';

const ButtonApi = {
  name: 'Button',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      action: CommonSchemas.Action,
      variant: z.enum(['default', 'primary', 'secondary', 'tertiary', 'danger']).optional(),
      disabled: CommonSchemas.DynamicBoolean.optional(),
      '@checks': CommonSchemas.Checkable.shape['@checks'],
    })
    .strict(),
};

const A2uiButton = createComponentImplementation(ButtonApi, ({ props, accessibilityRef }) => (
  <Button
    ref={accessibilityRef}
    variant={props.variant}
    disabled={props.disabled || props.isValid === false}
    onClick={() => void props.action?.()}
  >
    {props.label}
  </Button>
));

export const CATALOG_ID = 'https://kouichiishikawa.github.io/aristocraft-design-system/a2ui/v2/catalog.json';
export const aristocraftCatalog = new Catalog(CATALOG_ID, '1.0', [A2uiButton]);
```

### プロパティの定義の決まり

- 名前と値は `packages/ui` のpropsに合わせる（`variant`、`size`、`shape` など）。見た目の値は `z.enum` で固定し、`DynamicString` にしない。`className`・`style`・`render` は出さない
- 文字や状態のように、データで変わる値だけを `DynamicString`・`DynamicBoolean`・`DynamicNumber` にする
- 子を持つ部品は `CommonSchemas.ComponentId` か `CommonSchemas.ChildList` を使う。ただの文字列にすると、参照先があるかを検査できない（文書）
- `.strict()` を付ける
- アイコンは `icons.json` の名前の `z.enum` にし、`lucide-react` の部品へ対応表で変換する。Lucideの部品（関数）はJSONで渡せないため
- 部品名・プロパティ名・部品のidに使えるのは文字・数字・`_` だけで、数字では始められない（文書）。`send-button` は不可、`send_button` は可。0.17.0はidのこの違反を止めず、0.19.0から検査が入った（変更履歴）
- `catalogId` は識別子で、URLの先にファイルが無くてもよい（文書）。部品やプロパティを消す・意味を変えるときは `/v2/` にする
- zodの定義を正本にする。`aristocraftCatalog.toJson()` の出力は、公式の `catalog_definition.json`（1.0）の検査に合格した（実測）。JSONを手で書かない

READMEの例は `checks` と書いているが、1.0の型は `@checks`（実測。`checks` は型エラーになる）。

### データバインディング

- JSONに `{"@path": "/title"}` と書くと、データモデルの値に置き換わって `props` に届く。`updateDataModel` で値を変えると、画面も変わった（実測）
- `/` で始まれば全体から、始まらなければ繰り返しの項目の中から探す。`children: {"path": "/works", "componentId": "work"}` で配列を繰り返せた（実測）
- 入力部品は双方向。`DynamicString` の `value` があると、`props.setValue()` が自動で付く。書き込みは手元のデータだけで、送信はアクションのときに起きる（2026-12-26に、TextFieldで実測）。行き先の無い文字が黙って消えないように、`value` は `@path` だけを通す

### アクション

- `Action` のプロパティは、呼ぶだけの関数になって届く。`onClick={props.action}` と直接渡すと、クリックのイベントが引数に入って型エラーになるので、`() => void props.action?.()` と書く（実測）
- クリックすると `MessageProcessor` の第2引数に `{name, surfaceId, sourceComponentId, timestamp, context, userMessage}` が1回届いた。`context` の `@path` は、クリックした時点の値に置き換わっていた（実測）
- `@checks` の条件を満たさない間は `props.isValid` が `false` になる。`disabled` に渡すと、条件を満たした時点で押せるようになった（実測）
- `functionCall`（受け取る側で関数を動かす書き方）は、登録した関数だけが使える。登録していない `formatString` などを呼ぶと `VALIDATION_FAILED` になる（実測）。登録したのは、入力欄の値を調べる5つ（`required`・`email`・`length`・`numeric`・`regex`、2026-12-26）だけ。`openUrl` は足さず、移動は `Link` で行う

### アクセシビリティ

- `@accessibility.label` は、`accessibilityRef` を渡した要素の `aria-label` になる（実測）。操作できる部品では、実際のボタンやリンクに必ず渡す。`@checks` を持つ入力欄には渡さない。渡すと、触る前の空の欄まで「無効」と読まれる（2026-12-26に実測。名前は必須の `label` が付ける）
- レンダラーは各部品を `<a2ui-react-button>` のような要素で包む。`display: contents` なので、`fullWidth` は親の幅いっぱいに広がった（実測）。CSSの `>` や `:first-child` は間に入る要素の影響を受けるので、`Stack` の余白は `gap` で付ける

## 3. カタログに入れる部品

[部品の一覧](../components/README.md) §1のP1を対象にする。P1は「公開で使う共通部品の100%」に当たる範囲。

| 部品 | 入れる時期 | カタログでの形 |
|---|---|---|
| Button | `DEV-611` | `children` → `label`。`iconBefore`・`iconAfter` はアイコン名、`onClick` → `action`。`render` は出さない |
| Icon | `DEV-611` | `icon` はアイコン名、`size`、`label` |
| BrandIcon | `DEV-611` | `brand`、`size`、`label` |
| Spinner | `DEV-611` | `size`、`label` |
| Text（カタログ専用） | `DEV-611` | `text` と、Text Style（`font.*`）から選ぶ `variant`。見出しの段（h2など）は見た目と分けて指定する |
| Stack（カタログ専用） | `DEV-611` | `children`、`direction`、`gap`（`space` トークンから選ぶ） |
| Tag | `DEV-1202` | `children` → `label`、`onRemove` → `removeAction`。`href` は下の行と同じ決まりで通す |
| Badge、BadgeCount | `DEV-1202` | Badgeは `children` → `label`。BadgeCountは `count` と、読み上げ用の `label`。P3だが、部品と一緒に登録した |
| Link | `DEV-1205` | `children` → `label`。`href`（必須）は下の行と同じ決まりで通し、通らないものはリンクの無い文字にする。ほかに `variant`・`external`・`externalLabel` |
| IconButton | `DEV-1206` | `label`（必須）と、`icon` か `brand` のどちらか。`action` か `href`（下の行と同じ決まりで通す）。ほかに `variant`・`size`・`shape`・`pressed`・`loading`・`disabled`・`external`・`externalLabel` |
| Card | 部品ができたとき | `href` は `https:`・`http:`・`mailto:`・サイト内のパスだけを通す。Cardの `media` は画像のURLと代替テキストで受ける |
| TextField、TextArea | `DEV-1214` | `value`（必須、`@path` だけ）は双方向。エラーは、アプリの `error` を先に出し、無ければ `@checks` の文を、欄からフォーカスが外れたあとに出す。スロットの `before`・`after`・`top`・`bottom` は部品のidで受ける |
| Select、Checkbox、Radio、SegmentedControl | 部品ができたとき | `value`・`checked` を双方向にし、`@checks` のエラーを部品の `error` に渡す |
| LanguageSwitcher | 部品ができたとき | 言語ごとの `href` を持つ項目の一覧 |
| Focus Ring | 入れない | 部品ではなくCSSの規則 |
| P2・P3 | 今は決めない | P1がそろい、公開画面で使うと決まったときに足す |

- これからP1の部品を作るときは、`packages/a2ui` への登録までを1つの作業にする。後からまとめて足すと、完成条件から漏れるため
- `Text` と `Stack` を足すのは、これが無いと2つ以上の部品を並べることも、見出しや本文を出すこともできないため。DSでは見出し・本文を部品にしないと決めているので、`packages/ui` には置かず、`packages/a2ui` の中だけで持つ。CSS Modulesと `--ac-*` で書く
- Basic Catalogを混ぜない理由: 見た目がA2UI独自の変数（`--a2ui-*`）で決まり、「Aristocraftの部品とトークンだけで描く」という目的に合わない

## 4. 版・React 19・ライセンス・費用

| パッケージ | 版 | 公開日 | ライセンス |
|---|---|---|---|
| `@a2ui/react` | 0.17.0 | 2026-12-01 | Apache-2.0 |
| `@a2ui/web_core` | 0.17.0 | 2026-12-01 | Apache-2.0 |
| `@a2ui/markdown-it` | 0.2.5 | 2026-12-01 | Apache-2.0 |
| `zod` | 3.25.76 | 2025-07-08 | MIT |

- **React 19**: `@a2ui/react` のpeerは17〜19。React 19.3で型検査と描画が通った（実測）
- **版の選び方**: 公開から14日以上たったものから選ぶ。0.17.1〜0.17.3は12月12日以降の公開で、まだ14日たっていない
- **4つをそろえて固定する**: 固定しないと、`@a2ui/web_core` が0.17.0と0.19.1の2版入る（実測）。ルートの `package.json` の `overrides` に `@a2ui/web_core` と `@a2ui/markdown-it` を書くと1つになる
- **避ける版**: `@a2ui/react` 0.17.2と `@a2ui/web_core` 0.19.0。zod 4を指定しているのに中身がzod 3用で、データバインディングが `[object Object]` になる（文書、[#4941](https://github.com/a2ui-project/a2ui/issues/4941)）
- **上げる先**: 0.17.3 + `web_core` 0.19.1 + `markdown-it` 0.2.7でも、同じ16件が通った（実測）。2027-01-07以降なら14日の条件も満たす
- **ライセンス**: 足される依存はApache-2.0、MIT、BSD-3-Clause、ISCと、DOMPurify（MPL-2.0かApache-2.0を選べる）。このリポのMITと一緒に使える
- **費用**: 0円。レンダラーはブラウザの中だけで動き、公開パッケージのコードに外部へ通信する処理は見つからなかった（`fetch`・`XMLHttpRequest`・`sendBeacon`・`WebSocket` を検索）。APIキーもモデルの呼び出しも要らない

### 残るリスク: zod 3の脆弱性

zod 4.6.6未満には、大きすぎる配列を検査させてメモリを使い切らせる脆弱性がある（[GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)、high）。zod 3系に修正版は無い。A2UIはまだzod 4で動かないので、`npm audit` にhighが残る。

- **v1では受け入れる**: 描くのはリポの中に書いたJSONだけで、外から届くメッセージを処理しない
- **エージェントにつなぐ前に必ず見直す**: zod 4対応（[#4884](https://github.com/a2ui-project/a2ui/pull/4884)）の版へ上げるか、処理の前にメッセージの大きさを制限する
- `npm audit fix --force` は使わない。zod 4が入り、上の不具合と同じ組み合わせになる

## 5. カタログに無い部品が来たとき

`MessageProcessor` の設定で動きが変わる（すべて実測）。

| 設定 | 無い部品 | 逐次の更新 |
|---|---|---|
| 指定なし（既定） | **エラーを出さず、そこだけ空になる** | 描ける |
| `validationConfig: {}`（厳格） | `VALIDATION_FAILED`。そのメッセージ全体を捨てる | rootが後から届く送り方を拒否する |
| **採用する設定**（下） | `VALIDATION_FAILED`。そのメッセージ全体を捨てる | 描ける |

```ts
new MessageProcessor([aristocraftCatalog], onAction, {
  validationConfig: {
    allowDanglingReferences: true,
    allowOrphanComponents: true,
    allowMissingRoot: true,
  },
  errorHandler: onError,
  reportErrorsOnly: true,
});
```

- `createSurface` に無い部品が混ざると、画面は作られない。`updateComponents` なら、更新前の表示がそのまま残る
- `variant` に無い値を入れたときは、どの設定でも `VALIDATION_FAILED` になる。登録していない `catalogId` は `CATALOG_NOT_FOUND` になる
- この設定は `packages/a2ui` が関数として配り、利用側に書かせない。既定のままだと、部品が欠けたことに気づけないため
- `DEV-611` では、無い部品の `createSurface`・`updateComponents` と、後から届く子の3つをテストにする

## 6. サーバーでの描画

`A2uiSurface` はサーバーで描けない。Next.js 16.5.3のビルドは `Missing getServerSnapshot` で止まり、`next/dynamic` の `ssr: false` で読み込むと通った（実測）。0.17.3のコードにも同じ書き方が残っている。

- 利用側は、クライアント部品の中で `dynamic(() => import(…), { ssr: false })` を使う
- 検索や最初の表示に必要な内容は、A2UIではなく普通の部品で書く

## 結果

- `DEV-611` で変えるもの: `packages/a2ui`（新規）、ルートの `package.json`（`workspaces` の順番と `overrides`）、`packages/ui/.storybook/main.ts` と `packages/ui/vite.config.ts`、`AGENTS.md` とADR 0001の依存の向き
- PF-01 §6の完成条件とは食い違わない。`Text` と `Stack` は §6の「共通部品」には数えない
- 試していないこと: Astroでの描画、スクリーンリーダーでの読み上げ、エージェントとの実際の通信

## 出典（2026-12-24に確認）

- 仕様1.0: https://a2ui.org/specification/v1.0-a2ui/
- 仕様の版の一覧: https://a2ui.org/specification/versions.json
- カタログの作り方: https://a2ui.org/guides/defining-a-catalog/
- データバインディング: https://a2ui.org/concepts/data-binding/
- アクションと関数: https://a2ui.org/concepts/actions-and-functions/
- Reactレンダラー: https://github.com/a2ui-project/a2ui/tree/c2e13e5a6018f0a4305a808212bcfe155e8262e0/typescript/renderers/react
- npm: https://www.npmjs.com/package/@a2ui/react/v/0.17.0
- 公式の発表: https://developers.googleblog.com/a2ui-10-build-delightful-fast-reliable-agentic-experiences/
