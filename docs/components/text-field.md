# TextField（2026-12-26承認）

1行の入力欄。名前、メールアドレス、検索などに使う。長い文を書く欄には [TextArea](text-area.md) を使う。

Figma: `Text Field` ページの `Text Field` セット（384:1873、72 variant）。部品の `Field Label`（383:57）と `Support Text`（383:73）も同じページのPartsにある。コード: `packages/ui/src/components/TextField/`（`Field.tsx` はTextAreaと共通）。

## 使い方

```tsx
import { Icon, IconButton, TextField } from '@aristocraft/ui';
import { Search } from 'lucide-react';

<TextField label="メールアドレス" name="email" type="email" autoComplete="email" required
  description="返信の宛先に使います。" error={errors.email} />
<TextField label="予算" inputMode="numeric" after="万円" />
<TextField label="作品を探す" hideLabel type="search" shape="pill" before={<Icon icon={Search} size="sm" />}
  clearable clearLabel="入力を消す" value={query} onValueChange={setQuery} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 欄の上に出る |
| `hideLabel` | `true`、`false` | `false` | 見た目だけ隠す。読み上げには残る |
| `description` | 文字など | 無し | 欄の下の説明 |
| `error` | 文字など | 無し | 欄の下の赤い文。説明と入れ替わる |
| `required` | `true`、`false` | `false` | ラベルに赤い `*` が付く |
| `disabled`、`readOnly` | `true`、`false` | `false` | 使い分けは [README.md の2.2](README.md#無効の使い分け2026-12-25dev-1242) |
| `size` | `sm`、`md`、`lg` | `md` | 下の「寸法」 |
| `shape` | `rounded`、`pill` | `rounded` | 下の「形」 |
| `type` | `text`、`email`、`tel`、`url`、`search`、`password` | `text` | 数を入れる欄は `inputMode="numeric"` にする |
| `value`、`defaultValue`、`onValueChange` | | | `value` を渡すと、使う側が値を持つ |
| `before`、`after` | 文字、アイコン、ボタンなど | 無し | 欄の中の左と右（スロット） |
| `clearable`、`clearLabel` | `true`・`false`、文字列 | `false`、`Clear` | 入力がある間だけ×が出る |
| `maxLength`、`showCount` | 数、`true`・`false` | 無し、`false` | `showCount` は `maxLength` があるときだけ効く |
| `fullWidth` | `true`、`false` | `true` | 親の幅いっぱい |

`className` と `style` は一番外の要素に、`ref`・`id`・`name`・`placeholder`・`onBlur` など、ほかのpropsは `<input>` に付く。

## フォームに並べるとき

- フォームの初めに「* は必須の項目」（英語は「* Required field」）の1行を置く。部品には入っていない
- `<form noValidate>` にする。付けないと、送信したときにブラウザの吹き出しが先に出て、`error` の文が出ない
- **部品は、渡された `error` を出すだけ。**いつ調べるかは、フォームの側で決める。送信のButtonは無効にせず、押したあとに足りない欄へ `error` を渡し、最初の欄へフォーカスを移す。書き方の例はStorybookの `InAForm`
- エラーが出ると説明は消えるので、直すのに要ることはエラーの文に書く（「正しくありません」ではなく「『@』を含むメールアドレスを入力してください。」）
- 大切な決まりを `placeholder` だけに書かない。入力すると消える

## 見た目

| 状態 | 枠 | 地 | 文字 |
|---|---|---|---|
| ふだん | 1px border.default | 透明 | 入力はtext.default、入力例はtext.subtlest |
| hover | 同じ | background.neutral.subtle.hovered | 同じ |
| フォーカス中 | **2px border.focused（黒と白）** | 透明 | 同じ |
| エラー | 1px border.status.error | 透明 | 同じ |
| 無効 | 1px border.disabled | background.disabled | text.disabled |
| 読み取り専用 | なし | background.neutral.subtlest | text.default |

- **フォーカスは、枠そのものを太くする。**外にFocus Ringは出さない（[focus-ring.md](focus-ring.md) の例外）。マウスで押したときも出す。欄の中のボタンにフォーカスがあるときは、ボタンにFocus Ringが出て、欄の枠は変わらない
- 枠は `::before` に描き、場所を取らない。太さが変わっても、文字の位置と欄の大きさは動かない
- エラーのある欄に入力している間は、枠が黒と白になり、赤い文は残る
- 無効のときも、ラベルと説明はふつうの色のまま
- Forced Colors（Windowsのコントラストテーマ）では、フォーカスはHighlightの太い線、エラーは破線、無効はGrayTextになる

### 寸法

| size | 高さ | 左右の余白（rounded / pill） | 角丸（rounded） | ×のアイコン |
|---|---|---|---|---|
| `sm` | size.800 = 32 | 12 / 16 | radius.200 = 8 | 16 |
| `md` | size.1000 = 40 | 12 / 16 | radius.300 = 12 | 16 |
| `lg` | size.1200 = 48 | 16 / 20 | radius.300 = 12 | 20 |

入力の文字は、どの大きさでもfont.body.md（16px）。16pxより小さいと、iOS Safariがフォーカスしたときに画面を拡大する。ラベルはfont.label.md、下の文はfont.body.sm。

### 形

- `rounded`: フォーム。ほかの欄やボタンとそろう
- `pill`: 検索やメール登録のように、欄が1つだけで置かれるとき。フォームの中で混ぜない

### 欄の中に置く物

- ボタンは、**欄より1段小さい大きさ**にする（`md` の欄に `sm`、`lg` の欄に `md`）。置いた側の余白は自動で4pxになり、角丸も外側とそろう（12 − 4 = 8）。`sm` の欄にはボタンを置かない
- `pill` の欄には、`shape="pill"` のButtonか `shape="circle"` のIconButtonを置く
- アイコンは、`sm` と `md` の欄では16（`size="sm"`）、`lg` の欄では20（`size="md"`）
- 文字とアイコンの色は欄に合わせて変わる。文字やすき間を押すと、欄にフォーカスが入る

## 文字数

- 上限のある欄だけで使う。数え方はブラウザの `maxLength` と同じで、絵文字は2以上に数えることがある
- 上限を超える文字は入らない。貼り付けた文も途中で切れるので、長い文を貼る欄では上限を大きめにする
- 1文字ごとには読み上げない。欄に入ったときの読み上げにも入らないので、上限は説明の文にも書く（「40文字まで」）

## 読み上げ

- ラベル、必須、説明かエラー、無効な値、読み取り専用が、欄と結び付いて伝わる（Chromiumのアクセシビリティツリーで確認した。スクリーンリーダーの実機では未確認）
- `*` は読み上げない。必須であることは `<input required>` が伝える
- エラーは、出た瞬間には読み上げない。その欄にフォーカスが移ったときに読む。だから、送信のあとは最初のエラーの欄へフォーカスを移す
- `aria-invalid` は `error` があるときだけ付く。Base UIは、Enterを押したときに自分でも値を調べて印を付けるが、理由の文が無いので使わない

## コントラスト

2026-12-25に計算した値（ふつうの面 / 一番低い面）。エラーの文のDarkと、入力例のSunkenは、2026-12-28に測り直した。

| | Light | Dark |
|---|---|---|
| 枠（ふだん） | 1.65 | 1.55 |
| 入力例 | 5.71 / **4.49（Sunken）** | 8.10 / 5.13（Overlay） |
| 入力例（hoverと読み取り専用） | 5.08 / **4.04（Sunken）** | 7.62 / 4.68（Overlay） |
| エラーの文 | 5.93 / 4.67（Sunken） | 8.81 / 5.58（Overlay） |
| エラーの枠 | 4.56 / 3.59 | 5.08 / 3.22 |

- **枠は、WCAG 1.4.11の解説が求める3に届かない。**欄の場所に気づきにくい人が増えることを承知のうえで、本人がSecondaryのButtonと同じ薄い線を選んだ（2026-12-25）。[色の規則5](../pf-08-semantic-color.md) の例外
- 太字の値は4.5に届かない。LightのSunkenの上には、できるだけ置かない

## Figmaとコードの違い

- Figmaの `Filled` は、入力例と入力した文字の色の違いを見せるための軸で、コードには無い
- Figmaで欄の中にボタンを置いたら、その側の余白を手で4（`Dimension/Space/100`）にする。コードは自動
- エラーとフォーカスが重なった状態は、Figmaには無い

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直すと、今ある部品をその場で直す（IDと、使っている側で上書きした文字は変わらない）。部品のスクリプトは、`--check` を付けると差だけを返す。ページは、前のフレームを「(old)」に改名して作り直す。

1. `field-parts-stage.js`（Field LabelとSupport Text）
2. `text-field-stage.js`（セット）
3. `text-field-doc-stage.js`（ページ）
