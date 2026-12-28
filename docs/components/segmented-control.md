# SegmentedControl（2026-12-28承認）

2〜4個から1つを選ぶ切り替えボタン。テーマ（ライト・ダーク・自動）や一覧の見せ方のように、**選ぶとすぐ画面が変わるもの**に使う。いつも1つが選ばれている。

- 5個以上のとき、名前が長いときは [Select](select.md)
- フォームの答えとして選ぶときは [RadioGroup](radio.md) か [Select](select.md)。SegmentedControlの値はフォームでは送られない
- 別のページへ移るとき（言語の切り替えを含む）は [Link](link.md)
- オンとオフだけのときは [IconButton](icon-button.md) の `pressed`

Figma: `Segmented Control` ページ（468:9076）の `Segmented Control`（468:16758）と `Segmented Control Item`（468:9320）。コード: `packages/ui/src/components/SegmentedControl/`。土台はBase UIのRadioGroupとRadio。

## 使い方

```tsx
import { SegmentedControl } from '@aristocraft/ui';
import { Monitor, Moon, Sun } from 'lucide-react';

<SegmentedControl
  label="テーマ"
  options={[
    { value: 'light', label: 'ライト', icon: Sun },
    { value: 'dark', label: 'ダーク', icon: Moon },
    { value: 'system', label: '自動', icon: Monitor },
  ]}
  value={theme}
  onValueChange={setTheme}
/>
```

テーマの並びはライト・ダーク・自動。英語ではLight・Dark・System。テーマを保存する処理と、OSの設定を読む処理は、使う側で書く。

| prop | 値 | 既定 |
|---|---|---|
| `label` | 何を選ぶか（例: `テーマ`）。画面には出ず、読み上げで伝わる | 必須 |
| `options` | `{ value, label, icon?, disabled? }` を2〜4個。`icon` は全部に付けるか、どれにも付けない | 必須 |
| `value` | 選んでいる項目の `value`。必ず `options` の中のどれかを渡す | 無し |
| `defaultValue` | `value` を渡さないときの、初めの値 | 選べる項目の先頭 |
| `onValueChange` | 変わったときに `value` を受け取る。同じ項目をもう一度押しても呼ばれない | 無し |
| `iconOnly` | アイコンだけを見せる。`label` は読み上げの名前になり、Tooltipにも出る。全部の項目に `icon` が要る（無いと型エラー） | `false` |
| `tooltip` | `iconOnly` のときの、Tooltipの出る側（`top`、`right`、`bottom`、`left`） | `top` |
| `size` | `sm`、`md`、`lg` | `md` |
| `shape` | `rounded`、`pill` | `rounded` |
| `fullWidth` | 親の幅いっぱいに広げ、項目を同じ幅にする | `false` |
| `disabled` | 全体を選べなくする。1つだけなら `options` の `disabled` | `false` |

`value` に `options` に無い値を渡すと、どれも選ばれていない見た目になる。先頭を選んだように見せると、使う側の値と画面が食い違うため。

## 見た目

| 項目 | sm | md | lg |
|---|---|---|---|
| 全体の高さ | 32 | 40 | 48 |
| 項目の高さ（最小） | size.600 = 24 | size.800 = 32 | size.1000 = 40 |
| 項目の左右の余白 | space.200 = 8 | space.300 = 12 | space.400 = 16 |
| アイコン / 文字との間 | 16 / space.100 = 4 | 16 / space.150 = 6 | 20 / space.200 = 8 |
| 文字 | label.md | label.md | label.lg |
| 角（全体 / 項目） | radius.200 / radius.100 | radius.300 / radius.200 | radius.300 / radius.200 |

- 溝（全体の地）はbackground.neutral.default、溝と項目の間はspace.100 = 4。`pill` の角は、全体も項目もradius.full
- アイコンだけの項目は正方形
- 文字が長くて入らないときは、項目の中で折り返して高くなる

| 状態 | 面 | 文字 / アイコン |
|---|---|---|
| 選んだ項目 | elevation.surface.overlay + elevation.shadow.rest | text.default / icon.default |
| ほかの項目 | なし | text.subtle / icon.subtle |
| ほかの項目にマウスを乗せる、押している間 | なし | text.default / icon.default |
| 無効 | 選んだ項目の面は残し、影を消す | text.disabled / icon.disabled |
| フォーカス | 項目の2px外に [Focus Ring](focus-ring.md) | 変わらない |

文字は、選んだ項目で11.16以上、ほかの項目で5.68以上（どの面でも。`packages/ui/audit` で測った）。**選んだ所の白い面と溝の差は1.10〜1.67で、WCAG 2.2の1.4.11の3に届かない。**本人が絵と値を見て選んだ（2026-12-28）。読み上げと強制カラーでは、色に頼らず伝わる。

## 動き

- 切り替えると、白い面が前の項目から横に滑る（transition.move = duration.moderato、easing.in-out.bold）。途中でまた切り替えると、今ある場所から続く
- 動きを減らす設定では滑らず、すぐに変わる
- 開いたときは滑らない。面は選んだ項目そのものに付いているので、JavaScriptが動く前も、サーバーで描いたHTMLでも、幅が途中で変わっても、いつも項目に合う
- 強制カラーでは、溝に線を出し、選んだ項目をシステムの選択の色にする

## 操作と読み上げ

| 操作 | 動き |
|---|---|
| Tab | 選んでいる項目に入る。もう一度押すと外に出る |
| 矢印キー | 隣へ移り、すぐに切り替わる。端では反対の端に回る。無効の項目は飛ばす |
| Space、Enter、同じ項目を押す | 選んだまま変わらない |
| Home、End | 何も起きない（Base UIのRadioGroupに無い） |

- 読み上げでは「テーマ、ライト、ラジオボタン」のように伝わる（role=radiogroupとradio）
- アイコンだけの項目の名前は `aria-label` で伝え、Tooltipは読み上げから外してある。二重には読まれない
- 右から左に書く言語では、並びと矢印キーの向きがそろう。まわりの `dir` を読む
- 押せる高さは、溝の端まで（32、40、48）

## 決めたこと

- **LanguageSwitcherは作らない**（2026-12-28、本人）。言語の切り替えは、画面を作るときに [Link](link.md) などで組む
- 土台はToggleGroupではなくRadioGroup（2026-12-28、本人）。ToggleGroupは、選んだものをもう一度押すと外れ、最初のTabが選んだ所に入らない
- 丸い形（`pill`）を持つ（2026-12-28、本人）

## A2UI

カタログの `SegmentedControl`。`value` は双方向で、初めの値を必ずデータに入れる。`error` と `@checks` は無い。いつも選べる項目の中の1つなので、間違った値にならないため（[A2UI](../a2ui.md)）。

## Figmaの生成

1. `node packages/ui/figma/segmented-control-stage.js item` の出力を `use_figma` に渡す（項目）
2. `node packages/ui/figma/segmented-control-stage.js control` の出力を渡す（本体）
3. `node packages/ui/figma/segmented-control-doc-stage.js` の出力を渡す（ページ）

1と2は、部品がすでにあればその場で直す。`--check` を付けると、差だけを返す。
