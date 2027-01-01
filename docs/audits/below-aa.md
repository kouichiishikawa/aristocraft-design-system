# WCAG 2.2 AAに届かない組

`packages/ui/audit/run/report.ts` が書いた文書。571件。要る比は、文字が4.5、図形・枠・印が3。比は切り捨て。まとめと案の理由は [README.md](README.md)。

## K1 入力欄・Select・日付の5部品・Checkbox・Radioの薄い枠

案: 承知（340件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| AppointmentPicker | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| AppointmentPicker | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| AppointmentPicker | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Checkbox | オフ | 形（枠） | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Checkbox | オフ | 形（枠） | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Checkbox | オフ | 形（枠） | pressed | Light Default 2.05 / 38.4、Light Sunken 2.00 / 32.6、Light Raised 2.07 / 40.6、Light Overlay 2.07 / 40.6、Dark Default 1.95 / -9.5、Dark Sunken 1.79 / 0.0、Dark Raised 2.04 / -12.6、Dark Overlay 1.95 / -14.3 |
| Checkbox | オフ | 形（枠） | focused | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Checkbox | オフ | 形（枠） | readOnly | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Radio | オフ | 形（枠） | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Radio | オフ | 形（枠） | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Radio | オフ | 形（枠） | pressed | Light Default 2.05 / 38.4、Light Sunken 2.00 / 32.6、Light Raised 2.07 / 40.6、Light Overlay 2.07 / 40.6、Dark Default 1.95 / -9.5、Dark Sunken 1.79 / 0.0、Dark Raised 2.04 / -12.6、Dark Overlay 1.95 / -14.3 |
| Radio | オフ | 形（枠） | focused | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Radio | オフ | 形（枠） | readOnly | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DateField | 名前が中 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateField | 名前が上 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateField | 名前が中 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateField | 名前が上 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateField | 名前が中 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DateField | 名前が上 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DatePicker | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DatePicker | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DatePicker | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DateRangePicker | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateRangePicker | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateRangePicker | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DateTimePicker | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 時刻の枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 時刻の枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| DateTimePicker | 欄 | 時刻の枠 | hovered | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 時刻の枠 | focused | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| DateTimePicker | 欄 | 時刻の枠 | open | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Select | 一覧・いくつも・選んでいない | 四角（枠） | default | Light 自分の面 1.65 / 29.0、Dark 自分の面 1.62 / -9.4 |
| Select | 一覧・いくつも・選んでいない | 四角（枠） | highlighted | Light 自分の面 1.82 / 32.2、Dark 自分の面 1.72 / -11.6 |
| TextField | ふつう | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| TextField | ふつう | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| TextField | ふつう | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| TextArea | ふつう | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| TextArea | ふつう | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| TextArea | ふつう | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |

## K2 リンクの色（LightのSunkenと、DarkのOverlayの訪問済み）

案: 承知（5件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Link | default | 文字 | default | Light Sunken 4.47 / 59.3 |
| Link | default | 文字 | focused | Light Sunken 4.47 / 59.3 |
| Link | standalone | 文字 | default | Light Sunken 4.47 / 59.3 |
| Link | standalone | 文字 | focused | Light Sunken 4.47 / 59.3 |
| Link | default | 文字 | visited | Dark Overlay 4.09 / -40.0 |

## C2 LightのSunkenの上の、入力例と選ぶ前の文字

案: 文書に書いた（47件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| AppointmentPicker | 欄 | 選ぶ前の文字 | default | Light Sunken 4.49 / 60.3 |
| AppointmentPicker | 欄 | 選ぶ前の文字 | hovered | Light Sunken 4.03 / 54.1 |
| AppointmentPicker | 欄 | 選ぶ前の文字 | focused | Light Sunken 4.49 / 60.3 |
| AppointmentPicker | 欄 | 選ぶ前の文字 | open | Light Sunken 4.49 / 60.3 |
| AppointmentPicker | 欄 | 選ぶ前の文字 | invalid | Light Sunken 4.49 / 60.3 |
| DatePicker | 欄 | 入力例 | default | Light Sunken 4.49 / 60.3 |
| DatePicker | 欄 | 入力例 | hovered | Light Sunken 4.03 / 54.1 |
| DatePicker | 欄 | 入力例 | focused | Light Sunken 4.49 / 60.3 |
| DatePicker | 欄 | 入力例 | open | Light Sunken 4.49 / 60.3 |
| DatePicker | 欄 | 入力例 | invalid | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 始まりの入力例 | default | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 終わりの入力例 | default | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 始まりの入力例 | hovered | Light Sunken 4.03 / 54.1 |
| DateRangePicker | 欄 | 終わりの入力例 | hovered | Light Sunken 4.03 / 54.1 |
| DateRangePicker | 欄 | 始まりの入力例 | focused | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 終わりの入力例 | focused | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 始まりの入力例 | open | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 終わりの入力例 | open | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 始まりの入力例 | invalid | Light Sunken 4.49 / 60.3 |
| DateRangePicker | 欄 | 終わりの入力例 | invalid | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 入力例 | default | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 選ぶ前の文字 | default | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 入力例 | hovered | Light Sunken 4.03 / 54.1 |
| DateTimePicker | 欄 | 選ぶ前の文字 | hovered | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 入力例 | focused | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 選ぶ前の文字 | focused | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 入力例 | open | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 選ぶ前の文字 | open | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 入力例 | invalid | Light Sunken 4.49 / 60.3 |
| DateTimePicker | 欄 | 選ぶ前の文字 | invalid | Light Sunken 4.49 / 60.3 |
| Select | 欄 | 選ぶ前の文字 | default | Light Sunken 4.49 / 60.3 |
| Select | 欄 | 選ぶ前の文字 | hovered | Light Sunken 4.03 / 54.1 |
| Select | 欄 | 選ぶ前の文字 | focused | Light Sunken 4.49 / 60.3 |
| Select | 欄 | 選ぶ前の文字 | open | Light Sunken 4.49 / 60.3 |
| Select | 欄 | 選ぶ前の文字 | invalid | Light Sunken 4.49 / 60.3 |
| TextField | ふつう | 入力例 | default | Light Sunken 4.49 / 60.3 |
| TextField | ふつう | 入力例 | hovered | Light Sunken 4.03 / 54.1 |
| TextField | ふつう | 入力例 | focused | Light Sunken 4.49 / 60.3 |
| TextField | ふつう | 入力例 | invalid | Light Sunken 4.49 / 60.3 |
| TextField | ふつう | 入力例 | invalid+focused | Light Sunken 4.49 / 60.3 |
| TextField | ふつう | 入力例 | readOnly（空） | Light Sunken 4.03 / 54.1 |
| TextArea | ふつう | 入力例 | default | Light Sunken 4.49 / 60.3 |
| TextArea | ふつう | 入力例 | hovered | Light Sunken 4.03 / 54.1 |
| TextArea | ふつう | 入力例 | focused | Light Sunken 4.49 / 60.3 |
| TextArea | ふつう | 入力例 | invalid | Light Sunken 4.49 / 60.3 |
| TextArea | ふつう | 入力例 | invalid+focused | Light Sunken 4.49 / 60.3 |
| TextArea | ふつう | 入力例 | readOnly（空） | Light Sunken 4.03 / 54.1 |

## C4 Selectの開いた一覧とMenuで、今いる項目の地

案: 承知（30件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Menu | 操作 | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | 操作 | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | 削除 | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | 削除 | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | オン | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | オン | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Menu | 2段目を開いた項目 | 今いる項目の地 | open | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・1つだけ・選んでいない | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・1つだけ・選んでいない | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・1つだけ・選んだ | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・1つだけ・選んだ | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・いくつも・選んでいない | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・いくつも・選んでいない | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・いくつも・選んだ | 今いる項目の地 | highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |
| Select | 一覧・いくつも・選んだ | 今いる項目の地 | disabled+highlighted | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.09 / 0.0 |

## C5 ButtonとIconButtonの、オンとオフの違い

案: 承知（16件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Button | オン | オンとオフの色の差 | default | Light Default 2.58 / -19.6、Light Sunken 2.58 / -19.6、Light Raised 2.58 / -19.6、Light Overlay 2.58 / -19.6、Dark Default 1.92 / 30.8、Dark Sunken 1.92 / 30.8、Dark Raised 1.92 / 30.8、Dark Overlay 1.92 / 30.8 |
| IconButton | オン | オンとオフの色の差 | default | Light Default 2.58 / -19.6、Light Sunken 2.58 / -19.6、Light Raised 2.58 / -19.6、Light Overlay 2.58 / -19.6、Dark Default 1.92 / 30.8、Dark Sunken 1.92 / 30.8、Dark Raised 1.92 / 30.8、Dark Overlay 1.92 / 30.8 |

## C6 LightのSunkenの上の、Avatarの「離席中」の印

案: 文書に書いた（1件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Avatar | away | 印 | 状態の印 | Light Sunken 2.73 / 44.4 |

## C7 SegmentedControlの、選んだ所の白い面と溝の差

案: 承知（32件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| SegmentedControl | 選んだ項目 | 選んだ所の面 | default | Light Default 1.21 / -12.1、Light Sunken 1.52 / -27.6、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.48 / 0.0、Dark Sunken 1.67 / 0.0、Dark Raised 1.21 / 0.0、Dark Overlay 1.09 / 0.0 |
| SegmentedControl | 選んだ項目 | 選んだ所の面 | hovered | Light Default 1.21 / -12.1、Light Sunken 1.52 / -27.6、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.48 / 0.0、Dark Sunken 1.67 / 0.0、Dark Raised 1.21 / 0.0、Dark Overlay 1.09 / 0.0 |
| SegmentedControl | 選んだ項目 | 選んだ所の面 | pressed | Light Default 1.21 / -12.1、Light Sunken 1.52 / -27.6、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.48 / 0.0、Dark Sunken 1.67 / 0.0、Dark Raised 1.21 / 0.0、Dark Overlay 1.09 / 0.0 |
| SegmentedControl | 選んだ項目 | 選んだ所の面 | focused | Light Default 1.21 / -12.1、Light Sunken 1.52 / -27.6、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.48 / 0.0、Dark Sunken 1.67 / 0.0、Dark Raised 1.21 / 0.0、Dark Overlay 1.09 / 0.0 |

## C8 Switchの、オフの薄い溝と、Lightの白い丸

案: 承知（48件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Switch | オフ | 丸 | default | Light Default 1.36 / -20.6、Light Sunken 1.72 / -35.0、Light Raised 1.27 / -15.6、Light Overlay 1.27 / -15.6 |
| Switch | オフ | 溝 | default | Light Default 1.26 / 12.8、Light Sunken 1.25 / 10.7、Light Raised 1.27 / 13.5、Light Overlay 1.27 / 13.5、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |
| Switch | オフ | 丸 | hovered | Light Default 1.77 / -36.7、Light Sunken 2.21 / -48.4、Light Raised 1.65 / -32.7、Light Overlay 1.65 / -32.7 |
| Switch | オフ | 溝 | hovered | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Switch | オフ | 丸 | pressed | Light Default 1.77 / -36.7、Light Sunken 2.21 / -48.4、Light Raised 1.65 / -32.7、Light Overlay 1.65 / -32.7 |
| Switch | オフ | 溝 | pressed | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Switch | オフ | 丸 | focused | Light Default 1.36 / -20.6、Light Sunken 1.72 / -35.0、Light Raised 1.27 / -15.6、Light Overlay 1.27 / -15.6 |
| Switch | オフ | 溝 | focused | Light Default 1.26 / 12.8、Light Sunken 1.25 / 10.7、Light Raised 1.27 / 13.5、Light Overlay 1.27 / 13.5、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |

## C9 DarkのSwitchの、オンに乗せている間と押している間の白い丸

案: 文書に書いた（8件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Switch | オン | 丸 | hovered | Dark Default 2.64 / -56.4、Dark Sunken 2.64 / -56.4、Dark Raised 2.64 / -56.4、Dark Overlay 2.64 / -56.4 |
| Switch | オン | 丸 | pressed | Dark Default 2.06 / -44.7、Dark Sunken 2.06 / -44.7、Dark Raised 2.06 / -44.7、Dark Overlay 2.06 / -44.7 |

## C10 LightのSunkenの上の、Card（枠なし・枠線）の下の段

案: 文書に書いた（8件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Card | plain | 下の段 | default | Light Sunken 4.49 / 60.3 |
| Card | plain | 下の段 | hovered | Light Sunken 4.49 / 60.3 |
| Card | plain | 下の段 | pressed | Light Sunken 4.49 / 60.3 |
| Card | plain | 下の段 | focused | Light Sunken 4.49 / 60.3 |
| Card | outlined | 下の段 | default | Light Sunken 4.49 / 60.3 |
| Card | outlined | 下の段 | hovered | Light Sunken 4.49 / 60.3 |
| Card | outlined | 下の段 | pressed | Light Sunken 4.49 / 60.3 |
| Card | outlined | 下の段 | focused | Light Sunken 4.49 / 60.3 |

## C11 Tabsの、選んだ所の灰色の面と、まわりの面の差

案: 承知（32件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Tabs | 選んだ見出し | 選んだ所の面 | default | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |
| Tabs | 選んだ見出し | 選んだ所の面 | hovered | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |
| Tabs | 選んだ見出し | 選んだ所の面 | pressed | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |
| Tabs | 選んだ見出し | 選んだ所の面 | focused | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.19 / 0.0、Dark Sunken 1.13 / 0.0、Dark Raised 1.26 / 0.0、Dark Overlay 1.26 / 0.0 |

## C12 DateRangePickerの、期間の帯と候補の線

案: 承知（4件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| DateRangePicker | カレンダー | 帯 | selected | Light 自分の面 1.11 / 0.0、Dark 自分の面 1.26 / 0.0 |
| DateRangePicker | カレンダー | 候補の線 | selected（候補） | Light 自分の面 1.65 / 29.0、Dark 自分の面 1.62 / -9.4 |
