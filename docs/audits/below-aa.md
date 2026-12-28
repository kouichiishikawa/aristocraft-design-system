# WCAG 2.2 AAに届かない組

`packages/ui/audit/run/report.ts` が書いた文書。273件。要る比は、文字が4.5、図形・枠・印が3。比は切り捨て。まとめと案の理由は [README.md](README.md)。

## K1 入力欄・Select・Checkbox・Radioの薄い枠

案: 承知（140件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Checkbox | オフ | 形（枠） | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Checkbox | オフ | 形（枠） | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Checkbox | オフ | 形（枠） | pressed | Light Default 2.05 / 38.4、Light Sunken 2.00 / 32.6、Light Raised 2.07 / 40.6、Light Overlay 2.07 / 40.6、Dark Default 1.95 / -9.5、Dark Sunken 1.79 / 0.0、Dark Raised 2.04 / -12.6、Dark Overlay 1.95 / -14.3 |
| Checkbox | オフ | 形（枠） | focused | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Radio | オフ | 形（枠） | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Radio | オフ | 形（枠） | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Radio | オフ | 形（枠） | pressed | Light Default 2.05 / 38.4、Light Sunken 2.00 / 32.6、Light Raised 2.07 / 40.6、Light Overlay 2.07 / 40.6、Dark Default 1.95 / -9.5、Dark Sunken 1.79 / 0.0、Dark Raised 2.04 / -12.6、Dark Overlay 1.95 / -14.3 |
| Radio | オフ | 形（枠） | focused | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | default | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | filled | Light Default 1.64 / 27.5、Light Sunken 1.61 / 23.2、Light Raised 1.65 / 29.0、Light Overlay 1.65 / 29.0、Dark Default 1.55 / 0.0、Dark Sunken 1.40 / 0.0、Dark Raised 1.63 / -7.5、Dark Overlay 1.62 / -9.4 |
| Select | 欄 | 枠 | hovered | Light Default 1.83 / 33.0、Light Sunken 1.79 / 27.9、Light Raised 1.84 / 34.6、Light Overlay 1.84 / 34.6、Dark Default 1.70 / 0.0、Dark Sunken 1.52 / 0.0、Dark Raised 1.76 / -9.3、Dark Overlay 1.75 / -11.4 |
| Select | 一覧・いくつも・選んでいない | 四角（枠） | default | Light 一覧 1.65 / 29.0、Dark 一覧 1.62 / -9.4 |
| Select | 一覧・いくつも・選んでいない | 四角（枠） | highlighted | Light 一覧 1.80 / 29.4、Dark 一覧 1.66 / -11.6 |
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

## C1 DarkのOverlayの上の、赤い文字（エラーの文と必須の*）

案: 直す（62件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Checkbox | オフ | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | 必須の* | pressed | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | オフ | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | pressed | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | オン | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | pressed | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| Checkbox | 一部 | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| CheckboxGroup | まとまり | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| CheckboxGroup | まとまり | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| CheckboxGroup | まとまり | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| CheckboxGroup | まとまり | 必須の* | disabled | Dark Overlay 4.25 / -41.4 |
| CheckboxGroup | まとまり | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| RadioGroup | まとまり | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| RadioGroup | まとまり | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| RadioGroup | まとまり | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| RadioGroup | まとまり | 必須の* | disabled | Dark Overlay 4.25 / -41.4 |
| RadioGroup | まとまり | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | filled | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | open | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | disabled | Dark Overlay 4.25 / -41.4 |
| Select | 欄 | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | filled | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | invalid+focused | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | エラーの文 | invalid+focused | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | disabled | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| TextField | ふつう | 必須の* | readOnly（空） | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | default | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | filled | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | hovered | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | focused | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | invalid | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | エラーの文 | invalid | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | invalid+focused | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | エラーの文 | invalid+focused | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | disabled | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | readOnly | Dark Overlay 4.25 / -41.4 |
| TextArea | ふつう | 必須の* | readOnly（空） | Dark Overlay 4.25 / -41.4 |

## C2 LightのSunkenの上の、入力例と選ぶ前の文字

案: 文書に書く（17件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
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

## C3 読み取り専用で、選んでいないCheckboxとRadioの形

案: 本人に聞く（16件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Checkbox | オフ | 形（地） | readOnly | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.06 / 0.0、Dark Sunken 1.04 / 0.0、Dark Raised 1.07 / 0.0、Dark Overlay 1.09 / 0.0 |
| Radio | オフ | 形（地） | readOnly | Light Default 1.12 / 0.0、Light Sunken 1.11 / 0.0、Light Raised 1.11 / 0.0、Light Overlay 1.11 / 0.0、Dark Default 1.06 / 0.0、Dark Sunken 1.04 / 0.0、Dark Raised 1.07 / 0.0、Dark Overlay 1.09 / 0.0 |

## C4 Selectの開いた一覧で、今いる項目の印

案: 本人に聞く（16件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Select | 一覧・1つだけ・選んでいない | 今いる項目の地（フォーカスの印） | highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・1つだけ・選んでいない | 今いる項目の地（フォーカスの印） | disabled+highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・1つだけ・選んだ | 今いる項目の地（フォーカスの印） | highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・1つだけ・選んだ | 今いる項目の地（フォーカスの印） | disabled+highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・いくつも・選んでいない | 今いる項目の地（フォーカスの印） | highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・いくつも・選んでいない | 今いる項目の地（フォーカスの印） | disabled+highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・いくつも・選んだ | 今いる項目の地（フォーカスの印） | highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |
| Select | 一覧・いくつも・選んだ | 今いる項目の地（フォーカスの印） | disabled+highlighted | Light 一覧 1.27 / 13.5、Dark 一覧 1.26 / 0.0 |

## C5 ButtonとIconButtonの、オンとオフの違い

案: 本人に聞く（16件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Button | オン | オンとオフの色の差 | default | Light Default 2.58 / -19.6、Light Sunken 2.58 / -19.6、Light Raised 2.58 / -19.6、Light Overlay 2.58 / -19.6、Dark Default 1.92 / 30.8、Dark Sunken 1.92 / 30.8、Dark Raised 1.92 / 30.8、Dark Overlay 1.92 / 30.8 |
| IconButton | オン | オンとオフの色の差 | default | Light Default 2.58 / -19.6、Light Sunken 2.58 / -19.6、Light Raised 2.58 / -19.6、Light Overlay 2.58 / -19.6、Dark Default 1.92 / 30.8、Dark Sunken 1.92 / 30.8、Dark Raised 1.92 / 30.8、Dark Overlay 1.92 / 30.8 |

## C6 LightのSunkenの上の、Avatarの「離席中」の印

案: 文書に書く（1件）

| 部品 | 種類 | 測ったもの | 状態 | 届かない面（比 / APCA） |
| --- | --- | --- | --- | --- |
| Avatar | away | 印 | 状態の印 | Light Sunken 2.73 / 44.4 |
