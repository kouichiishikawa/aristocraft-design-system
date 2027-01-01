# DateRangePicker（2026-12-31承認）

始まりと終わりの日を、打つか、1つのカレンダーから選ぶ欄。宿泊の日や、集計の期間のように、2つの日が組になるときに使う。

次のときは、ほかの部品にする。

- 日付が1日だけ: [DatePicker](date-picker.md)
- 契約日と解約日のように、別々に決まり、遠く離れることもある2つの日: DatePickerを2つ並べる
- 決まった期間から選ぶだけ（「今月」「先月」「今年」）: [Select](select.md)
- 時刻も要る: [DateTimePicker](date-time-picker.md)（自由に決める）か [AppointmentPicker](appointment-picker.md)（空きから選ぶ）

時刻、2か月を並べる形、くり返し、祝日のデータは持たない。

Figma: `Date Range Picker` ページ（601:4532）の `Date Range Picker`（601:8225、42 variant）。中の部品の `Calendar Range`（601:5915、2）、`Calendar Range Day`（601:4685、22）、`Picker Footer`（601:6398、2）、`Date Range Popup`（601:6399）は、同じページのPartsにある。コード: `packages/ui/src/components/DateRangePicker/`（カレンダーと、出てくる面は [DatePicker](date-picker.md) と同じもの。土台はBase UIのPopover）。

## 使い方

```tsx
import { DateRangePicker } from '@aristocraft/ui';

<DateRangePicker label="宿泊する日" startName="checkin" endName="checkout" required error={errors.stay}
  min="2027-01-04" isDateUnavailable={(date) => booked.includes(date)} countLabel={({ nights }) => `${nights}泊`} />

<DateRangePicker label="集計の期間" value={range} onValueChange={setRange} max={today}
  presets={[{ label: '過去7日', value: { start: '2027-01-09', end: '2027-01-15' } }]} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 欄の上に出る。2つの日で1つ。カレンダーの名前にもなる |
| `value`、`defaultValue`、`onValueChange` | `{ start, end }`。どちらも `YYYY-MM-DD` の文字 | 2つとも `''` | 2つとも入っているか、2つとも空。**片方だけの値は無い** |
| `startName`、`endName`、`form` | 文字列 | 無し | フォームで送る名前。日ごとに `YYYY-MM-DD` で送る |
| `min`、`max`、`isDateUnavailable` | | 無し | [DatePickerと同じ](date-picker.md#使い方) |
| `allowUnavailableInside` | `true`、`false` | `false` | 選べない日をまたぐ期間を許す（下） |
| `presets` | `{ label, value }` の配列 | 無し | 1回で選べる期間。カレンダーの上にボタンで並ぶ |
| `countLabel` | `({ days, nights }) => string` | 無し | 期間の文の後ろに付く長さ。1泊2日は `days` が2、`nights` が1 |
| `locale`、`words`、`firstDayOfWeek`、`today`、`size` | | | [DatePickerと同じ](date-picker.md#使い方) |
| `onBlur` | 関数（引数なし） | 無し | 欄の全体から離れたとき。2つの日の間の移動や、カレンダーを開いただけでは呼ばない |
| `hideLabel`、`description`、`error`、`required`、`disabled`、`readOnly` | | | [TextFieldと同じ](text-field.md#使い方)。`error` は期間に1つ |

`ref` は始まりの `<input>` に付く。エラーのときに、そこへフォーカスを移せる。`className`・`style`・`id` など、ほかのpropsは一番外の要素に付く。

値は時刻を持たない文字なので、時差や夏時間でずれない。`Date` に変えて表示しない（[理由](date-picker.md#使い方)）。

### カレンダーで選ぶ

始まりの日、終わりの日の順に押し、「決定」で決まる。**「決定」を押すまで、欄の値は変わらない。**

| すること | 動き |
|---|---|
| 1つ目の日だけを押した | 下の文は「1月29日〜」。「決定」はまだ押せない |
| 終わりに、始まりより前の日を押した | 2つを入れ替える |
| 同じ日を2回押した | その1日だけの期間になる |
| 2つとも選んだあとに、また日を押した | その日を始まりにして、選び直す |
| 「消す」 | カレンダーの中の選択だけが消える。続けて「決定」を押すと、欄も空になる |
| 開いている間に、選んだ期間が選べなくなった | 「決定」が押せなくなる。選び直すと押せる。もともとの値のままなら押せて、何も変わらない |
| 「決定」を押さずに閉じた（Esc、外を押す） | 開く前の値に戻る |
| 近道を押した | 2つの日が入り、終わりの日の月が出る。「決定」で決まる |

欄に打ちかけの日付があるときは、カレンダーがそれを引き継ぐ。始まりだけでもよい。

### 打つ

書き方は [DatePickerと同じ](date-picker.md#打った文字)。2つの日は、**欄の全体から離れるか、Enterを押したとき**に決まる。始まりを打って終わりへ移っただけでは、まだ決まらない。

使えない期間は、文字を消さずに残し、下にエラーを1つ出す。値は2つとも空になり、フォームの送信も止まる。間違っている側の `<input>` だけに `aria-invalid` が付く。

| | エラー |
|---|---|
| 片方だけ | 終わりの日も入力してください。 |
| 終わりが前 | 終わりは、始まりの日以降にしてください。打ったときは入れ替えない。打ち間違いのことがあるため |
| 間に選べない日がある | 間の1月20日が選べません。ほかの期間を入力してください。 |

1日ずつのエラー（読めない、範囲の外、選べない）が、この3つより先に出る。どれも、使う側の `error` より先。

渡した期間の始まりか終わりが選べないとき（`min`・`max` の外も）と、間に選べない日があるときも、送信を止め、欄の全体を離れるかEnterを押したあとにエラーを出す。動きは [DatePickerと同じ](date-picker.md#渡した日付が選べないとき)。2つとも選べなければ、始まりのエラーが先。`allowUnavailableInside` を付けると、間の日では止めない。

### 選べない日をまたぐ

初めは許さない。宿泊のように、間の日も空いていないと困ることが多いため。始まりを押すと、次の選べない日より先は、押せない日に変わる。戻るには「消す」を押す。

休暇の申請のように、休みの日をまたいでよいときは、`allowUnavailableInside` を付ける。始まりと終わりの日には、どちらの設定でも選べない日を使えない。

### 近道と長さ

- 近道は渡したときだけ出る。4個くらいまで。範囲の外の日や、またげない日を含むものは押せない
- 「過去7日」に今日を入れるかは、使う側が決めて、日付にして渡す
- 長さの言葉（「4泊」「5日間」）は、使う側が `countLabel` で書く。部品は、泊なのか日間なのかを知らない

## 見た目

欄の状態と寸法は [TextFieldと同じ](text-field.md#見た目)。形は `rounded` だけ。1つの枠に2つの日付と「〜」が並び、間は6。日付の場所は、一番広い日付の幅を先に取るので、打つ間に「〜」が動かない。

面・日・見出し・動きは [DatePickerと同じ](date-picker.md#見た目)。足したもの:

| | 値 |
|---|---|
| 両端の日 | 選んだ日と同じ丸（background.brand.bold） |
| 期間の帯 | background.neutral.selected。高さは日と同じ。週の端では角を丸くする |
| 月をまたぐ帯 | 月の1日の前と、末日の後ろは、丸めずにまっすぐ切る。続きがあることを示す |
| 候補の線 | 終わりを選ぶ前に、指している日までを1pxのborder.defaultで囲む。マウスとキーボードだけ |
| 下の帯 | 高さ64、上に1pxのborder.subtle。左に期間の文（font.label.md、text.subtle）、右に「消す」と「決定」（`sm`）。文は2行まで入り、選んでも高さは変わらない |
| 近道 | カレンダーの上に、`sm` のボタン。間8 |

- カレンダーはいつも1か月。パソコンでも2つ並べない
- 狭い画面（幅480px未満）では、下から [Drawer](drawer.md) で出す。期間の文はカレンダーの下、2つのボタンはDrawerの下の段に入る。カレンダーが長くてもボタンは見えている。ただし、400%に拡大したときのように画面の高さがとても低いと、ボタンもいっしょに動く（Drawerの決まり）
- 期間の文は、年をまたいでも年を書かない。1年以上の期間だけ、年を付ける
- 帯は薄く、図形の基準の3に届かない。両端の丸、期間の文、読み上げでも分かる（本人の決定、2026-12-31）
- Forced Colorsでは、帯の地の代わりに線が出る。押せないボタンはGrayText

## キーボード

欄の中は、始まり → 終わり → カレンダーのボタン、の順にTabで移る。日の間の動きは [DatePickerと同じ](date-picker.md#キーボード)。違うのは次の3つ。

| キー | カレンダーで |
|---|---|
| Enter、Space | 始まり、終わりの順に選ぶ。閉じない |
| Tab | 日 → 「消す」 → 「決定」 → 近道（あるとき） → 見出し → 前の月 → 次の月、と面の中を回る。押せないボタンにも止まる |
| Esc | 開く前の値のまま閉じ、ボタンに戻る |

## 読み上げ

- 欄の全体は、`label` の名前の付いたグループ。2つの `<input>` は「宿泊する日、始まり」「宿泊する日、終わり」
- 日は「2027年1月13日水曜日、始まりの日」のように読む。ほかに「終わりの日」「始まりと終わりの日」「期間の中」。両端と間の日は `aria-selected`
- 下の文は、変わるたびに読む。始まりだけのときは「1月29日〜」の後ろに「終わりの日を選んでください。」が付く（画面には出ない）
- ボタンは「カレンダーを開く」。選んだあとは「日付を変更、…から…まで」
- 役割と名前は試験で確認した。スクリーンリーダーの実機では未確認

## コントラスト

2026-12-31に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。欄と日の数字は [DatePicker](date-picker.md#コントラスト) と同じ。

| | Light | Dark |
|---|---|---|
| 帯の上の数字 | 16.96 | 8.84 |
| 両端の日の数字 / 丸 | 4.56 / 4.56 | 5.52 / 3.49 |
| 期間の文 | 8.66 | 6.77 |
| 近道と「消す」の文字 / 「決定」の文字 | 16.96 / 4.56 | 10.18 / 5.52 |
| 欄の間の「〜」 | 6.32 | 6.77 |
| 帯 / 候補の線（まわりと） | 1.11 / 1.65 | 1.26 / 1.62 |

- 入力例の文字は、LightのSunkenの上で4.49になり、4.5に少し足りない。この面にはできるだけ置かない（TextFieldと同じ）
- 欄の枠は、TextFieldと同じく3に届かない。[色の規則5](../pf-08-semantic-color.md) の例外

## Figmaとコードの違い

- 帯は、Figmaでは日ごとに一部ずつ置き、コードでは週ごとに1本を敷く。スマホの幅では、そのために日の場所が最大1.5pxずれる
- 「〜」と終わりの日の場所は、Figmaでは今の文字の幅、コードでは一番広い日付の幅で決まる
- `Open` の欄と `Date Range Popup` は別の部品。使うときは、4空けて縦に並べる
- スマホの形は、`Drawer` の `Content` に `Calendar Range`（Size=Large）、`Actions` に2つのボタンを入れて作る
- `Filled`、`Range`、`Preview`、`Ready` は見た目を見せるための軸で、コードには無い

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. [DatePickerの3つ](date-picker.md#figmaの生成)（先に無いと止まる）
2. `date-range-stage.js rangeDay,calendarRange,footer,rangePopup,rangePicker`
3. `date-range-doc-stage.js range`（ページ）

同じスクリプトは、[AppointmentPicker](appointment-picker.md#figmaの生成) と [DateTimePicker](date-time-picker.md#figmaの生成) の部品とページも作る。
