# Link（2026-12-25承認）

別のページや外のサイトへ移るためのテキストリンク。操作のきっかけ（送信、開閉など）には [Button](button.md) を使う。

Figma: `Link` ページの `Link` セット（344:183、13 variant）。コード: `packages/ui/src/components/Link/`。

## 使い方

```tsx
import { Link } from '@aristocraft/ui';

<p>色の決め方は<Link href="/notes/color">配色の記事</Link>にまとめました。</p>
<Link variant="subtle" href="/about">About</Link>
<Link variant="standalone" href="/works/a">制作の過程を読む</Link>
<Link external externalLabel="（新しいタブで開く）" href="https://www.w3.org/TR/WCAG22/">WCAG 2.2</Link>
<Link render={<NextLink href="/works" />}>Works</Link>
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `variant` | `default`、`subtle`、`standalone` | `default` | 置く場所で選ぶ（下） |
| `external` | `true`、`false` | `false` | 外のサイトを新しいタブで開く。斜めの矢印、`target="_blank"`、`rel="noopener noreferrer"` が付く |
| `externalLabel` | 文字列 | `(opens in a new tab)` | `external` のときに、文字の後ろで読み上げる。画面には出ない。日本語の画面では日本語で渡す |
| `render` | 要素、関数 | `<a>` | Next.jsの `<Link>` などに差し替える |

ほかの属性と `className` と `ref` は `<a>` に付く。渡した `target` と `rel` は、`external` の値より優先される。

## 種類と色

| variant | 置く場所 | ふだん | hoverと押している間 |
|---|---|---|---|
| `default` | 本文の途中 | link.default、下線あり | link.hovered、下線はそのまま |
| `subtle` | フッター、日付のまわり | text.subtle、下線なし | text.default、下線が出る |
| `standalone` | 段落の外に1つだけ（「制作の過程を読む」） | link.default、下線なし、後ろに右の矢印 | link.hovered、下線が出る。矢印は動かない |

- 訪問済みの色（link.visited）は `default` だけが持つ。訪問済みでも、乗せている間はlink.hovered
- `subtle` と `standalone` は下線が無いので、文の途中では使わない。色だけではリンクと分からない
- `external` の矢印は、`standalone` では右の矢印と入れ替わる
- 無効の状態は無い。移れないときは、リンクではなく文字にする

### 使ってはいけない面

次の2つの組み合わせは、コントラストが4.5に届かない。この面では `subtle` を使う（2026-12-25に本人が決定。色のトークンはDEV-1207で見直す）。

| 面 | 足りない色 | 比 |
|---|---|---|
| Lightのelevation.surface.sunken | link.default（`default` と `standalone`） | 4.48 |
| Darkのelevation.surface.overlay | link.visited（`default`） | 4.10 |

ほかの面と状態は、LightとDarkの全部で4.5以上。

## 寸法

- **文字**: 大きさも太さも持たず、まわりの文字に合わせる。Figmaの部品はlabel.lg（16px、Medium）で描いてある
- **下線**: gやyの足をよける、端の丸い線（下の「下線」）。hoverでも太さは変えない。矢印の下には引かない
- **矢印**: 文字と同じ大きさ（1em）。文字との間はspace.100 = 4。矢印だけが次の行に落ちることは無い
- **フォーカスのリング**: 2px空けて2px（[focus-ring.md](focus-ring.md)）。リンクの角丸はradius.050 = 2。改行したリンクでは、行ごとに囲む
- **押せる範囲**: `standalone` は、小さい文字でも高さ24px以上。`default` は文の行のまま（WCAG 2.5.8の「文中」の例外）。`subtle` を並べるときは、置く側で間隔を取る
- **動き**: 文字の色を、motion.duration.vivace（100ms）で変える。ポインタで指したときは、下線をもう一度書く（下の「下線」）

hoverの前後で、文字の位置と行の高さは変わらない。

## 下線

2026-12-29に本人が決めた形。`underline.ts` が線の場所を計算し、`pen.ts` が描く。

- **太さ**: その書体の「–」の太さを、画面の点に合わせて丸めたもの。16pxで1.5px、40pxで4px（2倍の画面）。点2つ分より細くしない
- **足との間**: 太さの1.1倍。点に合わせて丸めるので、小さい文字では少し変わる
- **短い線**: 太さの3倍より短いものは引かない（yとpの間など）
- **足が続く語と、短い語**（jpg、iなど）: 線がほとんど残らないときは、足の下にまっすぐ引く。改行で短くなった行も同じ
- **日本語**: 英語と同じ高さに、まっすぐ引く。「（」のように線に触れる字があるときだけ、触れない所まで下げる
- **色**: 文字と同じ（`currentColor`）。訪問済みの色も同じになる

### ブラウザの下線に戻るとき

JavaScriptが動く前と使えないとき、印刷、強制カラー（Forced Colors）では、ブラウザの下線（太さ1px、文字から0.2em）が出る。アラビア文字やインドの文字のように字がつながる文字と、縦書きも同じ。2つの線が重なって出ることは無い。

### 動き

ポインタで指したときだけ、線をもう一度書く。motion.duration.andante（400ms）とmotion.easing.inOut.bold。`default` は、すき間が線の上を左から右へ通り、その後ろに新しい線が続く。`subtle` と `standalone` は、出てくる線を左から書く。

- キーボードで選んだとき、押したとき、タッチ、`prefers-reduced-motion` では動かさない
- 途中で離れても、線は最後まで書かれる
- 動かすのはsvgの線の形で、[動きの決まり](../pf-08-motion-state.md)の「transformとopacityだけ」の例外。線は切れ切れで何行にもなるので、transformでは書けない。まわりの配置は計算し直さない

### 描き直すとき

文字、幅、文字の大きさ、画面の倍率が変わったときと、書体が届いたとき。何も変わらない間は、何も計算しない。文字の太さだけを、リンクを囲むブロックより外で変えたときは描き直さない。外側の箱を `transform` で拡大しながら出すときも、終わったあとは描き直さないので、線が上下に0.6pxほどずれて残ることがある（2026-12-29に測った。今の部品では起きない）。

## Figmaとの違い

Figmaの部品は、普通の下線のまま。Figmaの下線の設定では、端の丸さと足との間を決められないため（2026-12-29、本人が承認）。コードの線の形は、FigmaのLinkのページの「Underline」に、見本の絵で置いてある。

Figmaの下線は、和文と英数字が混ざると約1px段差が出る。Figmaの自動の下線が、書体ごとに位置を決めるため。直すにはText Styleの変更が要るので、直さないと決めた（2026-12-25、本人）。コードの下線はまっすぐつながる。

## Figmaの生成

1. `node packages/ui/figma/link-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/link-doc-stage.js` の出力を `use_figma` に渡す（ページ。見本の絵の形は `link-underline.json`）

流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。文字の色やText Styleを直すときだけ、`Label` プロパティを作り直す（使っている側の文字は、控えておいて戻す）。
