# AppointmentPicker（2026-12-31承認）

空いている日と時間から、予約の日時を1つ選ぶ欄。来店や相談の予約のように、**選べる時間が先に決まっている**ときに使う。

次のときは、ほかの部品にする。

- 公開や締め切りのように、時刻を自由に決める: [DateTimePicker](date-time-picker.md)
- 日付だけ: [DatePicker](date-picker.md)
- 宿泊のように、始まりと終わりの日: [DateRangePicker](date-range-picker.md)

空きのデータ、所要時間、担当者、時差の選択、くり返しは持たない。

Figma: `Appointment Picker` ページ（602:44）の `Appointment Picker`（602:8222、42 variant）。中の部品の `Appointment Calendar`（602:5361、2）、`Time Slots`（602:324、4）、`Time Slot`（602:69、7）、`Appointment Popup`（602:6505）は、同じページのPartsにある。コード: `packages/ui/src/components/AppointmentPicker/`（カレンダーと、出てくる面は [DatePicker](date-picker.md) と同じもの。時間の並びの土台はBase UIのRadio Group）。

## 使い方

```tsx
import { AppointmentPicker } from '@aristocraft/ui';

<AppointmentPicker label="来店の日時" name="visit" required error={errors.visit}
  times={(date) => slots[date] ?? null} onDateShown={load}
  isDateUnavailable={(date) => closed.includes(date)} />

<AppointmentPicker inline label="来店の日時" value={visit} onValueChange={setVisit} times={timesOf} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 欄の上に出る。カレンダーの名前にもなる |
| `value`、`defaultValue`、`onValueChange` | `YYYY-MM-DDTHH:mm` の文字 | `''` | 日と時間がそろったときだけ入る。**日だけの値は無い** |
| `times` | `(date) => { time, disabled? }[] \| null` | 必須 | その日の時間。下の表 |
| `onDateShown` | `(date) => void` | 無し | その日の時間が画面に出るとき。空きを取りに行くきっかけにする |
| `min`、`max`、`isDateUnavailable`、`renderDay` | | 無し | [DatePickerと同じ](date-picker.md#使い方)。休みの日は `isDateUnavailable` に書く |
| `inline` | `true`、`false` | `false` | 欄から開かず、ページにそのまま置く（下） |
| `name`、`form` | 文字列 | 無し | フォームで送る名前。値と同じ文字を送る |
| `locale`、`words`、`firstDayOfWeek`、`today` | | | [DatePickerと同じ](date-picker.md#使い方) |
| `size` | `sm`、`md`、`lg` | `md` | 欄の高さ。`inline` では書けない |
| `onBlur` | 関数（引数なし） | 無し | 欄とカレンダーの両方から離れたとき |
| `hideLabel`、`description`、`error`、`required`、`disabled`、`readOnly` | | | [TextFieldと同じ](text-field.md#使い方)。`readOnly` は `inline` では書けない |

`ref` は欄のボタンに付く。`inline` では、選んだ日（無ければ今日）のボタンに付く。

**値は時刻を持つが、時差を持たない文字。**予約する場所の時計の時刻で、`Date` に変えないので、時差や夏時間でずれない。利用者がほかの地域にいることもある画面では、どこの時刻かを `description` に書く。

### 時間を渡す

`times` は、選んだ日を受け取り、その日の時間を返す。

| 返すもの | 出るもの |
|---|---|
| 時間の配列 | ボタンが、渡した順に3つずつ並ぶ。`disabled: true` は取り消し線が付き、選べない |
| `[]`、または全部 `disabled` | 「この日に空いている時間はありません。ほかの日を選んでください。」 |
| `null` | 「空いている時間を確認しています。」。取りに行っている間に返す |
| （日を選ぶ前） | 「日を選ぶと、空いている時間が出ます。」。`times` は呼ばれない |

- 空きが無いと先に分かっている日は、`isDateUnavailable` で日のほうを選べなくする。押してから「空きが無い」と知らせるより早く分かる
- 埋まった時間は、見せても、配列から抜いてもよい。混み具合を伝えたいときに見せる
- 値があるときは、カレンダーを開いていなくても、その日の `times` を描くたびに呼ぶ（下の「渡した日時が選べないとき」）。手元にある空きを返すだけにし、取りに行くのは `onDateShown` で行う

### 選ぶ

日、時間の順に押し、「決定」で決まる。**「決定」を押すまで、欄の値は変わらない。**

| すること | 動き |
|---|---|
| 日だけを押した | 下の文は「1月15日（金）」。「決定」はまだ押せない |
| 時間を選んだあとに、別の日を押した | 時間は外れる。別の日の13:00は、別の予約のため |
| 「消す」 | 面の中の選択だけが消える。続けて「決定」を押すと、欄も空になる |
| 「決定」を押さずに閉じた（Esc、外を押す） | 開く前の値に戻る |
| 開いている間に、選んだ時間が埋まった | 「決定」が押せなくなる。もともとの値のままなら押せて、何も変わらない |

### 渡した日時が選べないとき

`value` や `defaultValue` で渡した日時が選べないときは、フォームの送信を止め、欄とカレンダーから離れたあとにエラーを出す。`inline` も同じ。

| 渡した日時 | エラー |
|---|---|
| `min` より前、`max` よりあと | 2027/01/10以降の日を選んでください。／2027/01/20以前の日を選んでください。 |
| 選べない日 | 1月17日は選べません。ほかの日を選んでください。 |
| 埋まった時間、`times` に無い時間 | 10:00は空いていません。ほかの日時を選んでください。 |

- 上から順に確認し、1つだけ出す。使う側の `error` より先に出る
- 送信はエラーを出す前でも止まる。値を勝手に消さないこと、`readOnly` と `disabled` では止めないこと、`noValidate` のフォームでの確認のしかたは、[DatePickerと同じ](date-picker.md#渡した日付が選べないとき)
- **`times` が `null` の間は、空いているか分からないので、時間を理由には止めない。**答えが届いたら確認し直す。`onDateShown` はその日の時間が画面に出るときに呼ばれるので、欄の形では、カレンダーを開くまで `null` のままのことがある。初めから確認したいときは、渡す日の空きを先に取っておく
- **予約を変更する画面では、自分の予約の時間を「空き」として渡す。**そうしないと、自分の予約で埋まっているので、何も変えずに送れなくなる

```tsx
// booked は、今の予約の '2027-01-15T10:00'
times={(date) => slots[date]?.map((slot) => (`${date}T${slot.time}` === booked ? { ...slot, disabled: false } : slot)) ?? null}
```

埋まった時間を配列から抜いているときは、同じように、自分の時間を足して返す。その日を `isDateUnavailable` で選べなくしているときは、そちらからも外す。

決めたあとに埋まったことは、`times` が新しくなれば、部品にも分かる。それでも、送る直前に埋まることはある。送信したときにサーバーでも確認し、`error` に「この時間は埋まりました。ほかの時間を選んでください。」と書く。

### ページに置く（`inline`）

予約がその画面の一番の用事のときに使う。フォームの項目の1つなら、欄のままにする。

- 「決定」と「消す」は無い。**時間を押すと、その場で決まる**
- 時間を選んだあとに別の日を押すと、値は `''` になる。画面に見えているものと、送るものを同じにするため
- 幅は280。それより狭い場所では、合わせて縮む

### 未入力

`required` で何も選ばずに送信すると、ブラウザーが止めて、欄（`inline` では日）へフォーカスを移す。自分で確認するフォームでは、`error` に「来店の日時を選んでください。」のように書く。エラーは日と時間で1つ。`readOnly` では選べないので、`required` でも送信を止めない。

## 見た目

欄は [Select](select.md#見た目) と同じ、押すと開くボタン。文字は打てない。枠・状態・寸法は [TextField](text-field.md#見た目) と同じで、右に16のカレンダーのアイコンが付く。形は `rounded` だけ。カレンダー・面・動きは [DatePickerと同じ](date-picker.md#見た目)。

| | 値 |
|---|---|
| 時間のボタン | 高さ40、角丸300、1pxのborder.default。横に3つ、間8。文字はfont.label.md |
| 乗せている間 | background.neutral.subtle.hovered |
| 選んだ時間 | 地と線がbackground.brand.bold、文字はtext.inverse |
| 埋まった時間 | 文字はtext.disabled、線はborder.disabled、取り消し線 |
| 題名 | 「1月15日（金）の時間」。font.label.md。並びの8上 |
| 代わりの文 | font.body.sm、text.subtle。真ん中にそろえる |
| 下の帯 | [DateRangePickerと同じ](date-range-picker.md#見た目)。左に選んだ日時、右に「消す」と「決定」 |

- 時間の場所は、いつも2段分（88）を取る。空きが無い日や確認中でも、下のボタンが動かない。3段以上は下に伸びる
- 日を押すと、時間の並びが見える所まで面の中が動く
- 狭い画面（幅480px未満）では、下から [Drawer](drawer.md) で出す。「決定」はDrawerの下の段に入り、いつも見える。ただし400%に拡大したときのように、画面の高さがとても低いと、ボタンもいっしょに動く（Drawerの決まり）
- 部品の全体を `disabled` にした `inline` では、埋まった時間だけに取り消し線が付く
- Forced Colorsでは、選んだ時間はHighlight、埋まった時間と押せないボタンはGrayText

## キーボード

欄はTabで止まり、Enter・Space・押すことで開く。日の間の動きは [DatePickerと同じ](date-picker.md#キーボード)。

| キー | 面の中で |
|---|---|
| 日でEnter、Space | その日を選ぶ。閉じない。フォーカスは日に残る |
| Tab | 日 → 時間 → 「消す」 → 「決定」 → 見出し → 前の月 → 次の月、と面の中を回る |
| 時間で矢印 | 次の空いている時間へ動き、選ぶ。埋まった時間は飛ばす |
| Esc | 開く前の値のまま閉じ、欄に戻る |

`inline` では、見出し → 前の月 → 次の月 → 日 → 時間、の順にTabで移る。矢印で動いた時間は、その場で値になる。

## 読み上げ

- 欄は `role="combobox"`。Selectと同じく、名前・値・必須・エラー・読み取り専用が伝わる
- 日を選ぶと「1月15日（金）の時間 空いている時間は4個です。」のように、下に出たものを読む。空きが無い、確認中、も読む
- 時間の並びは、題名の付いたラジオボタンのまとまり。埋まった時間は「選べない」と伝わる
- `inline` の全体は、`label` の名前の付いたグループ
- 役割と名前は試験で確認した。スクリーンリーダーの実機では未確認

## コントラスト

2027-01-01に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。開いた面の上の値。日の数字は [DatePicker](date-picker.md#コントラスト) と同じ。

| | Light | Dark |
|---|---|---|
| 時間の文字、題名 | 18.99 | 11.16 |
| 選んだ時間の文字 / 面 | 4.56 / 4.56 | 5.52 / 3.49 |
| 代わりの文、下の文 | 8.66 | 6.77 |
| フォーカスの輪 | 18.99 | 11.16 |
| 時間の枠（参考） | 1.66 | 1.62 |
| 埋まった時間（対象外） | 3.18 | 2.74 |

- 選ぶ前の文字は、LightのSunkenの上で4.49になり、4.5に少し足りない。この面にはできるだけ置かない（TextFieldと同じ）
- 欄の枠は、TextFieldと同じく3に届かない。[色の規則5](../pf-08-semantic-color.md) の例外

## Figmaとコードの違い

- 取り消し線は、Figmaでは線の図形、コードでは文字の飾り
- 読み取り専用では、Figmaにアイコンの空の置き場所（16）が残る。コードは置き場所も無い
- `Open` の欄と `Appointment Popup` は別の部品。使うときは、4空けて縦に並べる
- `inline` の形は、`Field Label` の下に `Appointment Calendar` を置いて作る
- `Filled`、`Status`、`Selected` は見た目を見せるための軸で、コードには無い

## Figmaの生成

[DateRangePicker](date-range-picker.md#figmaの生成) の部品を作ってから、同じ2つのスクリプトを流す。

1. `date-range-stage.js slot,slots,apCalendar,apPopup,apPicker`
2. `date-range-doc-stage.js appointment`（ページ）
