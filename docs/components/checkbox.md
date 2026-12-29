# Checkbox（2026-12-27承認）

オンとオフを選ぶ四角。同意のように1つだけで使うほか、`CheckboxGroup` に入れると、いくつでも選べる項目になる。1つだけ選ぶときは [Radio](radio.md) を使う。

Figma: `Checkbox` ページ（413:2）の `Checkbox`（414:4239、42 variant）、`Checkbox Group`（414:4646、8）、箱だけの `Checkbox Control`（414:3658、42）。コード: `packages/ui/src/components/Checkbox/`（`Choice` で始まるファイルはRadioと共通）。

## 使い方

```tsx
import { Checkbox, CheckboxGroup } from '@aristocraft/ui';

<Checkbox name="consent" required error={errors.consent}
  label={<><a href="/privacy">プライバシーポリシー</a>に同意する</>} />

<CheckboxGroup label="お手伝いできること" name="topics" required requiredLabel="必須"
  description="いくつでも選べます。" error={errors.topics}>
  <Checkbox value="logo" label="ロゴ・ブランド" />
  <Checkbox value="site" label="Webサイト" />
</CheckboxGroup>
```

### Checkbox

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字など | 必須 | リンクを入れてもよい。リンクを押しても、オンとオフは変わらない |
| `description` | 文字など | 無し | 文字の下の2行目 |
| `disabled` | `true`、`false` | `false` | 使い分けは [README.md の2.2](README.md#無効の使い分け2026-12-25dev-1242) |
| `value` | 文字列 | 無し | まとまりの中では、選んだときに `value` の配列に入る値。1つだけのときは、フォームが `on` の代わりに送る値 |
| `parent` | `true`、`false` | `false` | 「すべて選ぶ」の項目。下の「すべて選ぶ」 |

次は1つだけで使うときのもの。まとまりの中では `CheckboxGroup` が持つので、書いても効かない。

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `checked`、`defaultChecked`、`onCheckedChange` | | `false` | `checked` を渡すと、使う側が値を持つ |
| `indeterminate` | `true`、`false` | `false` | 横線を出す。値は変わらない |
| `required` | `true`、`false` | `false` | 文字の後ろに赤い `*` が付く |
| `error` | 文字など | 無し | 下の赤い文。`description` と入れ替わる |
| `size` | `sm`、`md` | `md` | 下の「寸法」 |
| `readOnly`、`name` | | | |

### CheckboxGroup

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label`、`hideLabel` | 文字列、`true`・`false` | 必須、`false` | まとまりの名前。隠しても、読み上げには残る |
| `value`、`defaultValue`、`onValueChange` | 文字列の配列 | `[]` | 選んだ順に並ぶ |
| `orientation` | `vertical`、`horizontal` | `vertical` | 横は、短い項目が3つくらいまで。入りきらないと折り返す |
| `required`、`requiredLabel` | `true`・`false`、文字列 | `false`、`Required` | `requiredLabel` は、名前の後ろで読み上げる文字。日本語の画面では「必須」を渡す |
| `description`、`error`、`size`、`disabled`、`readOnly`、`name` | | | 上と同じ意味で、中の項目の全部に効く |
| `allValues` | 文字列の配列 | 無し | 「すべて選ぶ」を使うときだけ。中の項目の `value` の全部 |

`className` と `style` は一番外の要素に、`ref` とほかのpropsは、`Checkbox` では四角に、`CheckboxGroup` ではまとまりに付く。幅は、まとまりは親の幅いっぱい、1つだけのCheckboxは中身に合わせる。

### すべて選ぶ

`CheckboxGroup` に `allValues` を、「すべて選ぶ」の項目に `parent` を渡す。一部だけ選ばれている間は横線になる。押すと「一部 → 全部 → 無し → 一部」と巡り、初めの選び方に戻れる（Base UIの動き）。

## フォームに並べるとき

- 必須の項目の説明、`noValidate`、送信のあとのエラーの出し方は、[TextFieldと同じ](text-field.md#フォームに並べるとき)
- まとまりのエラーでは、最初の項目へフォーカスを移す
- フォームの `reset` で、初めの値に戻る
- `<fieldset disabled>` で囲んでも無効の見た目にならない。`disabled` を渡す

## 見た目

| 状態 | オフ | オン・一部 |
|---|---|---|
| ふだん | 1px border.default、地は透明 | 地background.brand.bold、印icon.inverse（Darkでは黒） |
| hover | 地background.neutral.subtle.hovered | background.brand.bold.hovered |
| 押している間 | 地background.neutral.subtle.pressed | background.brand.bold.pressed |
| フォーカス中 | 外にFocus Ring | 同じ |
| エラー | 1px border.status.error | **青のまま、すぐ外に1pxのborder.status.error** |
| 無効 | 地background.disabled、1px border.disabled、文字text.disabled | 同じ地と線、印icon.disabled |
| 読み取り専用 | 1px border.default、地background.neutral.subtlest | 枠なし、同じ地、印icon.default |

- 文字に乗せたり押したりしたときも、四角の色が変わる。文字の中のリンクに乗せたときは変わらない
- どの状態でも、文字の位置と行の大きさは動かない
- Forced Colors（Windowsのコントラストテーマ）では、オンは印の有無、フォーカスはHighlight、エラーは破線、無効はGrayTextで区別する

### 寸法

| size | 四角 | 印 | 文字 | 押せる高さ |
|---|---|---|---|---|
| `sm` | size.400 = 16 | 12 | font.body.sm（14 / 行24） | 36 |
| `md` | size.500 = 20 | 16 | font.body.md（16 / 行28） | 40 |

- 角丸はradius.100 = 4。四角と文字の間はspace.200 = 8、項目の間は縦がspace.300 = 12、横がspace.600 = 24
- **押せる高さは、[48の規則](README.md#23-size-の段)に届かない。**項目の間が12なので、これより広げると隣の項目と重なる。上下に6pxずつ、間の半分まで広げた。WCAG 2.2 AAの最小の24は満たす
- 文字と四角のほか、そのすき間も押せる

## 読み上げ

- まとまりの名前・説明かエラー・オンとオフと一部・無効な値・読み取り専用が伝わる（Chromiumのアクセシビリティツリーで確認した。スクリーンリーダーの実機では未確認）
- `*` は読み上げない。1つだけのCheckboxは `aria-required` が伝える。まとまり（`role="group"`）は必須もエラーも属性で持てないので、必須は `requiredLabel` を名前に足し、エラーは中の項目の全部に `aria-invalid` を付ける
- エラーは、出た瞬間には読み上げない。フォーカスが移ったときに読む

## コントラスト

2026-12-27に計算した値。

| | 標準 | Sunken | Raised | Overlay |
|---|---|---|---|---|
| オフの枠、Light | 1.65 | 1.62 | 1.66 | 1.66 |
| オフの枠、Dark | 1.55 | 1.41 | 1.63 | 1.61 |
| 青の地、Light | 4.23 | 3.33 | 4.56 | 4.56 |
| 青の地、Dark | 5.52 | 6.10 | 4.60 | 3.49 |
| エラーの線、Light | 4.55 | 3.58 | 4.91 | 4.91 |
| エラーの線、Dark | 5.07 | 5.61 | 4.23 | 3.21 |

青の上の印は、ふだん / hover / 押している間の順に、Light 4.56 / 6.13 / 8.84、Dark 5.52 / 7.19 / 9.20。

**オフの枠は、WCAG 1.4.11が求める3に届かない。**四角の場所に気づきにくい人が増えることを承知のうえで、本人が入力欄と同じ薄い線を選んだ。[色の規則5](../pf-08-semantic-color.md) の例外。

## 四角だけの部品

`CheckboxControl`（`Checkbox/CheckboxControl.tsx`）は、見た目だけの四角。Selectの選択肢のように、ほかの部品の中に「選んだ」印として置く。押す仕組みも読み上げも持たないので、`@aristocraft/ui` からは出していない。

## Figmaとコードの違い

- Figmaの `Required` の `*` は、枠の右端に付く。幅を文字に合わせて使う。コードでは文字のすぐ後ろに付く
- まとまりの必須は、Figmaでは `Field Label` の `Required` で切り替える
- エラーとフォーカスが重なった状態は、Figmaには無い

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `field-parts-stage.js`（Field LabelとSupport Text。先に無いと止まる）
2. `checkbox-stage.js control` → `option` → `group`
3. `checkbox-doc-stage.js`（ページ）
