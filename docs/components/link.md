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
- **下線**: 太さ1px、文字から0.2em。hoverでも太さは変えない。矢印の下には引かない
- **矢印**: 文字と同じ大きさ（1em）。文字との間はspace.100 = 4。矢印だけが次の行に落ちることは無い
- **フォーカスのリング**: 2px空けて2px（[focus-ring.md](focus-ring.md)）。リンクの角丸はradius.050 = 2。改行したリンクでは、行ごとに囲む
- **押せる範囲**: `standalone` は、小さい文字でも高さ24px以上。`default` は文の行のまま（WCAG 2.5.8の「文中」の例外）。`subtle` を並べるときは、置く側で間隔を取る
- **動き**: 文字の色だけを、motion.duration.vivace（100ms）で変える

hoverの前後で、文字の位置と行の高さは変わらない。

## Figmaとの違い

Figmaの下線は、和文と英数字が混ざると約1px段差が出る。Figmaの自動の下線が、書体ごとに位置を決めるため。直すにはText Styleの変更が要るので、直さないと決めた（2026-12-25、本人）。コードの下線はまっすぐつながる。

## Figmaの生成

1. `node packages/ui/figma/link-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/link-doc-stage.js` の出力を `use_figma` に渡す（ページ）
