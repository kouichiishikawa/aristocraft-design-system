# DatePicker（2026-12-31承認）

日付を1日、打つか、カレンダーから選ぶ欄。希望日や、作品の公開日のように、近い日付を選ぶときに使う。

次のときは、ほかの部品にする。

- 「今すぐ」「1時間後」「明日」のように、決まった選択肢で足りる: [Select](select.md)
- 始まりと終わりの2つの日: [DateRangePicker](date-range-picker.md)
- 日付と時刻: [DateTimePicker](date-time-picker.md)。空いている時間から選ぶ予約は [AppointmentPicker](appointment-picker.md)
- 年と月だけ: Selectを2つ並べる
- 誕生日のように、カレンダーで探すと遠い日付: 年・月・日を別々に打つ [DateField](date-field.md)

時刻、和暦、祝日のデータは持たない。

Figma: `Date Picker` ページ（592:17489）の `Date Picker`（592:19881、42 variant）。中の部品の `Calendar`（592:18371、4）、`Calendar Day`（592:17682、32）、`Calendar Month`（592:17711、8）、`Calendar Heading`（592:17750、6）、`Date Picker Popup`（592:18372）は、同じページのPartsにある。コード: `packages/ui/src/components/DatePicker/`（土台はBase UIのPopover。欄は [TextField](text-field.md)、狭い画面の面は [Drawer](drawer.md)）。

## 使い方

```tsx
import { DatePicker } from '@aristocraft/ui';

<DatePicker label="公開日" name="date" required description="月曜は選べません。" error={errors.date}
  min="2027-01-04" max="2027-03-31" isDateUnavailable={(date) => closed.includes(date)} />

<DatePicker label="Date" locale="en-US" value={date} onValueChange={setDate} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 欄の上に出る。カレンダーの名前（「公開日を選ぶ」）にもなる |
| `value`、`defaultValue`、`onValueChange` | `YYYY-MM-DD` の文字 | `''` | `value` を渡すと、使う側が値を持つ |
| `min`、`max` | `YYYY-MM-DD` | 無し | この日も選べる |
| `isDateUnavailable` | `(date) => boolean` | 無し | 休みや、埋まった日。日ごとに呼ぶので、時間の掛かる処理を入れない |
| `renderDay` | `(date) => ReactNode` | 無し | 数字の下の、短い印（下） |
| `locale` | `ja-JP`、`en-US` など | `ja-JP` | 日付の書き方と、部品が出す言葉。`ja` は日本語、ほかは英語 |
| `words` | 言葉の一部 | 無し | 日本語と英語のほかの画面や、言い回しを変えるとき |
| `firstDayOfWeek` | `0`（日曜）〜`6` | `0` | 週の始まり |
| `today` | `YYYY-MM-DD` | 見ている人の今日 | 点の付く日。店の場所の今日にそろえるときに渡す |
| `size` | `sm`、`md`、`lg` | `md` | 32・40・48 |
| `onBlur` | 関数（引数なし） | 無し | 欄から離れたとき。カレンダーを開いただけでは呼ばない |
| `hideLabel`、`description`、`error`、`required`、`disabled`、`readOnly` | | | [TextFieldと同じ](text-field.md#使い方)。読み取り専用はボタンも出ない |

`className` と `style` は一番外の要素に、`ref`・`id` など、ほかのpropsは欄の `<input>` に付く。フォームには `name` で `YYYY-MM-DD` が送られる。

**値は時刻を持たない文字。**`new Date('2027-01-15')` は世界標準時の0時なので、日本より西の地域では前の日になる。この部品の値を `Date` に変えて表示しない。

### 打った文字

- 年が先の書き方は、どの言葉の画面でも読む。`2027-1-5`、`2027.1.5`、`2027年1月5日`、全角の数字も読める。年は4桁
- 英語の画面では、`1/5/2027`（`en-US`）や `5/1/2027`（`en-GB`）も、その地域の順で読む
- 欄を離れるかEnterを押すと、`2027/01/05` の形にそろう
- 読めない文字や選べない日は、**消さずに残し**、下にエラーを出す。値は空になり、フォームの送信も止まる
- エラーは1つだけ出す。順番は、日付として読めない、無い日付（2月30日）、範囲の外、選べない日。どれも、使う側の `error` より先に出る

### 渡した日付が選べないとき

`value` や `defaultValue` で渡した日付も、`min`・`max` の外か、選べない日（`isDateUnavailable`）なら、打った日付と同じように扱う。決めたあとに埋まった日も同じ。

- フォームの送信は、エラーを出す前でも止まる。エラーは、欄を離れるかEnterを押したあとに出す。開いた直後には出さない
- 渡した値は、部品が勝手に消さない。アプリが選べる日付に変えれば、エラーは消える
- `readOnly` と `disabled` では、使う人が直せないので、止めず、エラーも出さない
- あとから `min`・`max` や選べない日が変わったら、新しい内容で確認し直す。決まっている値は変えない。打った文字がエラーで残っていて、選べる日になったら、その日付が値になり、`onValueChange` が呼ばれる
- `isDateUnavailable` は、描くたびに新しい関数を渡してよい。比べるのは関数ではなく、答えのほう
- **決まっている日を変更する画面では、今の日を「選べる」と答える。**自分の予約で埋まっている日を選べない日にすると、何も変えずに送れなくなる
- `noValidate` を付けたフォームは、ブラウザが止めない。送る前に `form.reportValidity()` を呼ぶと、欄にフォーカスが移り、理由が出る。`form.checkValidity()` だけでは、使う人には何も見えない

### 印

`renderDay` で、数字の下に「○」「残3」のような印を足せる。**2文字まで。**マスは40なので、長いと隣にかかる。印は読み上げにも入る。「○」だけでは意味が伝わらないので、見えない文字で「空きあり」を足すか、欄の説明に書く。

## 見た目

欄の状態と寸法は [TextFieldと同じ](text-field.md#見た目)。形は `rounded` だけ。右端のボタンは `sm`・`md` で32、`lg` で40。`sm` では欄の端に付き、`md` と `lg` では端から4空ける。開いている間は、枠がフォーカス中と同じ2pxになる。

| | 値 |
|---|---|
| 場所 | 欄の4px下、左端をそろえる。下に場所が無いときは上 |
| 面 | elevation.surface.overlay、1px border.subtle、elevation.shadow.floating、角丸radius.400 = 16、余白16。幅312 |
| 見出し | 「2027年1月」と矢印。高さ32。押すと月の一覧に変わり、もう一度押すと戻る |
| 日 | 40の丸。行の間4。**いつも6行分の高さ**なので、月を移っても、前後のボタンの場所が動かない |
| 月 | 3列 × 4行。高さ44、角丸radius.300 = 12 |
| 動き | 開くときはenter、閉じるときはexit。動きを減らす設定では、100msのフェードだけ |

| 日の状態 | 見た目 |
|---|---|
| 選んだ日 | background.brand.boldの丸に、text.inverse |
| 今日 | 数字の下に4の点。印があるときは、数字の上 |
| 選べない日 | text.disabledと、取り消し線 |
| 指している日 | background.neutral.subtle.hovered |
| フォーカス | 2px外に2pxの輪 |

- 狭い画面（幅480px未満）では、欄の下でなく、下から [Drawer](drawer.md) で出す。マスは44。「決定」のボタンは無く、日を押すと決まる
- 形は開くときの画面の幅で決め、開いている間は変えない
- 土日の色分けはしない。青と赤は、選んだ日とエラーに見えるため
- Forced Colorsでは、選んだ日はHighlight、選べない日はGrayTextと線で区別する

## キーボード

欄では文字を打つ。次のTabでカレンダーのボタンに移り、EnterかSpaceで開く。

| キー | カレンダーで |
|---|---|
| 左・右、上・下 | 前後の日、前後の週 |
| Home、End | 週の初めと終わり |
| PageUp、PageDown | 前後の月。Shiftと合わせると前後の年 |
| Enter、Space | 選んで閉じ、ボタンに戻る |
| Esc | 選ばずに閉じ、ボタンに戻る |
| Tab | 見出し → 前の月 → 次の月 → 日、と面の中を回る。日で止まるのは1つだけ |

月の一覧では、左右で前後の月、上下で3か月、Home・Endで行の端、PageUp・PageDownで前後の年へ移る。

選べない日にも、矢印で移れる。読み上げで、あることと選べないことが伝わるようにするため（Selectと同じ）。`min` と `max` の外へは移れない。押しても選ばれず、移れる一番近い日にフォーカスが移る。

## 読み上げ

- ボタンは「カレンダーを開く」。選んだあとは「日付を変更、2027年1月15日金曜日」
- カレンダーは `role="dialog"`、日の表は `role="grid"`。日は「2027年1月15日金曜日」と読み、選んだ日・今日・選べないことも伝わる
- 前後のボタンで月を移ると、「2027年2月」と知らせる
- 開いている間は、後ろのページは読み上げの対象から外れる。キーボードの無いスマホの読み上げのために、見えない「閉じる」がある
- 役割と名前は試験で確認した。スクリーンリーダーの実機では未確認

## コントラスト

2026-12-31に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。置ける面のうち、一番低いもの。

| | Light | Dark |
|---|---|---|
| 日・月の数字、見出し | 18.99 | 11.16 |
| 曜日、印、見出しの矢印 | 8.66 | 6.77 |
| 選んだ日・月の数字と印 | 4.57 | 5.52 |
| 選んだ日・月の丸と面（まわりと） | 4.57 | 3.50 |
| 今日の点 / 選んだ日の上 | 15.83 / 4.57 | 8.78 / 5.52 |
| フォーカスの輪 | 18.99 | 11.16 |
| 欄のカレンダーのアイコン / 指しているとき | 11.56 / 10.38 | 8.78 / 8.02 |
| 選べない日（基準の対象外） | 3.18 | 2.74 |

欄の枠は、TextFieldと同じく3に届かない。[色の規則5](../pf-08-semantic-color.md) の例外。

## Figmaとコードの違い

- `Filled` は、入力の前と後の文字の色を見せるための軸で、コードには無い
- `Open` の欄と `Date Picker Popup` は別の部品。使うときは、4空けて縦に並べる
- スマホの形は、`Drawer` の `Content` に `Calendar`（Size=Large）を入れて作る
- 月ごとの日にちの並びは、`Calendar Day` の `Number` と `Show Number` を変えて作る。4〜5週の月は `Show Week 5`・`Show Week 6` を消す
- 選べない日の線は、Figmaでは1pxの四角、コードでは取り消し線

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `text-field-stage.js` と `icon-button-stage.js`（先に無いと止まる）
2. `date-picker-stage.js all`（`day` → `month` → `heading` → `calendar` → `popup` → `picker` の順に、1つずつでもよい）
3. `date-picker-doc-stage.js`（ページ）
