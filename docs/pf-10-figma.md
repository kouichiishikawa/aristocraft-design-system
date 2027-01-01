# PF-10 Figma Variables と Styles（2026-09-29）

`dist/figma/variables.json` を Figma MCP（`use_figma` = Plugin API）で Figma ファイルに投入した。Figma は下流。正本は `tokens/`。

- Figma ファイル: https://www.figma.com/design/DZh0CenABaZxVYKjgisAGA/Aristocraft-Design-System（hicard、Professional）
- 投入スクリプト: `figma/import.js`（Plugin API）、`figma/stage.js`（段階ごとの貼り付け用コードを生成）

## 投入結果（2026-09-29 検証済み）

| 種別 | 内容 | 数 |
|---|---|---|
| Collection `Primitives` | mode: Value。Color / Dimension / Typography / Motion / Opacity（1 コレクション、本人決定 2026-09-30） | 265 |
| Collection `Semantic - Typography` | mode: Value。Font/Family | 3 |
| Collection `Semantic - Layout` | mode: Value。Layout/Breakpoint / Grid / Container / Section。数値は Primitives へ alias | 30 |
| Collection `Semantic - Border` | mode: Value。Border/Width | 3 |
| Collection `Semantic - Color` | modes: Light / Dark。Text / Icon / Border / Background / Link / Elevation は Primitives へ alias。Blanket と影の色は実値 | 269（色 264 − 影 5 + 影の層の色 10。2026-09-29 の投入時は 195、2026-10-05 の再投入で 263、2026-12-30に幕3つと文字の影の層2つで 268、Tabsの選んだ面で 269） |
| Text Styles | font/display 5・heading 7・body 4・label 4・label/mono 4（size / weight / family を変数に束縛。+ Figma だけの `Font/Label/MD Underlined` / `LG Underlined` / `Font/Heading/SM Underlined`） | 24 (+3) |
| Effect Styles | elevation/shadow rest / lifted / floating / overlay / text。各 2 層、色は `elevation/shadow/*/layerN` 変数に束縛 | 5 |

検証（2026-09-29）: 496 変数、重複なし。2026-10-05 の再投入後は 564（下の「変更分だけ再投入する」）、2026-12-30に 570。`color/text/brand` は light で blue/700 (#1C55E0)、dark で blue/400 (#6C9FF8) に解決。全変数に WEB code syntax（`var(--ac-…)`）を設定。

## トークン名と Figma 名の対応

| tokens/（公開名） | Figma | CSS |
|---|---|---|
| `color.text.brand` | `Color/Text/Brand`（Color） | `--ac-color-text-brand` |
| `color.text.brand.bold` | `Color/Text/Brand/Bold` | `--ac-color-text-brand-bold` |
| `dimension.space.100` | `Dimension/Space/100`（Primitives） | `--ac-dimension-space-100` |
| `typography.lineHeight.md` | `Typography/Line Height/MD` | `--ac-typography-line-height-md` |
| `font.heading.md`（typography 複合） | Text Style `Font/Heading/MD` | `--ac-font-heading-md-*`（5 本） |
| `elevation.shadow.rest`（shadow 複合） | Effect Style `Elevation/Shadow/Rest` + 色変数 `Elevation/Shadow/Rest/Layer 1, 2` | `--ac-elevation-shadow-rest` |

規則（2026-09-30 決定、Title Case）: `.` → `/`、各段は先頭大文字（`Color/Text/Brand`）、camelCase は空白で分ける（`Typography/Line Height/MD`）、サイズ略語は全部大文字（`XS` `SM` `MD` `LG` `XL` `XXL`）、`$root` は名前に出ない。部品のプロパティ値は単語に開く（`Size=Small / Medium / Large / Extra Large`）。ブランドは正式表記（`Brand/GitHub`）。コレクションは `Primitives`（1 つ）と種別ごとの `Semantic - Color / Typography / Layout / Border`、モードは `Value` `Light` `Dark`。変数名はコレクション内でもフルパス（`Color/Text/Brand`）のまま。コード側（トークン名・CSS 変数・props）は小文字のまま。変換は `packages/tokens/build/figma-name.js`。変数の description はトークンの `$description`。Text Style の description に CSS の font-family スタックと変数名を記載。

## Figma 側でだけ決めたこと（tokens/ には無い）

| 項目 | 決定 |
|---|---|
| scopes | 名前の先頭で決める（`build/emit.js` の SCOPES）。text/link → TEXT_FILL、icon → SHAPE_FILL、border → STROKE_COLOR、background / surface → FRAME_FILL + SHAPE_FILL、primitive の色 → ALL_FILLS + STROKE_COLOR + EFFECT_COLOR、space / gutter / margin / section → GAP、size / breakpoint / container → WIDTH_HEIGHT、radius → CORNER_RADIUS、border 幅 → STROKE_FLOAT、size → FONT_SIZE、lineHeight → LINE_HEIGHT、weight → FONT_WEIGHT、family → FONT_FAMILY、opacity → OPACITY。duration / easing / shape / grid.columns は `[]`（ピッカーに出さない） |
| フォント名 | `Typography/Family/Sans` の値は本人が Figma 上で管理する（2026-10-06 時点 `Inter Display`、ローカルフォント。スクリプトは触らない。MCP から Text Style を更新する必要が出たら本人が `Inter` に直してから指示する）。Text Style は作成時に Google Fonts の `Inter` で作り、family の束縛で実際の書体に切り替わる。weight は Inter が Regular / Medium / Semi Bold / Bold、Geist Mono が Regular / Medium / SemiBold / Bold |
| 不透明度 | Figma のレイヤー不透明度は 0–100 なので、`opacity/*` 変数は ×100 の値で投入する（トークンは 0–1 のまま） |
| 影 | Effect Style は 1 つで、各層の色を `color` コレクションの変数に束縛。light / dark はモード切替で追従する。この 10 変数は shadow トークンから生成した派生値 |
| Text Style | フォントは 1 書体しか持てないので Inter（mono は Geist Mono）。和文の Noto Sans JP はテキストごとに設定する（例外） |

## 正本へ戻す手順と例外

1. 変更は `tokens/**/*.json` に書く。Figma で変数や Style を直接編集しない
2. `npm test` → `git push`（CI が検証と dist の差分を確認）
3. `node figma/stage.js <stage> [n/m]` の出力を `use_figma` に貼って再投入（`primitives 1/2` `2/2` → `semantic` → `color 1/2` `2/2` → `text` → `effects` → `verify`）。名前が同じものは更新、無いものは作成される
4. 名前を変えたトークンは Figma に古い名前の変数が残る。手動で削除する（スクリプトは削除しない）

例外（Figma に持ち込めない、または形が変わるもの）:

- `typography.letterSpacing.*`（em）、`layout.container.full`（%）、`motion.easing.*`（cubicBezier）は変数にならない（`skipped` に列挙）。Text Style の letterSpacing は em → % に換算して入れている
- `font.family.default` の混植スタック（Inter + Noto Sans JP）は Figma で表現できない。変数の値は `Inter`
- Text Style の `fontSize` / `fontWeight` / `fontFamily` は `text` ステージが変数に束縛する（`TextStyle.setBoundVariable`、2026-10-06 に使えることを確認。それ以前の「不可」は誤り）。`lineHeight` / `letterSpacing` は束縛しない（本人決定: Figma は束縛した数値をスタイルの単位で読むが、トークンは倍率 / em）。**`fontFamily` の束縛は、変数の値のフォントを MCP 側で読み込める場合だけ**動く。Figma の `Typography/Family/Sans` は `Inter Display`（ローカルフォント、本人管理）で MCP の sandbox には無いため、**Text Style の再投入（`text` ステージ）と Sans の値変更は MCP からできない**。やるときは本人が値を `Inter` に直してから指示する（運用決定 2026-10-06）。変数の再投入は `--changed-since` で差分だけ送れば Sans に触れないので従来どおり MCP で可能。24 スタイルすべて family / size / weight が束縛済み
- `Font/Label/MD Underlined` / `Font/Label/LG Underlined` は Figma だけの派生 Text Style（トークンにない）。同じ Text プロパティに繋いだ文字は下線の上書きを保てない（Figma の既知バグ）ため、下線は Text Style で表現する。Button の link variant 用に作り、link → tertiary（下線なし）後は **Link 部品で使う予定**として残す（本人決定 2026-10-06）。書体・大きさ・太さは、元のMDとLGと同じ変数に束縛してある（2026-12-28）。`Font/Heading/SM Underlined` も同じ理由の派生で、Cardの `Hovered` の題名に使う（本人の承認、2026-12-30）
- `motion.duration.*` は FLOAT（ms）だが Figma のプロトタイプ設定には束縛できない。参照用

## 制約

- `use_figma` の sandbox に `fetch` が無いので JSON はコードに埋め込む。コードは 50,000 文字までなので大きいコレクションは分割する
- Figma REST Variables API は Enterprise 限定、Code Connect は Organization 以上。どちらも使わない前提
- Code layers と Specs は open beta（2026-11-09 時点）。AI クレジットはプランに含まれる分だけで運用し、追加購入はしない。超えそうなら止めて本人に相談する（2026-11-09 決定、PF-01 §7・§8）
- Code layers を MCP で import するには Full seat が要る（hicard は Full seat、2026-11-12 に `whoami` で確認）。import はクレジットを消費しないが、code layer の作成・編集（Figma Make の agent への指示）は消費する。Spec を手で直すのは消費しない。`use_figma` で Spec を書くとき・プレビューするときに消費するかは未確認
- code layer の中で Figma variables は使えない。Plugin API から code layer は作れない（どちらも 2026-11-12 に確認）。Dev Mode との関係は未確認（下の「Code layers と Specs（2026-11-09 案）」の「Button での試し」）

## Icons ページ（2026-09-29 追加）

`packages/ui/icons.json` から `packages/ui/figma/icons-stage.js` で生成。`Icon/*` 73（Lucide）、`Brand/*` 10（Simple Icons + LinkedIn）、`Icon` コンポーネントセット（Size Extra Small / Small / Medium / Large / Extra Large の 5 段 = 12 / 16 / 24 / 32 / 48 を `Dimension/Size/300 / 400 / 600 / 800 / 1200` に束縛、`Glyph` は instance swap）。当初は Small〜Extra Large の 4 段で、2026-09-30 に Extra Small を足して 5 段にした（同じ ID のまま更新）。2026-12-25に20（`Dimension/Size/500`）をMediumとして足し、24・32・48の名前をLarge・Extra Large・Extra Extra Largeに替えて6段にした（ID は変えず、名前だけを替えた）。方針は `docs/icons.md`。

2026-11-12（DEV-24）に Foundations ページのテンプレート（下）へ移した。今の文書フレームは `Icons`（225:7）で、節は Icon（`Icon` セット）と Glyphs（用途別 8 グループ）。見本は描き直さずに移したので、部品 87 個（`Icon` セット・`Icon/*`・`Brand/*`）の ID は変わらない。元の枠は `Library (old)`（24:197、ラベルだけが残る）として x −9000 に退避し、2026-11-12 に本人の指示で削除した（DEV-397）。今の Icons ページにある文書フレームは `Icons` だけ。`Library` の並びを作る生成器は無い（docs/icons.md）ので、アイコンを足したら `Icons` の該当グループの Grid に手で入れる。テンプレートを変えて包み直すときは、`foundation-doc-stage.js icons` が今の v3 の枠を元にする（グループは各節の `Groups` の下から名前で探す。Palette も、`palette-stage.js` で作り直していなければ同じ）。

## Palette ページ（2026-10-05 追加）

`tokens/primitives/color.json` から `packages/tokens/figma/palette-stage.js` で生成（`node figma/palette-stage.js` の出力を `use_figma` に貼る、1 回で約 24k 文字）。primitive の色 153 を 1 つの auto-layout フレーム `Palette`（幅 1992、padding 64、gap 48、面は `Elevation/Surface/Default`）に、色相の順（neutral → blue → … → sky、`color.json` の順）で 14 セクションに並べる。neutral は 0–1000 の 13 段と `Neutral Alpha` 8 段を分け、alpha 見本は下地フレーム（`Color/Neutral/50` または `950` に束縛）の上に置く。

各見本（幅 136）: 色面 136×64（塗りを Primitives の `Color/{Hue}/{Step}` に束縛、角丸は `Dimension/Radius/200`）と文字 4 行 — 段（`Font/Label/SM`）、Hex（`Font/Label/Mono/XS`）、OKLCH `L .573 C .204 H 262.6`（`color.json` の `ac.oklch`）、WCAG 2.2 コントラスト比 `50 4.24 · 950 4.16`（neutral 50 上 · neutral 950 上。生成スクリプト内で計算。alpha 段は下地に合成した色と下地の比 `on 50 1.28`、OKLCH の代わりに `α 11.6% → #DDDBD9` を表示）。文字色は `Color/Text/Default / Subtle / Subtlest`。Hex・OKLCH・比は生成時の文字列なので、トークンを変えたら再生成する（色面は変数束縛なので自動で追従）。

再投入: 既存の `Palette` フレームは `Palette (old)` に改名して残す（スクリプトは削除しない）。新しいフレームは右隣に作られるので、見比べてから古いものを手で削除する。2026-10-05 のパレット改訂（docs/pf-08-tokens.md）で再投入済み: `Palette (old)`（61:3）は改訂前、`Palette`（69:2）が現行。`Palette (old)` は 2026-10-06 に本人が削除した（tasks/todo.md）。

2026-11-12（DEV-24）に Foundations ページのテンプレート（下）へ移した。今の文書フレームは `Palette`（225:529）で、節は Neutral（Neutral・Neutral Alpha）と Hues（12 色相）。見本 153 個は描き直さずに移し、153 個すべてが変数に束縛されたままであることを読み戻して確かめた。元の枠は `Palette (old)`（69:2、ラベルだけが残る）として x −9000 に退避し、2026-11-12 に本人の指示で削除した（DEV-397）。今の Palette ページにある文書フレームは `Palette` だけ。色を変えたら、`palette-stage.js` で再生成し、そのあと `node packages/ui/figma/foundation-doc-stage.js palette` で包み直す（`palette-stage.js` は名前が `Palette` の枠を `(old)` に改名するので、包み直す前の v3 の枠が `(old)` になる）。

## 変更分だけ再投入する（2026-10-05 追加）

`node figma/stage.js <collection> --changed-since <git-ref>` で、その ref の `dist/figma/variables.json` と比べて新規・変更のある変数だけを出す（例: `--changed-since HEAD~1`）。パレット改訂では Primitives 44 件、Semantic - Color 125 件（新規 68 + 更新 57）をそれぞれ 1 回の `use_figma` で投入した。投入後の変数は 564（Primitives 265 / Color 263 / Typography 3 / Layout 30 / Border 3）、重複なし。

## Spinner ページ（2026-10-05 追加）

`node packages/ui/figma/spinner-stage.js` で生成。セット `Spinner`（Size 6 段を `Dimension/Size` に束縛、点 8 つは `Color/Icon/Default` と `Opacity/*` に束縛）。設計は `docs/components/spinner.md`。Button の Loading 6 variant は `node packages/ui/figma/button-stage.js --swap-spinner` で Icon Before の `Icon/Loader Circle` を `Spinner` インスタンスに差し替えた（セットは再生成せず、本人の手直しを保持）。

2026-11-12（DEV-24）に、テンプレート v3 の文書フレーム `Spinner`（222:873）を `node packages/ui/figma/spinner-doc-stage.js` で作った。Example は径 6 段と Button の Loading、Components は 6 variant に「xs · 12」から「xxl · 48」のラベルを付けたもの。Parts は無い。セット本体は `Spinner > Components > Grid` の中に入るので、`spinner-stage.js` は入れ子の中まで、名前に `(old)` が付いていても探し、見つけたセットをその場で直す（作り直さない。DEV-1304で `focus-ring-stage.js` も同じにした）。セットは文書フレームの中に残るので、ページを作り直すのは、variantの数や並びが変わったときだけでよい。

## Focus Ring ページ（2026-10-05 追加）

`node packages/ui/figma/focus-ring-stage.js` で生成。部品 `Focus Ring` 1 つ（variant なし、角丸 0。ストローク外側 2px を `Border/Width/Focused` と `Color/Border/Focused` に束縛）。角丸は当てる要素で変わるので、置く側のインスタンスで「要素 + 2px」に上書きする（本人決定 2026-10-05）。最初に作った `Radius = 8 / 12 / Full` のセットは `Focus Ring (old)` に改名して残し、2026-10-06 に本人が削除した（tasks/todo.md）。今の Focus Ring ページにあるのは `Focus Ring`（77:2）だけ（2026-10-24 の読み取り、docs/components/README.md §3）。流し直すと、この部品をその場で直す（IDと、置いた側で上書きした角丸は変わらない。DEV-1304）。同じ名前の部品が2つあるとき（昔のセットが残っているときも）は、何も書かずに止まる。設計は `docs/components/focus-ring.md`。Button の Focused 6 variant は `node packages/ui/figma/button-stage.js --swap-focus` で影 2 段を外してこの部品を絶対配置し、角丸 10 / 14 / 9999 を上書きした。

2026-11-12（DEV-24）に、テンプレート v3 の文書フレーム `Focus Ring`（223:1041）を `node packages/ui/figma/focus-ring-doc-stage.js` で作った。Example は Button の Focused と、角丸を 10 / 14 / 9999 に上書きしたリング。Components は部品 1 つ。Storybook にストーリーが無いので、Header の Storybook の行は隠した。

## TagページとBadgeページ（2026-12-24追加）

どちらもテンプレートv3のページ。設計は `docs/components/tag.md` と `docs/components/badge.md`。変数とText Styleは足していない。

| ページ | 部品 | 生成（出力を `use_figma` に渡す） |
|---|---|---|
| Tag（335:81） | `Tag` セット（335:888、78 variant） | `node packages/ui/figma/tag-stage.js` → `tag-doc-stage.js` |
| Badge（335:889） | `Badge` セット（335:1010、20 variant）、`Badge Count`（335:1011） | `node packages/ui/figma/badge-stage.js` → `badge-doc-stage.js` |

- 部品の共通処理は `packages/ui/figma/lib/label-set.js`
- 部品は、流し直すとその場で直る（IDと、使っている側で上書きした文字・アイコンは残る）。「(old)」に名前を変えて残るのは、ページを作り直したときの前のフレームだけ。ページを作り直すのは、variantの数や並びが変わったときだけでよい
- ページを作った直後、HeaderのSummaryの和文だけが描かれないことがある（文字列は正しい）。`absoluteRenderBounds` の幅が文字の量に比べて小さければ、`Summary` プロパティに一度別の文字を入れてから元に戻すと直る

## Linkページ（2026-12-25追加）

テンプレートv3のページ（344:81）。`Link` セット（344:183、13 variant）を `node packages/ui/figma/link-stage.js` → `link-doc-stage.js` で生成する。設計は `docs/components/link.md`。変数とText Styleは足していない。

- 流し直すと、今あるセットをその場で直す（DEV-1304）。`--check` を付けると、書き込まずに差だけを返す。下のText Fieldと同じ共通処理（`figma/lib/field.js`）を使い、variantかレイヤーが足りないときは何も書かずに止まる
- `External` を出すと `Standalone` の右の矢印が消えるのは、矢印の枠（`Arrow Slot`）が1つ分の幅で切り取り、右寄せにしているため。ブーリアンのプロパティは、層を出すことしかできない
- Exampleの段落の見本だけは、インスタンスの文字を `Font/Body/MD` と下線に上書きしてある

## Icon Buttonページ（2026-12-25追加）

テンプレートv3のページ（346:273）。`Icon Button` セット（346:1078、138 variant）を `node packages/ui/figma/icon-button-stage.js` → `icon-button-doc-stage.js` で生成する。設計は `docs/components/icon-button.md`。変数とText Styleは足していない。

- 流し直すと、Linkと同じように今あるセットをその場で直す（DEV-1304）。variantを足すときは、先に下のとおり手で足してから流す
- セットは、先頭のvariantが既定になる。既定を中（Medium）にするため、`Size` はMedium・Small・Largeの順に並べた
- 同じ日に、`Button` セットへ `Selected`（False / True）を足した。今あるvariantは名前に `Selected=False` を足しただけなので、置いてあるインスタンスのリンクと上書きは外れていない。作り直すときは `button-stage.js` が210件を同じ名前と位置で作る
- 今あるセットにvariantを手で足すときは、既存のvariantを複製して色を替え、`Label`・`Icon Before`・`Icon After` に結線し直す。複製すると結線は外れる。`Label` のプロパティを作り直すと、インスタンスの文字の上書きが消える

## Text FieldページとText Areaページ（2026-12-26承認）

どちらもテンプレートv3のページ（380:2023、384:2166）。変数とText Styleは足していない。設計は `docs/components/text-field.md` と `text-area.md`。

- 部品は `field-parts-stage.js` → `text-field-stage.js` → `text-area-stage.js`、ページは `text-field-doc-stage.js` と `text-area-doc-stage.js` で生成する（共通処理は `figma/lib/field.js` と `lib/field-example.js`）
- 部品がすでにあれば、作り直さずにその場で直す。IDと、使っている側で上書きした文字・表示・スロットの中身は残る。variantかレイヤーが足りないときは、何も書かずに止まる
- **`--check` を付けると、何も書き込まず、Figmaの実物と生成スクリプトの値の差だけを返す。**流し直す前と、手で直したあとに使う
- 部品の `Field Label` と `Support Text` は、Text FieldのページのPartsに実物がある。Text Area・Checkbox・Radioでも同じものを使っている。Selectでも同じ
- 試験: `node --test packages/ui/figma/lib/*.test.js`（手元の偽のFigmaで動かす。実物には書き込まない）

Figmaの癖（2026-12-25と26に実物で確認した）:

- 和文は `Noto Sans JP` で補われる。この書体が読み込めないときに文字を作ると、字形の無い文字ができる。スクリプトの初めに読み込みを確認する
- variantを複製すると、プロパティとの接続とスロットの扱いが外れる。`componentPropertyReferences` を、`slotContentId` も含めて写すと戻る
- 使っている側では `minHeight` を変えられない。Text Areaの3行の高さは、空の3行の文字を横に置いて作り、`Min 3 Rows` で消す
- 隠れたインスタンスの中は読めない。文字を入れてから隠す
- 説明文の `<` と `>` は、読み出すと `&lt;` と `&gt;` になる。比べる前に戻す
- 半透明の変数をつないだ塗りは、`opacity` に変数の透明度が入って読まれる

## CheckboxページとRadioページ（2026-12-27承認）

どちらもテンプレートv3のページ（413:2、414:4647）。変数とText Styleは足していない。設計は `docs/components/checkbox.md` と `radio.md`。

- 部品は `checkbox-stage.js` に `control`・`option`・`group` を順に渡して作り、ページは `checkbox-doc-stage.js` で作る。Radioは `radio-` に読み替える（共通処理は `figma/lib/choice.js` と `lib/choice-doc.js`）。流し直しと `--check` は、上のText Fieldと同じ
- 四角と丸だけの部品（`Checkbox Control`、`Radio Control`）を、文字付きの部品の中に置いた。Selectの選択肢にも、`Checkbox Control` をそのまま置いている
- Checkboxの `Focus Ring` の角丸6（4 + 2）は変数が無いので、数で上書きしている（Buttonのリングと同じ扱い）
- スロットの向きを縦に変えると、高さが固定になる。`layoutSizingVertical` をHUGに戻す

## Selectページ（2026-12-27承認）

テンプレートv3のページ（422:4972）。変数とText Styleは足していない。設計は `docs/components/select.md`。

- 部品は `select-stage.js` に `all`（か `item`・`label`・`popup`・`select` を順に）を渡して作り、ページは `select-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- 中身の無いAuto Layoutの枠は、高さをHUGにしても100のまま残る。チェックを置く場所は、選んでいないときも空けておくので、幅と高さを変数につないで決めた
- スロットの項目を増やしたときに高さが240で止まるように、`Select Popup` に `maxHeight` をつないだ。はみ出た分は切れる
- 2026-12-30に一覧の見た目を変え、`Select Item` に `State=Focused` を足した（36→48）。古いセットには `select-stage.js item` が足りない分だけを足す。文書ページは作り直さず、その場で直した

## AvatarページとAvatar Groupページ（2026-12-28承認）

どちらもテンプレートv3のページ（435:2、438:395）。変数とText Styleは足していない。設計は `docs/components/avatar.md`。

- 部品は `avatar-stage.js` に `photo`・`status`・`badge`・`avatar` を順に渡し、次に `avatar-group-stage.js` で作る。ページは `avatar-doc-stage.js` に `avatar` か `group` を渡して作る。流し直しと `--check` は、上のText Fieldと同じ
- 画像・文字・アイコンと印は、variantにせずブーリアンのプロパティにした。variantにすると200を大きく超えるため
- `Avatar Photo`・`Avatar Status`・`Avatar Icon Badge` はAvatarの中で使う部品。Avatarのページの Parts にある。見本の顔は絵で、実在の人の写真ではない
- 印のまわりの切り抜きは、明るさのマスク（`LUMINANCE`）で作った。白が見える所、黒が抜く所
- Figmaの癖: 全面を塗って中身を切り抜く（`clipsContent`）フレームがマスクを完全におおうと、マスクを飛ばして四角のまま描く。`Avatar Photo` の切り抜きを外し、絵を枠の中に収めて避けた

## TooltipページとDividerページ（2026-12-28承認）

どちらもテンプレートv3のページ（451:9691、451:9687）。変数とText Styleは足していない。設計は `docs/components/tooltip.md` と `divider.md`。

- 部品は `tooltip-stage.js` と `divider-stage.js`、ページは `tooltip-doc-stage.js` と `divider-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- Tooltipの `Label` は、高さをHUG、幅をFILLにした。箱の `maxWidth` だけでは、長い文字が折り返さずに伸びる
- Tooltipの角は円弧（`cornerSmoothing` 0）。高さ24の箱には、ほかの部品の角の形が入らない
- Dividerは部品そのものが線。塗りを色に、短い辺を `Border/Width/Default` につないだ。長さは置いた所でFillにする
- ページの前後を比べるときは、どちらも `figma.skipInvisibleInstanceChildren` に同じ値を入れて読む。はじめの値（true）のままだと、同じページでもインスタンスの中のノードの数が変わることがある（2026-12-28。仕組みは分かっていない）

## Segmented Controlページ（2026-12-28承認）

テンプレートv3のページ（468:9076）。変数とText Styleは足していない。設計は `docs/components/segmented-control.md`。

- 部品は `segmented-control-stage.js`（`item`、`control` の順）、ページは `segmented-control-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- 本体の `Item 1`〜`Item 4` は `Segmented Control Item` のインスタンスで、そのまま選んで文字・アイコン・選択を変えられる。3つ目と4つ目は `Show Item 3`・`Show Item 4` で出し入れする
- 項目のセットの地に溝の色を付けた。文字だけの項目を、置かれる所と同じ見え方で見るため。部品には入らない
- Figmaの癖: 隠れた層のプロパティは、`figma.skipInvisibleInstanceChildren` が真のままだと読めない。先に偽にする
- Figmaの癖: セットの中のvariantを `clone()` で増やすと、文字と出し入れのプロパティのつながり（`componentPropertyReferences`）が外れる。つなぎ直す
- Figmaの癖: 文書の見出しのプロパティを変える前に、`Noto Sans JP` を読み込む。読み込まないと、日本語の文字が消えて描かれる

## DialogページとDrawerページ（2026-12-29承認）

どちらもテンプレートv3のページ（489:1072、489:1320）。変数とText Styleは足していない。設計は `docs/components/dialog.md` と `drawer.md`。

- 部品は `dialog-stage.js` と `drawer-stage.js`、ページは `dialog-doc-stage.js` と `drawer-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ。2つに共通の作りは `figma/lib/overlay.js`
- 中身（`Content`）とボタン（`Actions`）はスロット。部品を外さずに入れ替えられ、部品を流し直しても残る
- ×は40のIcon Buttonを、大きさを変えずに `Header` へ直に置く。題名は `Title Area` に入れ、上下に6ずつ空けて×と同じ高さ40にする。アイコンの端が余白の端にそろう
- 題名を隠しても `Title Area` は残るので、×は右端のまま
- 部品のページの `Blanket` の余白が、画面の端との間（Drawerは8）
- Figmaの癖: 余白を変えて日本語の文字の幅が変わると、同じ呼び出しで `Noto Sans JP` を読み込んでいないかぎり、文字が消えて描かれる（`characters` は残る）

## Switchページ（2026-12-30承認）

テンプレートv3のページ（524:11620）。変数とText Styleは足していない。設計は `docs/components/switch.md`。

- 部品は `switch-stage.js`（`control`、`switch` の順）、ページは `switch-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- 溝と丸だけの部品（`Switch Control`）を、文字付きの `Switch` の中に置いた
- 丸の左右は、溝のAuto Layoutの寄せ（`primaryAxisAlignItems`）で決めた。座標で置いていない
- 名前の文字は、2つの大きさで1つのプロパティ（`Label`）につながっている。Text Styleを直すと両方に写るので、スクリプトは一度つなぎを外して直し、置いた先の文字を戻す
- Figmaの癖: `STRETCH` の輪を置いたあとに溝へ余白を付けると、溝がいったん高くなり、溝が戻っても輪だけ4px高いまま残る。余白のあとに輪の高さを決める（2026-12-30、コードとの比べで見つけた）

## Menuページ（2026-12-30承認）

テンプレートv3のページ（537:12390）。変数とText Styleは足していない。設計は `docs/components/menu.md`。

- 部品は `menu-stage.js` に `all`（か `item`・`label`・`divider`・`menu` を順に）を渡して作り、ページは `menu-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- `Menu` の中身（`Items`）はスロット。`Menu Item`・`Menu Group Label`・`Menu Divider` を、部品を外さずに足し引きできる
- 幅の下限160は `Dimension/Space/4000` につなぐ。上限の288は、同じ値の変数が無いので数のまま
- `Menu Item` の `Checked` を消しても、チェックの場所は残る。オンとオフで文字の折り返しが変わらない
- Figmaの癖: スロットを縦並びに変えると、高さが固定になる。あとから `HUG` に戻す

## Tabsページ（2026-12-30承認）

テンプレートv3のページ（545:404）。変数1つ（`Color/Background/Neutral/Selected`）を足した。Text Styleは足していない。設計は `docs/components/tabs.md`。

- 部品は `tabs-stage.js`（`tab`、`tabs` の順）、ページは `tabs-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- `Tabs` の中には `Tab` を6つ置き、3つ目からは `Show Tab 3`〜`Show Tab 6` で出す
- 幅いっぱい（`Width = Fill`）の見本は448。Largeの4つの見出しが折り返さずに入る幅

## Bannerページ（2026-12-30承認）

テンプレートv3のページ（553:13591）。変数もText Styleも足していない。設計は `docs/components/banner.md`。

- 部品は `banner-stage.js`、ページは `banner-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- ボタンの場所（`Actions`）はスロット。Wideは箱の右、Narrowは文の下にあり、どちらも `Show Actions` で出す
- ×の枠は幅24で、32のボタンが左右に4ずつはみ出す。絵の右端が、箱の右から16になる
- Figmaの癖: `Text` という名前の文字の層は、中身を入れると、層の名前が文そのものに変わる（既定の名前と同じため）。文の層は `Message` と名付ける
- 選択の変数3つ（`Color/Background/Selected`、`Color/Border/Selected`、`Border/Width/Selected`）の説明から「タブ」を外した。値は変えていない

## Toastページ（2026-12-30承認）

テンプレートv3のページ（561:14167）。変数もText Styleも足していない。設計は `docs/components/toast.md`。

- 部品は `toast-stage.js`、ページは `toast-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- `Type`（4）× `Described`（2）の8 variant。幅は400で固定
- `Loading` には、閉じるボタンも `Show Action` のボタンも無い

## Accordionページ（2026-12-31承認）

テンプレートv3のページ（569:14804）。変数もText Styleも足していない。設計は `docs/components/accordion.md`。

- 部品は `accordion-stage.js`（`item`、`accordion` の順。`all` で2つを続けて）、ページは `accordion-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- `Items`（項目を並べる場所）と `Content`（中身）はスロット。項目は複製して増やす
- 項目の線は行の上に重ねる（Absolute）。線の分だけ高さが56から増えないようにするため。先頭の項目だけ `Show Divider` を消す
- 矢印の地は32で、20 × 24の枠からはみ出す。絵の右端が、箱の右から20になる
- Figmaの癖: 文字の `maxWidth` は、置いた側では変えられない。長い `Value` は、幅を `Fill` にすると題名と半分ずつになる

## Tableページ（2026-12-31承認）

テンプレートv3のページ（583:15671）。変数もText Styleも足していない。Iconsページに `Arrow Up`（581:43）と `Arrow Down`（581:54）を足した。設計は `docs/components/table.md`。

- 部品は `table-stage.js`（`head`、`cell`、`row`、`bar`、`record`、`empty`、`table` の順）、ページは `table-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- `Cells`（マスを並べる場所）・`Rows`・`Fields`・`Actions`・`Content` はスロット。行もマスも複製して増やす
- 列の幅は、行ごとにマスの幅を変えてそろえる。Figmaには、行をまたいで列の幅を決める仕組みが無いため
- `Layout=Scroll` は、横に動かしたときの見本。題名の列だけを `Pinned` に置く
- Figmaの癖: 文字のレイヤーに `Text` という名前を付けると、中の文字が名前になり、流し直しのあとプロパティとのつながりが切れる

## Date Pickerページ（2026-12-31承認）

テンプレートv3のページ（592:17489）。変数もText Styleも足していない。設計は `docs/components/date-picker.md`。

- 部品は `date-picker-stage.js`（`day`、`month`、`heading`、`calendar`、`popup`、`picker` の順。`all` で続けて）、ページは `date-picker-doc-stage.js` で作る。流し直しと `--check` は、上のText Fieldと同じ
- 欄は `Text Field` の部品をそのまま使い、右の `After` に `Icon Button` を入れる。枠・エラー・必須を直すと、こちらにも届く
- 月ごとの並びは、`Calendar Day` を42個置き、`Number`（数字）と `Show Number`（月の外の空いたマス）で変える
- スマホの見本は、`Drawer` の `Content` に `Calendar` の `Size=Large` を入れたもの

## Date Range Pickerページ（2026-12-31承認）

テンプレートv3のページ（601:4532）。変数もText Styleも足していない。設計は `docs/components/date-range-picker.md`。

- 部品は `date-range-stage.js`（`rangeDay`、`calendarRange`、`footer`、`rangePopup`、`rangePicker` の順）、ページは `date-range-doc-stage.js range` で作る。流し直しと `--check` は、上のText Fieldと同じ
- 帯は、`Calendar Day` を入れた `Calendar Range Day` の後ろに、1日分ずつ置く。日と日の間を空けないので、つながって見える

## Appointment PickerページとDate Time Pickerページ（2026-12-31承認）

テンプレートv3のページ（602:44と602:9783）。変数もText Styleも足していない。設計は `docs/components/appointment-picker.md` と `date-time-picker.md`。

- 上のDate Range Pickerと同じ2つのスクリプトで作る。部品は `date-range-stage.js`（`slot`、`slots`、`apCalendar`、`apPopup`、`apPicker`、`dtPicker` の順）、ページは `date-range-doc-stage.js appointment,datetime`
- 予約のカレンダーは `Calendar`、下の帯は `Picker Footer` のインスタンス。日時の欄は `Date Picker` と `Select` のインスタンスを並べたもの。元を直すと、こちらにも届く

## Date Fieldページ（2027-01-01承認）

テンプレートv3のページ（616:970）。`Date Field` セット（616:4781、48 variant）を `node packages/ui/figma/date-field-stage.js` → `date-field-doc-stage.js` で生成する。変数もText Styleも足していない。設計は `docs/components/date-field.md`。

- 3つの欄は `Text Field` のインスタンス。元を直すと、こちらにも届く。流し直しと `--check` は、上のText Fieldと同じ
- variantの並びは `date-field-grid.js`。部品とページの両方が読む

## Cardページ（2026-12-30承認）

テンプレートv3のページ（516:18753）。`Card` セット（518:11320、16 variant）を `node packages/ui/figma/card-stage.js` → `card-doc-stage.js` で生成する。設計は `docs/components/card.md`。変数5つ（幕3つ、文字の影の層2つ）、Effect Style 1つ、Text Style 1つを足した。

- 値は `card-spec.js`。例の中身を入れる処理は `figma/lib/card-example.js`
- `Media`・`Content`・`Footer`・`Top` はスロット。部品を外さずに入れ替えられ、部品を流し直しても残る
- `Cover` だけは、中に `Surface` の枠を1つ持つ。角で切り抜く枠の外に、フォーカスの輪を出すため
- `Cover` の文字の枠は、Darkのモードに固定してある。ページがLightでも、中に入れたTagやボタンがDarkの色になる
- 幕は `Mask` と `Shade` の2枚。`Shade` の色を変数につなぎ、濃さの変わり方は `Mask` のグラデーションで作る。グラデーションの途中の透け具合は変数につなげない
- ぼかしは背景のぼかし（Progressive）1枚。コードは画像のコピー4枚で作る

## コンポーネントページのテンプレート v3（2026-10-23 承認）

1 ページ = 縦積みの文書フレーム 1 枚（幅 1360、padding `Space/1600`、節の間 `Space/2400`、Light モードを明示）。上から次の順に並べる。

- Header: `_Doc/Page Header`。System と Storybook の行、Title、2 行以内の Summary、Status バッジと Updated。
- Example: `_Doc/Section Head` の下に、Light と Dark のキャンバスを横に並べる。2 枚は同じ構成で、モードだけが違う。
- Components: セット本体を Grid に置く。上に State の Caption、左の余白に Variant 名（Caption Strong）と「Size · Shape」の Caption を付ける。
- Parts: 内部専用の部品があるときだけ置く。
- （案、2026-11-09、未承認）Code（code layer の実装）と Spec（`docs/components/<部品>.md` の写し）を足す。中身は下の「Code layers と Specs（2026-11-09 案）」。承認されるまで v3 は上の 4 節のまま。

部品は `node packages/ui/figma/doc-page-stage.js` で、ページは `node packages/ui/figma/{button,icon-button,spinner,focus-ring,tag,badge,link,text-field,text-area,checkbox,radio,avatar,tooltip,divider,segmented-control,dialog,drawer,switch,menu,tabs,banner}-doc-stage.js` で生成する（共通処理は `figma/lib/page.js`）。再生成すると、前のフレームは「(old)」に改名して左へ 9000 ずらす。Example の 1 件ごとに、別の部品（`set`、例: Spinner のページに置く Button）・寸法（`size`）・角丸（`radius`）を指定できる。`header.storybook` を省くと、Storybook の行を隠す（2026-11-12、DEV-24）。

v2（3 列・Banner・Chip）は承認されなかった。2026-11-12（DEV-24）に、使われていない旧部品 12 個を `_Archive` ページ（Internal の末尾）へ名前を変えずに移した。対象は `_Doc/Header (old)`（v1）、`_Doc/Header`（v2）、Section、Axis、Note、Table Row、Banner、Chip、Label、Swatch、Specimen、Bar。インスタンス 72 個は Button ページの「(old)」フレームの中だけにあり、移したあとも参照は切れていない（読み戻しで 0 件）。

2026-11-12 に本人の指示で、Button ページの (old) 10 個（124:472、124:247、128:392、128:400、128:474、128:497、136:692、136:710、136:718、157:609）を削除し、インスタンスが 0 になったのを数えてから `_Archive` の旧部品 12 個も削除した（DEV-397）。削除後、インスタンスの参照切れは Button 472・Spinner 33・Focus Ring 25 のすべてで 0、どのページにも名前に (old) を含むノードは無い。空になった `_Archive` ページは本人が消す（ページの削除は Agent に禁じられている）ので、本書ではページも無い前提で書く。今の Button ページには `Button`（198:722）、`Button Spec`（227:870）、`Code`（228:871）だけがあり、`_Doc` には v3 の 4 部品（Page Header / Section Head / Caption / Caption Strong）だけがある。`doc-stage.js blocks` を再実行すると旧部品が `_Doc` に作り直されるので、実行しない。

## Foundations ページのテンプレート（2026-11-12 承認、DEV-24）

コンポーネントページと同じ文書フレーム（幅は中身に合わせる、padding `Space/1600`、節の間 `Space/2400`、Light モードを明示）。上から次の順に並べる。

- Header: `_Doc/Page Header`。Storybook のストーリーが無いページでは Storybook の行を隠す。
- 節: `_Doc/Section Head` の下に、グループを `Space/1200` 間隔で縦に並べる。グループごとに、名前（Caption Strong）と補足（Caption）の下に見本を置く。

見本は、各ページの生成器（`icons-stage.js`・`packages/tokens/figma/palette-stage.js`）が作った枠から `node packages/ui/figma/foundation-doc-stage.js icons|palette` で移す（共通処理は `figma/lib/foundation.js`）。描き直さないので、部品と変数の束縛はそのまま残る。補足を省くと、元のラベルの 2 行目（色相角と作り方など）を使う。元の枠は「(old)」に改名して左へ 9000 ずらす（ラベルだけが残る）。Typography / Spacing & Layout / Elevation のページは、中身ができたときにこの形で作る。

## Code layers と Specs（2026-11-09 案）

PF-01 §8 の決定（2026-11-09）を Figma の部品ページに落とす案。テンプレートの変更は Figma を先に直して本人の承認を得てから文書とスクリプトを合わせるので、ここに書くのは **案** で、テンプレート v3 はまだ変えていない。

### テンプレート v3 に足す節（案）

- Code（Components の後）: `_Doc/Section Head` の下に、その部品の code layer を置く。中身は Storybook の同じ部品のストーリーで、Components の Grid と同じ variant・状態が見える並びにする。Light と Dark は Example と同じく横に 2 枚並べる。code layer の中で実装を直さない（正本は `packages/ui`）
- Spec（ページの最後）: `docs/components/<部品>.md` の写しを、埋め込みの Spec 1 つとして置く。タイトルは `<部品名> Spec`（例: `Button Spec`）。冒頭に「この Spec は repo の写し。直すときは repo を直す」と正本の GitHub のリンクを書く

節の位置・大きさ・Light/Dark の並べ方は、Figma で 1 部品（Button）を試してから決める。

### Button での試し（2026-11-12、DEV-339）

テンプレート v3 の文書フレーム `Button`（198:722、x 0〜1360）は変えず、その右隣に試しの 2 つを置いた。テンプレートに節として足すかは、これを見て本人が Figma 先行で決める。

| 置いたもの | ID | 位置・大きさ | 結果 |
|---|---|---|---|
| Spec `Button Spec` | 227:870 | x 1760 y 0、850 × 1100 | `button.md` の写しを `createOnCanvasAsync` で作成。`getContent` の本文は末尾の改行を除いて手元と一致 |
| code layer `Code` | 228:871 | x 1760 y 1200、1512 × 982 | MCP の `send_code_to_figma` で import。本人が Play を押して Storybook の表示を確かめた |

分かったこと:

- `getContent` は末尾の改行を落とす。`title` はノード名（`Button Spec`）ではなく `Document` を返す
- code layer の型は `CODE_INSTANCE`。塗りも変数の束縛も持たないので、Figma variables はつなげない。トークンは repo の CSS 変数（`--ac-*`）として中に入る。Plugin API に作る関数は無く、移動だけできる
- import は数十秒で終わった（ヘルプの「10 分以上」より短い）。プレビューは Play を押すまで始まらず、押す前のスクリーンショットは空だった。MCP には Play の操作が無い
- Dev Mode での見え方と、import・Spec の書き込み・プレビューのクレジット消費は未確認（PF-01 §8）

### code layer の import（2026-11-12 の試しで直した手順）

MCP の import は URL の clone ではない。手元のプロジェクトを圧縮してアップロードし、Figma が `.figma/make/` のスクリプトで install と dev を動かす。

1. `whoami` で、hicard のプランが Full seat で `code_layers_enabled: true` であることを確かめる
2. `send_code_to_figma` を `fileKey` と部品ページの `pageId` だけで呼び、アップロードの手順（圧縮ファイルの置き場所・送信のコマンド・1 時間の期限）を受け取る
3. repo の写しを作る（`git archive HEAD`）。Figma は名前が `node_modules` `dist` `build` などのフォルダを受け付けないので、写しではそれらを外す。シンボリックリンクも受け付けないので、あれば外す（2026-12-24 の時点では、git に入っているリンクは無い）
4. 写しの根に `.figma/make/` の 4 つを置き、実行権限を付ける（下の「スクリプトの案」）。手元で install を動かし、dev が `GET /` に 200 を返すことを確かめてから圧縮する
5. 返ってきたコマンドで送信し、成功してから `send_code_to_figma` を返ってきた引数のまま呼ぶ。できた code layer を Plugin API で置き場所へ動かす
6. Play を押して表示を確かめる。動かなければ、Figma Make の agent に直させず（クレジットを消費する）、止めて原因を repo 側で調べる

続けて使うときに repo 側で要る対応（案。リポジトリの構成と設定を変えるので main タブで決める）:

- `packages/tokens/build`（Style Dictionary の処理本体）の名前が Figma の除外リストに当たる。試しでは写しの中だけで `sd-build` に改名し、`package.json` の scripts と exports、`figma/palette-stage.js` の import を合わせて通した。改名するか、毎回写しで直すかを決める
- `.figma/make/` を repo に置くか、毎回写しに足すか

スクリプトの案（試しで使ったもの。install は `npm ci` のあとに `npm run build -w @aristocraft/tokens` でトークンを作り直す。dev は `packages/ui` で `storybook dev --port "$PORT" --host "${FIGMA_DEV_SERVER_HOST:-0.0.0.0}" --exact-port --ci --no-open` を `exec` で起動する。deploy-preview と deploy は `storybook build --output-dir storybook-static` のあとに `figma make deploy-preview` / `figma make deploy` に `--build-dir packages/ui/storybook-static` を渡す）

### Spec の同期手順（docs/components/*.md → Spec）

向きは repo → Figma の一方向。Figma の Spec を直接直さない。figma-spec スキル（Figma 公式プラグイン）を読み込んでから `use_figma` で行う。

1. `whoami` を呼び、hicard のプラン（この Figma ファイルの持ち主、Professional）で `specs_enabled: true` を確かめる。`whoami` はファイルの持ち主のプランを教えないので、プランが分からなければ本人に聞く。false または無ければ止める
2. 写す Markdown を作る。相対リンク（`../pf-10-figma.md` など）は GitHub の permalink（`https://github.com/kouichiishikawa/aristocraft-design-system/blob/<commit>/docs/...`）に直す（スキルの規則: 共有する Spec に手元のパスや localhost を書かない）。先頭は `# <部品名>` の H1 のままにし、その下に正本のリンクと「この Spec は写し」の 1 行を足す
3. 部品ページで `SPEC_BLOCK`（`specBlockType === "DOCUMENT"`）をタイトルで探す。無ければ `figma.spec.createOnCanvasAsync({ title, content })` で作る
4. 有れば、先に `figma.spec.getContent` で本文を読み、`[comment:<uuid>]` の印が付いたコメントがあれば内容を Linear の issue に移す（本文を置き換えるとコメントが外れる）。そのあと `figma.spec.setContent` で本文を丸ごと置き換える。写しなので Figma 側の差分は残さない
5. `figma.spec.getContent` で読み直し、手元の Markdown と比べる。一致の基準は「両側の末尾の空白を除いた（`trimEnd`）本文が文字単位で同じ」（2026-11-12、Button で決定）。`getContent` は末尾の改行を落とすが、表・コード・強調・リンクは書いたとおりに返った（`button.md` で 6,592 文字、両側のハッシュが同じ）。2026-12-25の時点では、`getContent` が `_` を `\_` に、空のセル `| |` を `|   |` に変えて返す。この2つは元の形に戻してから比べる。大きいので本文を会話に出さず、`use_figma` の中と手元で同じハッシュ（FNV-1a）を取って比べてよい
6. 1 回の `use_figma` のコードは 50,000 文字まで。部品の文書は 10 KB 前後（`button.md` 約 9.4 KB）なので 1 回で足りる

同期の時機: `docs/components/<部品>.md` を変えた PR をマージしたあと。§6 の完成条件（PF-01）を確かめるときに、全部品の Spec をもう一度比べる。

## 残り（PF-10 のもう半分）

主要部品の一覧・variant / 状態 / レスポンシブの共通規則・Figma の既存部品との対応表は [docs/components/README.md](components/README.md)、部品ごとの案は [docs/components/proposals.md](components/proposals.md)（DEV-129、2026-10-24 の案）。
