# Tag（2026-12-24承認）

作品の分野や記事のカテゴリを示す部品。色は分類を見分けるために使い、意味は持たせない。状態には [Badge](badge.md) を使う。選んで絞り込む機能は持たない（必要になったらChipとして作る）。

Figma: `Tag` ページの `Tag` セット（335:888、78 variant）。コード: `packages/ui/src/components/Tag/`。

## 使い方

```tsx
import { Tag } from '@aristocraft/ui';

<Tag color="teal">Branding</Tag>
<Tag href="/works/music" iconBefore={Music}>Music</Tag>
<Tag onRemove={() => remove('music')} removeLabel="「音楽」を外す">音楽</Tag>
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `children` | 文字列 | 必須 | ×の読み上げの名前にも使うので、文字列だけを受ける |
| `color` | `neutral`、`blue`、`sky`、`cyan`、`teal`、`green`、`lime`、`amber`、`orange`、`red`、`pink`、`purple`、`violet` | `neutral` | |
| `size` | `sm`、`md` | `md` | |
| `iconBefore` | Lucideのアイコン | なし | 飾り。読み上げない |
| `href` | 文字列 | なし | あるとリンクになる |
| `onRemove` | 関数 | なし | あると×ボタンが出る |
| `removeLabel` | 文字列 | `Remove <children>` | ×の読み上げの名前。日本語の画面では、何を消すかを入れて渡す |

ほかの属性と `className` は、外側の `<span>` に付く。

## 寸法

| size | 高さ | 文字の側の余白 | アイコンと×の側の余白 | 文字 | アイコンと× |
|---|---|---|---|---|---|
| `sm` | size.600 = 24 | space.300 = 12 | space.200 = 8 | label.sm | 12 |
| `md` | size.800 = 32 | space.400 = 16 | space.300 = 12 | label.md | 16 |

角丸はradius.full。枠は無い。アイコンと文字の間隔はspace.100 = 4。

丸い端では文字が端に近く見えるので、文字が端に来る側だけ余白を1段広くした（2027-01-02、DEV-1402）。作り方は [Buttonの丸い形](button.md#丸い形の余白2027-01-02dev-1402) と同じで、Figmaでは `Icon Before Slot` と `Remove Slot` の枠を使う。

### 長い文字（2026-12-28）

文字は折り返さず、いつも1行。入りきらないときは、末尾を「…」で省略する。読み上げは全文のまま。

**省略された続きは画面では読めないので、短い文字にする。**幅320pxの画面（左右の余白16px）では、日本語で `md` が18文字、`sm` が21文字まで入る。×つきなら17文字と20文字（アイコンなし。2027-01-02に測った）。

## 色

| color | 面 | hoverの面 | 文字とアイコン |
|---|---|---|---|
| `neutral` | background.neutral.default.hovered | background.neutral.default.pressed | text.default |
| ほかの12色 | background.accent.<色>.default | background.accent.<色>.default.hovered | text.accent.<色>.bold |

- **neutralの面を1段濃くした理由**: background.neutral.defaultは、Darkの背景との比が1.06で、面がほとんど見えなかった。1段濃くすると、Lightが1.27、Darkが1.2になる（2026-12-24に本人が決定）
- 文字と面のコントラストは、LightとDarkの全部の色と状態で4.5以上。最低は5.05（greenのhover）

## 状態

hoverとfocusは、`href` があるときだけ付く。

- 色は100msで変わる（[pf-08-motion-state.md](../pf-08-motion-state.md) のtransition.feedback）。押しても縮まない（Tagにも縮みを使うかは未決）
- 押している間は、hoverと同じ面にする。`.pressed` の面では、文字のコントラストが最低3.4まで下がるため
- focusのリングはTag全体を囲む（[focus-ring.md](focus-ring.md)）
- ×のリングは、×のアイコンのすぐ外に描く（すき間0）。外径は `sm` が16、`md` が20で、文字との間は2px空く
  - リングの決まりは「2px空ける」だが、ここだけ例外にした（2026-12-24に本人が決定）。×と文字の間は4pxなので、2px空けるとリングの外側が文字に届くため
  - 押せる範囲（下の「アクセシビリティ」）は、リングより広い
- ×のhoverの見た目は無い（Figmaで決めていない）

## アクセシビリティ

- ×は独立した `<button>`。`href` と一緒に使っても、リンクの中には入らない
- ×の押せる範囲は、`sm` が24 × 24px、`md` が32 × 32px
- 消したあとのフォーカスの移動先は、使う側が決める
- forced-colorsでは面が消えるので、1pxの輪郭を描く

## Figmaの生成

1. `node packages/ui/figma/tag-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/tag-doc-stage.js` の出力を `use_figma` に渡す（ページ）

- セットがすでにあれば、作り直さずにその場で直す。idと、使っている側で変えた文字・アイコン・表示の切り替えは残る。`(old)` の付いた名前の探し方、止まる条件、`Label` プロパティを作り直す条件は [Badgeと同じ](badge.md#figmaの生成)
- 枠の無い前の形のセットに流すと、アイコンと×を枠に入れる。アイコンと×のidは変わらない
- 中で使うIcon・アイコン・Focus Ringも、名前に `(old)` が付いていても見つける
- 2は、ページがまだ無いときと、variantの数や並びが変わったときに流す。前のフレームは「(old)」に名前を変えて残る

×にフォーカスした見本は、variantではなく、作例の最後の行に置いた。今あるページにこの行だけを足すときは `--remove-focus` を付ける。
