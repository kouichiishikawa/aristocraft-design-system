# BadgeとBadge Count（2026-12-24承認）

- **Badge**: 公開中や失敗などの状態を示す。押せない。色だけに頼らず、必ず文字を入れる
- **Badge Count**: 未読数などの件数を示す。押せない

分類には [Tag](tag.md) を使う。

Figma: `Badge` ページの `Badge` セット（335:1010、20 variant）と `Badge Count`（335:1011）。コード: `packages/ui/src/components/Badge/`。

## Badge

```tsx
import { Badge } from '@aristocraft/ui';

<Badge status="success">Published</Badge>
<Badge status="error" emphasis="bold" iconBefore={CircleAlert}>Failed</Badge>
```

| prop | 値 | 既定 |
|---|---|---|
| `children` | 状態を表す文字 | 必須 |
| `status` | `neutral`、`success`、`warning`、`error`、`info` | `neutral` |
| `emphasis` | `subtle`、`bold` | `subtle` |
| `size` | `sm`、`md` | `md` |
| `iconBefore` | Lucideのアイコン（12px、飾り） | なし |

| size | 高さ | 左右の余白 | 文字 |
|---|---|---|---|
| `sm` | size.500 = 20 | space.150 = 6 | label.sm |
| `md` | size.600 = 24 | space.200 = 8 | label.sm |

### 色

| status | subtleの面 / 文字 | boldの面 / 文字 |
|---|---|---|
| `neutral` | background.neutral.default.hovered / text.default | background.neutral.bold / text.inverse |
| `warning` | background.status.warning.subtle / text.status.warning.bold | background.status.warning.bold / text.static.black |
| `success`、`error`、`info` | background.status.<状態>.subtle / text.status.<状態>.bold | background.status.<状態>.bold / text.inverse |

- subtleの文字を `.bold` にした理由: `text.status.<状態>` は、Lightのsuccessが4.15、infoが4.02で、4.5に届かない
- warningのboldだけ文字が黒い理由: 面がLightでもDarkでも明るい黄のため
- neutralのsubtleが1段濃い理由は、[Tag](tag.md) と同じ
- コントラストの最低は、Lightが4.92、Darkが5.08（どちらもerrorのbold）

### 角丸

radius.100 = 4px（2026-12-25に本人が8pxから変更）。変えるときは次の2か所を直す。

- コード: `Badge.module.css` の `--corner-radius`
- Figma: `badge-stage.js` の `RADIUS`。直したら `node packages/ui/figma/badge-stage.js --radius` の出力を `use_figma` に渡す（角丸だけを変える）

角の形は、ほかの部品と同じ共通の `corner`（`packages/ui/src/styles/corner.module.css`）を使う（2026-12-28に本人が決定）。Figmaの60%のなめらかさに合わせ、半径を1.6倍の6.4pxにして `superellipse(1.8)` で描く。角を8px以上に変えるときは、1.6倍した半径が高さ20〜24pxの半分を超えて形が崩れるので、円弧に戻すかを決め直す。

## Badge Count

```tsx
import { BadgeCount } from '@aristocraft/ui';

<BadgeCount count={120} label="未読メッセージ" />
```

| prop | 値 | 備考 |
|---|---|---|
| `count` | 数 | 必須。99を超えると「99+」と表示する |
| `label` | 文字列 | 必須。何の件数か。画面には出ない |

- 読み上げは「未読メッセージ 120」のように、`label` と実際の数になる。ボタンの中に置くと、ボタンの名前にも入る
- 0件のときは、部品を置かない。`count={0}` は「0」と表示する
- 高さと最小幅はsize.500 = 20、左右の余白はspace.150 = 6、文字はlabel.sm、角丸はradius.full
- 色はbackground.status.error.boldとtext.inverse

## Figmaの生成

1. `node packages/ui/figma/badge-stage.js` の出力を `use_figma` に渡す（BadgeのセットとBadge Count）
2. `node packages/ui/figma/badge-doc-stage.js` の出力を `use_figma` に渡す（ページ）

- 部品がすでにあれば、作り直さずにその場で直す。文書フレームの中にあっても、名前に `(old)` が付いていても見つける。部品・variant・レイヤーのidは変わらず、使っている側で変えた文字・アイコン・表示の切り替えも残る（共通処理は `packages/ui/figma/lib/label-set.js`）
- 同じ名前の部品が2つ以上あるときは、書き込む前にエラーで止まる。使わないほうの名前を変えるか消してから、もう一度流す
- variantを足したときと、Labelの文字の色やText Styleを変えたときだけ、`Label` プロパティを作り直す（idが変わる。使っている側の文字は、控えておいて戻す）。Figmaの不具合で、作り直さないと全variantのText Styleがそろってしまうため
- 2は、ページがまだ無いときと、variantの数や並びが変わったときに流す
- 試験: `node --test packages/ui/figma/lib/label-set.test.js`（手元の偽のFigmaで動かす。実物には書き込まない）
