# アイコンの方針（2026-09-29）

## 決定

| 項目 | 決定 |
|---|---|
| 基本セット | **Lucide**（`lucide-react` 1.48、ISC）。24px グリッド、2px ストローク、丸端 |
| アニメーション | **animateicons.in の Lucide 版**（`@animateicons/react`、MIT、Motion で動く。Lucide 全体ではなく 669 個の部分集合）を、動きが必要な部品にだけ個別採用する。採用したものは `packages/ui/icons.json` の `animated` に理由つきで列挙 |
| ローディング | アイコンではなく **Spinner 部品**（loading-ui の dots-ring、`docs/components/spinner.md`、2026-10-05）。`loader-circle` はアイコンとして残すが Button の loading には使わない |
| ブランドロゴ | **Simple Icons**（`simple-icons` 16.33、CC0）。Lucide はブランドロゴを持たない方針を明文化している。CC0 はコードに対してで、各社の商標ガイドラインは別（`guidelines` フィールドを確認）。**例外: LinkedIn** は Simple Icons から削除済み（本家の要請）で公式配布は PNG のみのため、Font Awesome Free 6 の `linkedin`（CC BY 4.0）を `packages/ui/icons/brand/linkedin.json` に置いて使う |
| サイズ | `dimension.size` の 300 / 400 / 500 / 600 / 800 / 1200 = 12 / 16 / 20 / 24 / 32 / 48px（`xs` / `sm` / `md` / `lg` / `xl` / `xxl`、既定 lg = 24。2026-12-25に20を足し、24から上の名前を1つずつ上げた）。ストローク幅は Lucide 既定どおりサイズに比例して縮む。**ブランドロゴは 24 の枠に対して 20/24**（viewBox `-2.4 -2.4 28.8 28.8`）で描き、線画の Lucide と光学的に揃える |
| 色 | `currentColor`。親の `color` を `--ac-color-icon-*` で指定する。Figma は `color/icon/default` に束縛 |
| 採用一覧 | `packages/ui/icons.json` が正本。コードと Figma の両方をここから生成する |

## コード

```tsx
import { ArrowRight } from 'lucide-react';
import { BrandIcon, Icon } from '@aristocraft/ui';

<Icon icon={ArrowRight} size="lg" />              // 装飾（aria-hidden）
<Icon icon={Mail} size="xl" label="メール" />      // 意味がある（role="img"）
<BrandIcon brand="github" />                       // ロゴ。label 既定はブランド名
```

- `Icon` は `lucide-react` の任意のアイコンを受ける（採用一覧外も動くが、Figma に無いものは使わない）
- story `Components/Icon/Gallery` が採用一覧の全アイコンを描き、`lucide-react` に存在しない名前があれば失敗する
- story `Components/Icon/Gallery Extra Small` が、採用一覧の全アイコンを12pxで名前と並べる。12pxは、Badgeと小さいTag（`sm`）で使う大きさ

## 12pxで潰れるもの・見分けにくいもの（2027-01-02）

採用一覧の83個（Lucide 73、ブランド10）を、Chromiumの倍率1と2で12pxに描き、実際のピクセルを拡大して見た。倍率2ではLucideは全部読める。潰れるのは、ほとんどが倍率1。**差し替えはまだ決めていない。**下の「代わりの案」は候補。

![83個を12pxで描いて拡大したもの](icons/12px-all.png)

潰れる理由は2つある。

- **線の間が1px以下になる**: 12pxでは、24のグリッドの長さが半分になる。線の中心どうしが4離れていると、間は (4 − 2) ÷ 2 = 1px
- **線がピクセルの境目に乗る**: 縦横の線の中心が24のグリッドで偶数にあると、倍率1では1pxの線が2つのピクセルに半分ずつ分かれ、薄い2pxの線になる。奇数なら1つのピクセルに収まる

2つが重なると、線の間が消える。線が薄くなるだけで形が読めるもの（`plus`、`minus`、矢印、`copy`、`mail` など）は、下の表に入れていない。間の数字は12pxでの実測。

### 何の絵か分かりにくいもの

| アイコン | 起きること（倍率1） | 代わりの案 |
|---|---|---|
| `pause` | 2本の棒の間が1pxで、境目に乗る。間が灰色で埋まり、1つの箱に見える | 2本の線で自分で描く（試作 `pause-trial`。線の中心がx=9と15、間は2px）。Lucideの `circle-pause` と `square-pause` も、同じように埋まる |
| `layout-grid` | 4つの四角の間が1pxで、境目に乗る。市松模様に見える | `grid-2x2` |
| `quote` | 2つの引用符の間が1pxで、境目に乗る。1つのかたまりに見える | `text-quote` |
| `settings` | 歯車の谷と中の丸の間が約1px。花に見える | `settings-2` |
| `layers` | 3枚の間が約1.4pxで、斜めの線がにじむ。網目に見える | `layers-2`（2枚。間は約1.7pxと2.8px） |
| `funnel` | 首の2本の線の間が1pxで、境目に乗る。首が塗りつぶされる | `list-filter` |
| `sparkles` | 左下の丸の穴が1px、右上の十字は全体で3px。点が3つあるように見える | `sparkle`（星1つ。倍率1ではまだにじむ） |
| `bot` | アンテナと頭の間が1pxで、境目に乗る。丸いかたまりに見える | Lucideに良い代わりは無い（`bot-message-square` と `cpu` も潰れる）。16pxで使うか、文字だけにする |
| `briefcase` | 持ち手と本体の間が1px。縦の線4本も全部境目に乗り、しま模様に見える | 良い代わりは無い（`briefcase-business` も潰れる）。16pxで使うか、文字だけにする |
| `languages` | 「A」の中の三角は、一番広い所で約1.3px。「文」の線も斜めににじむ | 良い代わりは無い。16pxで使うか、文字だけにする |
| `palette` | 絵の具の点が直径1.5px。薄い汚れに見える | 良い代わりは無い（`brush` と `paintbrush` もにじむ）。16pxで使うか、文字だけにする |
| `globe` | 横の線と中の縦の線2本が境目に乗り、格子に見える（間は2〜3pxあり、丸い形は残る） | 良い代わりは無い（`earth` もにじむ）。16pxで使うか、文字だけにする |

### ほかのアイコンと見分けにくいもの

Lucideの73個を2つずつ重ね（2628組）、違いの割合も計算した（0 = 同じ絵）。

| 組 | 起きること | 代わりの案 |
|---|---|---|
| `info` と `circle-alert` | 2628組で一番似ている（倍率1で0.04、倍率2で0.03）。丸の中の点が上か下かだけの違いで、線と点の間は1px。倍率1ではどちらも薄い縦の棒になる | 片方を、採用済みの別の形にする。エラーは `circle-x`、注意は `triangle-alert`。Badgeのstory `With Icons` は、今この2つを並べている |
| `circle-alert` と `clock` | 2番目に似ている（どちらの倍率でも0.06）。倍率1では、針も「!」も丸の中の薄い棒になる | 同じ。`circle-alert` を `circle-x` か `triangle-alert` にする |
| `volume-2` と `volume-x` | 違いは右側だけ（0.17）。×は幅が約3.5pxしか無く、潰れる | 音ありは `volume-1`、消音は斜線の入る `volume-off` |
| `menu` と `list` | 違いは左の点だけ（0.15） | 同じ場所に並べない |
| `download` と `upload` | 違いは矢印の向きだけ（0.17） | 同じ場所に並べるときは、文字を付ける |

![今のアイコンと代わりの案](icons/12px-candidates.png)

### ブランド

TagとBadgeの `iconBefore` はLucideの形だけを受けるので、今の部品で12pxのロゴは出ない。形は商標なので描き替えず、代わりの案は「16px以上で使う」。

| ロゴ | 起きること |
|---|---|
| `soundcloud` | 波の線が約0.4px、間が約0.3px。倍率2でもにじむ |
| `spotify` | 3本の波が0.6〜0.9px。倍率1では灰色の帯になる |
| `applemusic` | 音符の棒が0.4px。倍率1では形が分からない |
| `youtube` | 再生の三角が幅約2.6px。倍率1では四角い穴に見える |
| `instagram`、`x` | 線が約0.8〜0.9pxで薄いが、形は読める |

## Figma（Icons ページ）

| 要素 | 内容 |
|---|---|
| `Icon/<Name>` × 73 | Lucide の SVG から生成した 24×24 のコンポーネント。ストロークは**アウトライン化して 1 つの塗りベクター `glyph`** にし（Figma のストロークは縮小しても線幅が変わらないため）、塗りを `color/icon/default` に束縛。制約は Scale なのでどのサイズでも線幅が比例する |
| `Brand/<Name>` × 10 | Simple Icons（LinkedIn は Font Awesome）。glyph は 20/24 に縮めて中央配置、塗りを `color/icon/default` に束縛。description にブランド色の hex と出典 |
| `Icon`（コンポーネントセット） | variant `Size` = Extra Small 12 / Small 16 / Medium 20 / Large 24 / Extra Large 32 / Extra Extra Large 48。幅高さは `Dimension/Size/300 / 400 / 500 / 600 / 800 / 1200` に束縛。`Glyph` は instance swap（候補 = Icon/* と Brand/*） |

使い方: `Icon` を置いて Size を選び、`Glyph` で差し替える。色は Glyph 内のベクターの束縛を `Color/Icon/*` の別変数に変える。名前は Figma が Title Case、コードとトークンは小文字（`docs/pf-10-figma.md` の規則）。

ページは 1 つの auto-layout フレーム `Library`（見出し → Icon component と Preview → icons.json のグループごとのセクション → brand）。各セルは主コンポーネントと名前ラベル（`font/label/mono/xs`）。レイアウトは `figma/icons-stage.js` とは別に手で組んだので、アイコンを追加したら該当グループのグリッドへ入れる。2026-11-12（DEV-24）から、ページは Foundations のテンプレートの文書フレーム `Icons` で、グリッドは `Icons > Glyphs > Groups > <グループ>` の中にある（`Library` は `Library (old)` に退避したあと、2026-11-12 に削除した。docs/pf-10-figma.md）。

## 追加・更新の手順

1. `packages/ui/icons.json` に名前を足す（Lucide は kebab-case、ブランドは Simple Icons の slug）
2. `npm test -w @aristocraft/ui`（Gallery story が存在を検証）
3. Figma: `node packages/ui/figma/icons-stage.js icons 1/2` `2/2` `brand` の出力を `use_figma` に貼る。既存は名前で飛ばし、新規だけ作る。`Icon` セットの候補一覧は `wrapper` を作り直すか、Figma 上で preferred values に追加する
4. Lucide を更新したら `lucide-react` と `lucide-static` を同じ版に揃える

## 無いアイコンを自分で描くとき

採用一覧に無く、Lucideにも合うものが無いときだけ描く。描く道具は問わない。手で描いても、ツールで作っても、次の条件を全部満たしてから使う。ブランドのロゴは描かない（公式の形を使う）。

1〜6は[Lucideの描き方](https://lucide.dev/guide/design/icon-design-guide)と同じ。並べたときにそろうようにするため。7は12pxのために足した条件。

| # | 条件 | 値 |
|---|---|---|
| 1 | 大きさ | 24×24のviewBoxに1つだけ描く。ほかの大きさは、この1つを縮めたり広げたりして出す。サイズ別の絵は作らない |
| 2 | 余白 | 線の外側から枠の端まで、最低1。線の中心は2〜22の間に置く |
| 3 | 線の太さ | 2で統一する。線の中心をパスに合わせる。細い線や塗りを混ぜない（点は、線と同じ太さの丸か、少し大きい丸）。太さは大きさに比例する（12pxで1px、16pxで約1.3px、24pxで2px） |
| 4 | 端と角 | 端は丸（`stroke-linecap="round"`）、つなぎ目も丸（`stroke-linejoin="round"`）。四角の角丸は、辺が8以上なら半径2、8より小さければ1。3本以上が集まる角は丸めない |
| 5 | 線の間 | 見えるすき間を最低2（線の中心どうしで4）。囲まれた穴も同じ |
| 6 | 重さと中心 | `circle` や `square` と並べて、濃さと大きさがそろって見える。左右で形の違うものは、数字の中心ではなく、見た目の中心に合わせる |
| 7 | 12pxのための置き方 | 縦横の線は、中心をできるだけ奇数の座標に置く。中央（12）を通る線など、偶数にしか置けない線のとなりは、見えるすき間を4（中心どうしで6）以上にする。足りなければ、線を減らす |

色は `currentColor` だけにする。

### 確認

1. 12・16・20・24・32・48pxで、採用済みのアイコンと並べて見る
2. 12pxは、倍率1と2の両方で撮り、拡大して見る。名前を隠しても何の絵か分かること。線の間が消えていないこと
3. Badgeに入れて、文字のとなりで見る
4. 似た形が採用一覧にあれば、12pxで並べて見分けられること

12pxだけ通らないときは、線を減らして描き直す。それでも通らなければ、16px以上で使うと一覧に書く。

### 置く場所

1. 形は `packages/ui/icons/custom/<name>.json` に置く（LinkedInの `icons/brand/linkedin.json` と同じ考え方）。名前はkebab-caseで、Lucideにある名前は使わない。中身は `name`、`source`（誰が何で描いたか、ライセンス）、`iconNode`（`[["path", { "d": "M9 5v14", "key": "a" }], …]`）
2. コードでは、`lucide-react` の `createLucideIcon(name, iconNode)` で部品にする。線の太さや端はLucideと同じになり、`Icon`、`Tag`、`Badge` にそのまま渡せる
3. `packages/ui/icons.json` に名前を足す。`lucide` の中には入れず、`custom` を新しく作る

`custom` を読む仕組みはまだ無い。最初の1つを足すときに、storyの2つのGallery、`packages/a2ui/src/icons.ts` とその試験、Figmaの `icons-stage.js` を、`custom` も読むように直す。

## 使わないもの

- Lucide の Figma プラグイン・コミュニティファイル: 公式は存在せず、サードパーティ製。生成スクリプトで足りる
- `@lucide/lab`: 実験的セット。必要が出たら個別に検討
