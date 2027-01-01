# DateTimePicker（2026-12-31承認）

日付の欄と時刻の一覧を並べ、1つの値にする欄。公開や締め切りのように、**時刻を自由に決める**ときに使う。

次のときは、ほかの部品にする。

- 空いている時間から選ぶ予約: [AppointmentPicker](appointment-picker.md)
- 日付だけ: [DatePicker](date-picker.md)
- 時刻だけ: [Select](select.md)

秒、時差の選択、2つの日時の組、くり返しは持たない。

Figma: `Date Time Picker` ページ（602:9783）の `Date Time Picker`（602:10882、24 variant）。日付は `Date Picker`、時刻は `Select` のインスタンス。コード: `packages/ui/src/components/DateTimePicker/`（日付は [DatePicker](date-picker.md) の欄とカレンダー、時刻は [Select](select.md)）。

## 使い方

```tsx
import { DateTimePicker } from '@aristocraft/ui';

<DateTimePicker label="公開する日時" name="publishAt" required min="2027-01-06T15:00"
  description="日本時間で公開します。" error={errors.publishAt} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 2つの欄の上に1つ出る |
| `value`、`defaultValue`、`onValueChange` | `YYYY-MM-DDTHH:mm` の文字 | `''` | 2つがそろったときだけ入る。**片方だけの値は無い** |
| `step` | 分の数 | `30` | 一覧に並ぶ時刻の間隔。0:00から数える。`15` なら96個になる |
| `min`、`max` | `YYYY-MM-DD` か `YYYY-MM-DDTHH:mm` | 無し | この日時も選べる。時刻まで書くと、その日の一覧だけで外の時刻が選べなくなる |
| `isDateUnavailable`、`renderDay`、`locale`、`words`、`firstDayOfWeek`、`today`、`size` | | | [DatePickerと同じ](date-picker.md#使い方) |
| `name`、`form` | 文字列 | 無し | フォームで送る名前。値と同じ文字を送る |
| `onBlur` | 関数（引数なし） | 無し | 2つの欄の両方から離れたとき。間の移動や、開いただけでは呼ばない |
| `hideLabel`、`description`、`error`、`required`、`disabled`、`readOnly` | | | [TextFieldと同じ](text-field.md#使い方)。`error` は2つで1つ |

`ref` は日付の `<input>` に付く。

**値は時差を持たない文字。**`Date` に変えないので、時差や夏時間でずれない。夏時間で存在しない時刻（2:30など）も、そのまま残る。どこの時刻かは `description` に書き、実際の瞬間に直すのは、場所を知っているサーバーの側で行う。

### 値が決まるとき

日付か時刻を変えるたびに、2つがそろっていれば値になる。「決定」は無い。

| すること | 動き |
|---|---|
| 片方だけを入れた | 値は `''`。もう片方へ移る間は、エラーを出さない |
| 片方だけで、2つの欄から離れた。または日付でEnterを押した | 「時刻も選んでください。」「日付も入力してください。」 |
| 片方だけで、フォームを送信した | 送信は止まる。エラーを出す前でも同じ |
| 日付を変えた | 時刻は残る |
| 日付を変えたら、時刻が範囲の外になった | 時刻は残し、「この日は、15:00以降の時刻を選んでください。」を出す。値は `''` |
| 日付の文字を全部消した | 時刻もいっしょに消える |
| 一覧の「時刻を消す」 | 時刻だけが消える。`required` のときと、時刻を選ぶ前は出ない |

- 日付の打ち方とエラーは [DatePickerと同じ](date-picker.md#打った文字)。日付のエラーが、時刻のエラーより先に出る。どれも、使う側の `error` より先
- エラーは下に1つ。間違っている側だけに `aria-invalid` が付く。使う側の `error` では、2つとも赤くなる
- 渡した値の時刻が間隔に合わないとき（`13:10` など）は、その時刻も一覧に入れる。勝手に丸めない
- 渡した値が `min`・`max` の外か、選べない日のときも、送信を止め、欄を離れるかEnterを押したあとにエラーを出す。動きは [DatePickerと同じ](date-picker.md#渡した日付が選べないとき)。範囲の端の日で時刻だけが外なら、時刻が赤くなる。このエラーは、2つの欄から離れたあとに出る

## 見た目

2つの欄が8空けて横に並ぶ。幅は日付7、時刻5の割合（312なら177と127）。枠・状態・寸法は [TextField](text-field.md#見た目) と [Select](select.md#見た目) のまま。ラベル・説明・エラーは2つの全体に1つずつ。形は `rounded` だけ。

- 日付か時刻が入りきらない幅や文字の大きさでは、時刻が下の行に移る
- 狭い画面（幅480px未満）では、カレンダーを下から [Drawer](drawer.md) で出す。日を押すとすぐ決まって閉じるので、「決定」は無い（DatePickerと同じ）。時刻の一覧は、Selectのまま欄の下に出る
- Forced Colorsと動きを減らす設定は、DatePickerとSelectのまま

## キーボード

日付 → カレンダーのボタン → 時刻、の順にTabで移る。カレンダーの中は [DatePicker](date-picker.md#キーボード)、一覧の中は [Select](select.md#キーボード) と同じ。ラベルを押すと、日付に移る。

## 読み上げ

- 全体は、`label` の名前の付いたグループ。中の2つは「公開する日時、日付」「公開する日時、時刻」
- 説明とエラーは、日付と時刻のどちらに止まっても読む
- 範囲の外の時刻は、一覧で「選べない」と伝わる
- 役割と名前は試験で確認した。スクリーンリーダーの実機では未確認

## コントラスト

色は足していない。日付は [DatePicker](date-picker.md#コントラスト)、時刻は [Select](select.md) と同じ値になることを、2027-01-01に測って確認した（[docs/audits/colors.csv](../audits/colors.csv)）。入力例と選ぶ前の文字が、LightのSunkenの上で4.49になることも同じ。この面にはできるだけ置かない。

## Figmaとコードの違い

- 幅は、Figmaでは整数（177と127）、コードでは7:5の割合（312なら177.33と126.67）
- Figmaの部品は `Default`・`Invalid`・`Disabled`・`Read Only` だけ。乗せている間や開いている間は、中の `Date Picker` と `Select` の側で変える
- `Filled` は見た目を見せるための軸で、コードには無い

## Figmaの生成

先に [DatePicker](date-picker.md#figmaの生成) と [Select](select.md#figmaの生成) の部品が要る。

1. `date-range-stage.js dtPicker`
2. `date-range-doc-stage.js datetime`（ページ）
