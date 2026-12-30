# Select（2026-12-27承認、一覧の見た目は2026-12-30に変更）

一覧を開いて選ぶ欄。1つだけ選ぶ形と、`multiple` を付けて、いくつも選べる形がある。

項目が少なく、置く場所があるときは、全部が初めから見える [Radio](radio.md) か [Checkbox](checkbox.md) を使う。Selectは、項目が7つくらいより多いときと、場所が狭いときに向く。

Figma: `Select` ページ（422:4972）の `Select`（422:6928、84 variant）。一覧の部品の `Select Popup`（422:5458）、`Select Item`（422:5450、48）、`Select Group Label`（422:5457、3）は同じページのPartsにある。コード: `packages/ui/src/components/Select/`（土台はBase UIのSelect。欄の枠・ラベル・説明は [TextField](text-field.md) と共通）。

## 使い方

```tsx
import { Select } from '@aristocraft/ui';

<Select label="ご相談の種類" name="kind" required placeholder="選んでください" error={errors.kind}
  options={[{ value: 'site', label: 'Webサイトの制作' }, { value: 'system', label: 'デザインシステム' }]} />

<Select label="作品の分野" multiple value={fields} onValueChange={setFields} options={fieldOptions} />

<Select label="並べ替え" hideLabel shape="pill" fullWidth={false} defaultValue="new" options={orders} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 欄の上に出る。一覧の名前にもなる |
| `options` | 項目か、見出しの付いた項目の配列 | 必須 | 下の「項目」 |
| `multiple` | `true`、`false` | `false` | いくつも選べる。選んでも一覧は閉じない |
| `value`、`defaultValue`、`onValueChange` | 文字列。`multiple` では文字列の配列（選んだ順） | `''`、`[]` | `value` を渡すと、使う側が値を持つ |
| `placeholder` | 文字列 | 無し | 選ぶ前に出る |
| `separator` | 文字列 | `、` | `multiple` で、欄に並べる名前の間。英語の画面では `', '` |
| `readOnly` | `true`、`false` | `false` | フォーカスは受けるが、一覧は開かない。矢印も出ない。値は送る |
| `onBlur` | 関数（引数なし） | 無し | 欄から離れたとき。一覧を開いただけでは呼ばない |
| `hideLabel`、`description`、`error`、`required`、`disabled`、`fullWidth`、`size`、`shape` | | | [TextFieldと同じ](text-field.md#使い方)。`fullWidth={false}` では、一番長い項目に合う幅になり、選んでも幅は変わらない |

`className` と `style` は一番外の要素に、`ref`・`id` など、ほかのpropsは欄の `<button>` に付く。

### 項目

| | 備考 |
|---|---|
| `value` | フォームが送る値。項目ごとに違うもの |
| `label` | 名前。一覧と欄に出る。頭の文字を打つと、その項目へ移る |
| `description` | 一覧の2行目。欄には出ない。1〜2行までにする（下） |
| `icon` | 名前の前のアイコン（`lucide-react`）。1つだけ選ぶ形では、選ぶと欄にも出る。全部の項目に付けるか、どれにも付けない |
| `disabled` | 一覧に出るが、選べない |

見出しで分けるときは、`{ label: '見出し', options: [...] }` を並べる。区切りは間だけで、線は引かない。

**一覧の説明は1〜2行まで。**長いと、400%に拡大したときに項目が一覧の高さを超え、キーボードでは続きを読めない。

**選んだものを消す×は無い。**必須でないときは、`{ value: '', label: '指定なし' }` を選択肢に入れる。

## フォームに並べるとき

- 必須の項目の説明、`noValidate`、送信のあとのエラーの出し方は、[TextFieldと同じ](text-field.md#フォームに並べるとき)
- フォームの `reset` で、初めの値に戻る。`multiple` では、選んだ数だけ同じ `name` の値を送り、1つも選んでいなければ何も送らない
- 名前を押すと、欄にフォーカスが移る。一覧は開かない（ブラウザの `<select>` と同じ）

## 見た目

欄の状態・寸法・形は [TextFieldと同じ](text-field.md#見た目)。違うのは次の3つ。

- 右端に16の矢印が付き、開いている間は上を向く
- 開いている間の枠は、フォーカス中と同じ2px
- 選ぶ前の文字はtext.subtlest。名前が入りきらないと「…」になる

### 一覧

| | 値 |
|---|---|
| 場所 | 欄の4px下。下に場所が無いときだけ上。幅は欄と同じ |
| 面 | elevation.surface.overlay、1px border.subtle、elevation.shadow.floating、角丸radius.400 = 16、内側の余白4 |
| 高さ | 240まで。続きがあると、その端に32の矢印が出る。指で動かす画面では出ない |
| 項目の高さ | 欄と同じ32・40・48。説明が付くか、名前が折り返すと伸びる |
| 項目の左右の余白 | `sm` と `md` は8、`lg` は12。角丸radius.300 = 12（面の16から余白の4を引いた値） |
| 動き | 開くときはenter（250ms）、閉じるときはexit（150ms）。欄の側へ4px動く。動きを減らす設定では、100msのフェードだけ |

項目の文字は、`rounded` の欄の文字と左端がそろう。`pill` では、欄の文字が4px右に寄る。

| 項目の状態 | 見た目 |
|---|---|
| 指している（マウス） | 地background.neutral.subtle.hovered |
| 指している（キーボード） | 同じ地と、内側に2pxの輪（border.focused） |
| 選んだ（1つだけ） | **右に青いチェック（text.selected）だけ。**地と文字の色は変えない |
| 選んだ（いくつも） | **左の四角だけ。**`CheckboxControl` の16（`sm`）か20 |
| 使えない | 文字・アイコン・チェックがtext.disabled |

- 輪は、最後に使ったのがキーボードのときだけ出る。マウスで動かすと消え、キーを押すとまた出る。`:focus-visible` を使わないのは、キーボードのあとにマウスで動かしても残るため（ChromiumとWebKitで確認、2026-12-30）
- 使えない項目は、マウスでは何も変わらない。キーボードでは地と輪が付く
- 地の色は「今どこを指しているか」だけに使う。選んだ項目にも地を付けると、どちらの意味か分からなくなる
- チェックと四角は、説明が付いても1行目の高さにそろえる。選んでも選ばなくても、文字の位置は動かない
- Forced Colors（Windowsのコントラストテーマ）では、指している項目はHighlightの線（キーボードでもマウスでも1本）、選んだ項目は印の有無、使えない項目はGrayTextで区別する
- 面・線・余白・角・地・輪・動きは `packages/ui/src/styles/list.module.css` にあり、Menuと共通にする。輪を出すかどうかは、同じ場所の `useListKeyboard.ts` が決める。幅・高さ・左右の余白・矢印はSelectだけのもの

## キーボード

| キー | 欄で | 一覧で |
|---|---|---|
| Enter、Space | 開く | 選ぶ。1つだけの形では閉じる |
| 下・上 | 開く | 次・前の項目 |
| 文字 | 1つだけの形では、その文字で始まる項目を選ぶ | その文字で始まる項目へ移る |
| Home、End | | 最初・最後の項目 |
| Esc | | 選ばずに閉じ、欄に戻る |
| Tab | 次の欄へ | 閉じて次の欄へ |

使えない項目にも移れる。読み上げで、あることが伝わるようにするため。

## 読み上げ

- 欄は `role="combobox"`。名前・今の値・必須・説明かエラー・無効な値・開いているかが伝わる
- 一覧は `role="listbox"`。項目の名前・説明・選んだかどうか・使えないこと・見出しが伝わる
- Chromiumのアクセシビリティツリーで確認した。スクリーンリーダーの実機では未確認
- 読み取り専用は `aria-readonly` で付けている。Chromiumのツリーでは確認できなかった

## コントラスト

2026-12-30に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。

| | Light | Dark |
|---|---|---|
| 青いチェック / 指しているとき | 6.13 / 5.47 | 4.55 / 4.15 |
| 説明の文字（指しているとき） | 7.73 | 6.18 |
| 指している地と、一覧の面 | 1.11 | 1.09 |
| キーボードの輪と、一覧の面 / 指している地 | 18.99 / 16.96 | 11.15 / 10.18 |

- 選ぶ前の文字は、LightのSunkenの上で4.5に届かない（4.49）。この面にはできるだけ置かない
- 欄の枠は、TextFieldと同じく3に届かない。[色の規則5](../pf-08-semantic-color.md) の例外
- 指している地と面の差は小さく、Darkでは特に薄い。キーボードでは輪で見分ける。マウスでは、ポインターのある所が指している項目
- Darkでは、選んでいない四角の枠が薄く見える（[checkbox.md](checkbox.md#コントラスト) のOverlayの1.61）

## 使う側で気を付けること

一覧は `<body>` の最後に描かれる。`z-index` は持たないので、画面の側で `z-index` を付けた物があると、一覧の上に重なる。アプリの一番外の要素に `isolation: isolate` を付けると防げる。

## Figmaとコードの違い

- `Filled` は、選ぶ前と選んだあとの文字の色の違いを見せるための軸で、コードには無い
- `Open` の欄と一覧は、別の部品。使うときは、4空けて同じ幅で縦に並べる
- エラーとフォーカスが重なった状態は、Figmaには無い
- `Select Item` の `Highlighted` はマウスで、`Focused` はキーボードで指した状態。コードにはどちらのpropも無い
- 使えない項目をキーボードで指した状態は、Figmaには無い

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `field-parts-stage.js` と `checkbox-stage.js control`（先に無いと止まる）
2. `select-stage.js all`（`item` → `label` → `popup` → `select` の順に、1つずつでもよい）
3. `select-doc-stage.js`（ページ）
