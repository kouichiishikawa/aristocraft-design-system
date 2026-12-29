# AvatarとAvatar Group（2026-12-28承認）

- **Avatar**: 人や会社、プロジェクト、作品を表す小さな画像。画像が無いときと読めないときは、文字かアイコンを出す
- **Avatar Group**: 複数の人を重ねて見せる。入りきらない人は「+3」のようにまとめる

どちらも押せない。押せるようにするときは、リンクやボタンの中に置く。サービスのロゴには [BrandIcon](../icons.md) を使う。

Figma: `Avatar` ページの `Avatar` セット（437:3967、156 variant）と、`Avatar Group` ページの `Avatar Group` セット（438:855、4 variant）。コード: `packages/ui/src/components/Avatar/`。土台はBase UIのAvatar。

## Avatar

```tsx
import { Avatar } from '@aristocraft/ui';

<Avatar name="青木 陽" src="/people/aoki.jpg" status="online" statusLabel="オンライン" />
<Avatar name="Haru Studio" shape="rounded" color="violet" badgeIcon={BadgeCheck} badgeLabel="確認済み" />
<Avatar name="青木 陽" count={3} countLabel="未読{count}件" />
```

| prop | 値 | 既定 |
|---|---|---|
| `name` | 名前。読み上げと頭文字に使う。空ならアイコンを出し、何も読まない | 必須 |
| `src` | 画像の場所 | なし |
| `size` | `xs`、`sm`、`md`、`lg`、`xl`、`xxl` | `md` |
| `shape` | `circle`（人）、`rounded`（会社・プロジェクト・作品） | `circle` |
| `color` | `neutral` と12色相（[Tag](tag.md) と同じ）。意味は持たせない | `neutral` |
| `initials` | 名前から作る文字の代わり。2文字まで、`xs` は1文字 | なし |
| `icon` | 文字の代わりに出すLucideのアイコン | なし（名前が無いときは、丸が人、四角がかばん） |
| `skipName` | 横に同じ名前の文字があるときに `true`。名前を読まない | `false` |
| `status`、`statusLabel` | `online`、`away`、`busy`、`offline` と、その読み上げ | なし、英語の名前（`Online` など） |
| `badgeIcon`、`badgeLabel` | 右下の小さなアイコンと、その読み上げ。`status` と一緒には書けない | なし |
| `count`、`countLabel` | 右上の件数と、その読み上げ。`{count}` が数に替わる。0なら出さない | なし |

`badgeIcon` と `count` は、`xs` と `sm` では出さず、読み上げもしない。小さくて置けないため。

### 大きさ

| size | 大きさ | `rounded` の角 | 文字 | アイコン | 状態の印 | 小さなアイコン（中） |
|---|---|---|---|---|---|---|
| `xs` | size.600 = 24 | radius.100 = 4 | label.xs（1文字） | 12 | 8 | — |
| `sm` | size.800 = 32 | radius.200 = 8 | label.sm | 16 | 12 | — |
| `md` | size.1000 = 40 | radius.300 = 12 | label.md | 20 | 12 | 16（12） |
| `lg` | size.1200 = 48 | radius.300 = 12 | label.lg | 24 | 12 | 20（12） |
| `xl` | size.1600 = 64 | radius.400 = 16 | heading.md | 32 | 16 | 24（16） |
| `xxl` | size.2400 = 96 | radius.600 = 24 | heading.xxl | 48 | 20 | 32（20） |

`rounded` は、ほかの部品と同じ角の形（`corner.module.css`）にする。

### 文字の決まり

- 英字のように大文字のある文字の名前は、最初と最後の語の頭文字（Kouichi Ishikawa → KI）。日本語などは最初の1文字（石川 光 → 石）
- 先頭の記号は飛ばす（（仮）青木 → 仮）。絵文字と国旗は1文字に数える
- 空白や記号だけの名前は、アイコンにする
- ブラウザの設定で文字だけを大きくすると、幅の広い頭文字（WWなど）は端が切れる。大切な場面では、名前も画面に書く

### 色

| color | 面 / 文字とアイコン |
|---|---|
| `neutral` | background.neutral.default.hovered / text.default |
| 12色相 | background.accent.<色>.default / text.accent.<色>.bold |

| 印 | 形 | 色 |
|---|---|---|
| `online` | 丸 | background.status.success.bold |
| `away` | 欠けた丸 | border.status.warning |
| `busy` | 横線の入った丸 | background.status.error.bold、線はicon.inverse |
| `offline` | 輪 | background.neutral.bold |
| 小さなアイコン | 丸の面 | background.brand.bold / icon.inverse |
| 件数 | [Badge Count](badge.md) | Badge Countのまま |

状態は、色が分からなくても見分けられるように形も変えている。色の強調が消える高コントラストの表示でも、形は残る。

LightのSunkenの上では、離席中の印が3に届かない（2.74）。この面では、状態を文字でも書く。

### 印の位置と切り抜き

- 印の中心は、ふちの上の、中心から45度の点。左上から、大きさ − 半径 ×（1 − 1/√2）。`rounded` の半径は角の値
- 件数は上下を逆にした右上。2桁以上では、左端の丸の中心を動かさずに右へ伸ばす
- 印のまわりは2px切り抜く（border.width.focused）。白い線を描くのではないので、どんな背景の上でも後ろが見える
- 切り抜き（`mask`）は、角丸で切り取る要素の外側に付ける。同じ要素に付けると、ふちの細い線が切り抜きの中に残る

### 読み上げ

- 全体で1つの画像として、「青木 陽, オンライン, 未読3件」のように読む。中の画像の `alt` は空にして、名前を2回読ませない
- 読むものが何も無ければ、読み上げから外す
- 日本語の画面では、`statusLabel` に「オンライン」「離席中」「取り込み中」「オフライン」のように書く
- サーバーで描いたHTMLにも画像が入る。読み込みの前でも後でも失敗しても、大きさと位置は変わらない

## Avatar Group

```tsx
import { AvatarGroup } from '@aristocraft/ui';

<AvatarGroup label="参加者" people={[{ name: '青木 陽', src: '/people/aoki.jpg' }, { name: 'Mina Sato' }]} moreLabel="ほか{count}人" />
```

| prop | 値 | 既定 |
|---|---|---|
| `label` | 何の人たちか。読み上げだけに使う | 必須 |
| `people` | `{ name, src, color, initials, icon }` の配列。意味はAvatarと同じ。全員を渡す | 必須 |
| `max` | 何人まで見せるか | 4 |
| `size` | `xs`、`sm`、`md`、`lg` | `md` |
| `moreLabel` | 残りの人数の読み上げ。`{count}` が数に替わる | `{count} more` |

- 左の人が手前。重なりは24・32・40・48pxで4・4・6・8px（space.negativeの100・100・150・200）。すき間の2pxは切り抜き
- 形は丸だけで、印は付けない。子の部品ではなく配列で渡すのは、形や大きさの違うAvatarが混ざらないようにするため
- 残りが99人を超えると「+99」と表示し、読み上げは実際の人数にする
- 0人なら何も描かない。リストとして読み上げる

## 作らないもの

- 名前から色を自動で決めること
- 間をあけて並べるAvatar Group

## Figmaの生成

1. `node packages/ui/figma/avatar-stage.js photo status badge avatar` の出力を `use_figma` に渡す（1つずつでもよい）
2. `node packages/ui/figma/avatar-group-stage.js` の出力を渡す
3. `node packages/ui/figma/avatar-doc-stage.js avatar` と `group` の出力を渡す（ページ）

- 大きさ・色・印の位置の数字は `avatar-spec.js` の1か所にある
- 1と2は、部品がすでにあれば、作り直さずにその場で直す。`--check` を付けると、差だけを返して何も書き込まない
- 試験: `node --test packages/ui/figma/lib/avatar.test.js`（手元の偽のFigmaで動かす。実物には書き込まない）
