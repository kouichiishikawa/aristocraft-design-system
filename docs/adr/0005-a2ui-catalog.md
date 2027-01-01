# ADR 0005: A2UIのカタログ

- 日付: 2026-12-24（DEV-610）
- 状態: 採用（実装は `DEV-611`、Storybookの例とCIは `DEV-612`）。2026-12-26に、入力欄の登録で分かったことを追記（`DEV-1214`）。2026-12-27に、見本のコードと登録済みの部品の表をコードへのリンクに変更（`DEV-1263`）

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

容量（実測、minify + gzip、Reactを除く）: 2026-12-24の時点の4部品だけなら約8KB、カタログとレンダラーを足すと約149KB。

`packages/a2ui` を足すと、次の3か所も変える必要がある。どれも実測で確かめた。

- **ワークスペースの順番**: ルートの `workspaces` が `packages/*` のままだと、a2uiのテストがuiのビルドより先に走り、`dist` の無い環境（CI）で失敗する。使われる側のパッケージから順に並べて書くと通る（今の並びはルートの [package.json](../../package.json) の `workspaces`）
- **Storybook**: storyは `packages/a2ui/src` に置き、`packages/ui/.storybook/main.ts` の `stories` に `../../a2ui/src/**/*.stories.@(ts|tsx)` を足す。公開するStorybookを1つに保つため。uiからa2uiを指すのはこの設定だけの例外で、`packages/ui/src` からは参照しない
- **Storybookの別名**: `storybook.yml` はuiをビルドせずにStorybookを作るので、このままだと `@aristocraft/ui` を解決できず失敗する。`packages/ui/vite.config.ts` に `@aristocraft/ui` → `src/index.ts` の別名を足すと通る（storyでは `styles.css` を読み込まない）。既存の25件と合わせて41件が通った

## 2. カタログの作り方

部品ごとに「名前とプロパティの定義（zod）」と「Reactの実装」を書き、`Catalog` にまとめる（実測。型検査も通った形）。

- 定義: [schemas.ts](../../packages/a2ui/src/schemas.ts)（入力欄は [field-schemas.ts](../../packages/a2ui/src/field-schemas.ts)）。短い例は `ButtonApi`
- 実装と `Catalog`: [catalog.tsx](../../packages/a2ui/src/catalog.tsx)。短い例は `A2uiButton`

### プロパティの定義の決まり

- 名前と値は `packages/ui` のpropsに合わせる（`variant`、`size`、`shape` など）。見た目の値は `z.enum` で固定し、`DynamicString` にしない。`className`・`style`・`render` は出さない
- 文字や状態のように、データで変わる値だけを `DynamicString`・`DynamicBoolean`・`DynamicNumber` にする
- 子を持つ部品は `CommonSchemas.ComponentId` か `CommonSchemas.ChildList` を使う。ただの文字列にすると、参照先があるかを検査できない（文書）
- `.strict()` を付ける
- アイコンは `icons.json` の名前の `z.enum` にし、`lucide-react` の部品へ対応表で変換する。Lucideの部品（関数）はJSONで渡せないため
- 部品名・プロパティ名・部品のidに使えるのは文字・数字・`_` だけで、数字では始められない（文書）。`send-button` は不可、`send_button` は可。0.17.0はidのこの違反を止めず、0.19.0から検査が入った（変更履歴）
- `catalogId` は識別子で、URLの先にファイルが無くてもよい（文書）。部品やプロパティを消す・意味を変えるときは、URLの中の版（`/v1/` など）を1つ上げる。今の値は [catalog.tsx](../../packages/a2ui/src/catalog.tsx) の `CATALOG_ID`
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
- `functionCall`（受け取る側で関数を動かす書き方）は、登録した関数だけが使える。登録していない `formatString` などを呼ぶと `VALIDATION_FAILED` になる（実測）。登録したのは、入力欄の値を調べる関数だけ（2026-12-26）。登録は [catalog.tsx](../../packages/a2ui/src/catalog.tsx) の `aristocraftCatalog`、関数の名前は [field-schemas.ts](../../packages/a2ui/src/field-schemas.ts) の `@checks` の説明にある。`openUrl` は足さず、移動は `Link` で行う

### アクセシビリティ

- `@accessibility.label` は、`accessibilityRef` を渡した要素の `aria-label` になる（実測）。操作できる部品では、実際のボタンやリンクに必ず渡す。`@checks` を持つ入力欄には渡さない。渡すと、触る前の空の欄まで「無効」と読まれる（2026-12-26に実測。名前は必須の `label` が付ける）
- レンダラーは各部品を `<a2ui-react-button>` のような要素で包む。`display: contents` なので、`fullWidth` は親の幅いっぱいに広がった（実測）。CSSの `>` や `:first-child` は間に入る要素の影響を受けるので、`Stack` の余白は `gap` で付ける

## 3. カタログに入れる部品

[部品の一覧](../components/README.md) §1のP1を対象にする。P1は「公開で使う共通部品の100%」に当たる範囲。

登録した部品の一覧は [catalog.tsx](../../packages/a2ui/src/catalog.tsx) の `aristocraftCatalog`、部品ごとのプロパティは [schemas.ts](../../packages/a2ui/src/schemas.ts) と [field-schemas.ts](../../packages/a2ui/src/field-schemas.ts) にある。ここには、複数の部品にかかる決まりと、作る前に決めた方針だけを書く。部品を登録しただけでは、この節は直さない。

### 部品にかかる決まり

- **名前の置き換え**: 文字の `children` は `label` にする。`onClick`・`onRemove` は `action`・`removeAction` にする
- **リンク先**: `href` は `https:`・`http:`・`mailto:`・サイト内のパスだけを通す。通らないときは、リンクの無い表示にする（Linkなら文字だけ）
- **画像の場所**: `src` は `https:`・`http:`・サイト内のパスだけを通す。通らないときは、画像の無い表示にする（Avatarなら頭文字）
- **入力欄のエラー**: アプリの `error` を先に出す。無ければ `@checks` の文を、欄からフォーカスが外れたあとに出す
- **選択肢**: 子の部品にせず、`options` の配列で受ける。`Radio` は単体で登録しない（2026-12-27）
- **Select**: 値の型が1つに決まるように、1つだけ選ぶ `Select` と、いくつも選べる `MultiSelect` に分ける。見出しは項目の `group` に書く（2026-12-27）
- **TextとStack**: `Text` の `variant` はText Style（`font.*`）から、`Stack` の `gap` は `space` トークンから選ぶ。見出しの段（h2など）は、見た目と分けて指定する
- **BadgeとBadgeCount**: P3だが、部品を作ったときに一緒に登録した
- **AvatarとAvatarGroup**: P3だが、部品を作ったときに一緒に登録した。まとまりの人は、子の部品にせず `people` の配列で受ける（2026-12-28）

### 作る前に決めた方針

| 部品 | 入れる時期 | カタログでの形 |
|---|---|---|
| Card | 登録した（2026-12-30） | `href` は上の「リンク先」のとおり。`media` は画像のURLと代替テキストで受ける。`children`・`footer`・`top` は、子の部品のidの配列で受ける |
| SegmentedControl | 登録済み（2026-12-28） | `value` を双方向にする。`error` と `@checks` は付けない。いつも選べる項目の1つが選ばれていて、間違った値にならないため |
| Menu | 登録した（2026-12-30） | 開くボタンも中に含み、`label` と `iconOnly` で決める。項目は1段の配列で、`action` か `href` のどちらか1つ。見出しは `group`、線は `divider`。チェックの付く項目・2段目・キー操作の表示は入れない |
| Tabs | 登録した（2026-12-30） | 見出しと中身を `items` の1つの配列で受け、`content` は子の部品のid。`value` は双方向で、書かなくてよい。`activation` と `keepMounted` は入れない |
| Banner | 登録した（2026-12-30） | 閉じると部品が自分で消え、そのあと `closeAction` がアプリに届く。後ろのページをふさがないので、Dialogを入れなかった理由は当たらない。ボタンは部品ではなく、文字と `action` の配列で2つまで受ける |
| Accordion | 登録した（2026-12-31） | 題名と中身を `items` の1つの配列で受け、`content` は子の部品のid。`value` は開いている項目の配列で、双方向。書かなくてよい |
| Table | 登録した（2026-12-31） | 列と行を配列で受ける。マスは文字だけで、`status` を書くとBadgeになる。並びと選んだ行は双方向。並べ替えの計算はアプリが行い、行を送り直す |
| DatePicker | 登録した（2026-12-31） | カタログでの名前は、基本のカタログと同じ `DateTimeInput`。`enableTime: true` なら `DateTimePicker` で描く。時刻の間隔は独自の `timeStep`。選べない日は、独自の `unavailableDates` に日付を並べて渡す |
| DateRangePicker | 登録した（2026-12-31） | カタログでの名前は `DateRangeInput`。基本のカタログに期間の部品が無いので、独自の部品。`start` と `end` を別々のデータの場所に書く |
| AppointmentPicker | 登録した（2027-01-01） | カタログでの名前は `AppointmentInput`。基本のカタログに予約の部品が無いので、独自の部品。空いている時間を `freeTimes`、埋まった時間を `takenTimes` に並べて渡す |
| DateTimePicker | 単独では登録しない（2027-01-01） | `DateTimeInput` に含める（上のDatePickerの行） |
| DateField | 登録した（2027-01-01） | カタログでの名前は `KnownDateInput`。基本のカタログに当たる部品が無いので、独自の部品。`DateTimeInput` に含めないのは、選べない日・時刻・週の始まりが無く、本人の誕生日の自動入力（`ownBirthday`）があるため |
| DialogとDrawer | 入れない（2026-12-29） | 開いた状態をだれが持つかを決められず、閉じ忘れると後ろのページを使えなくなる。確認はアプリの側で出す。使う画面が決まったら見直す（[a2ui.md](../a2ui.md)） |
| Toast | 入れない（2026-12-31） | 画面に置く部品ではなく、操作が終わったことを伝えるもの。アプリが `action` を受け取って `toast()` を呼ぶ（[a2ui.md](../a2ui.md)） |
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
