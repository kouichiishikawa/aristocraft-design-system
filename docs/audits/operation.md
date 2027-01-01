# 部品ごとの操作と拡大の記録

`packages/ui/audit/run/report.ts` が書いた文書。まとめは [README.md](README.md)。

## キーボードとフォーカスの輪

マウスを使わず、前のボタンからTabで入り、操作し、Tabで出て、Shift+Tabで戻る。輪は、フォーカスの前と後の画像で3:1以上変わった画素を数え、部品のまわりを2pxで囲む量（まわりの長さ × 2の8割）と比べる。

| 部品 | 試したこと | 押したキー | Light | Dark |
| --- | --- | --- | --- | --- |
| Accordion | いくつでも開く | Tab → Enter → Tab → Enter → Tab → Enter、Space → Tab → Space → Space | 操作できる。輪 4991（要る量 4096） | 操作できる。輪 5015（要る量 4096） |
| Accordion | 1つだけ開く | Tab、Tab、Tab、Tab → Enter → Enter | 操作できる。輪 4991（要る量 4096） | 操作できる。輪 5015（要る量 4096） |
| AppointmentPicker | 日と時間を選ぶ | Tab → Enter → ArrowRight、Enter → Tab → ArrowRight → Tab → Tab → Enter → Space → ArrowRight、Enter、Escape | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| AppointmentPicker | ページに置く形 | Tab、Tab、Tab、Tab → Enter → Tab → Space | 操作できる。輪 604（要る量 457） | 操作できる。輪 624（要る量 457） |
| AppointmentPicker | 読み取り専用 | Tab → Enter | 操作できる。輪 5026（要る量 4045） | 操作できる。輪 5042（要る量 4045） |
| Banner | ボタンと× | Tab → Enter → Tab → Space → Tab | 操作できる。輪 365（要る量 269） | 操作できる。輪 385（要る量 269） |
| Banner | Enterで閉じる | Tab → Enter | 操作できる。輪 285（要る量 205） | 操作できる。輪 305（要る量 205） |
| Banner | Spaceで閉じる | Tab → Space | 操作できる。輪 285（要る量 205） | 操作できる。輪 305（要る量 205） |
| Button | ふつう | Tab → Enter → Space | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Button | フォーカスできる無効 | Tab → Enter、Space | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Button | 処理中 | Tab → Enter、Space | 操作できる。輪 501（要る量 390） | 操作できる。輪 527（要る量 390） |
| Card | plain | Tab → Enter → Tab → Enter → Space | 操作できる。輪 2519（要る量 2016） | 操作できる。輪 2549（要る量 2016） |
| Card | outlined | Tab → Enter → Tab → Enter → Space | 操作できる。輪 2455（要る量 1952） | 操作できる。輪 2497（要る量 1952） |
| Card | elevated | Tab → Enter → Tab → Enter → Space | 操作できる。輪 2455（要る量 1952） | 操作できる。輪 2497（要る量 1952） |
| Card | cover | Tab → Enter → Tab → Enter → Space | 操作できる。輪 2627（要る量 2091） | 操作できる。輪 2669（要る量 2091） |
| Checkbox | ふつう | Tab → Space → Space | 操作できる。輪 204（要る量 128） | 操作できる。輪 208（要る量 128） |
| Checkbox | 読み取り専用 | Tab → Space | 操作できる。輪 204（要る量 128） | 操作できる。輪 208（要る量 128） |
| CheckboxGroup | ふつう | Tab → Space → Tab、Space | 操作できる。輪 204（要る量 128） | 操作できる。輪 208（要る量 128） |
| RadioGroup | ふつう | Tab → Space → ArrowDown → ArrowUp | 操作できる。輪 168（要る量 128） | 操作できる。輪 178（要る量 128） |
| DateField | 打つ | Tab → 「1990」を打つ → Tab → 「4」を打つ → Tab → 「12」を打つ → Enter → Shift+Tab → Tab | 操作できる。輪 536（要る量 461） | 操作できる。輪 561（要る量 461） |
| DateField | 読み取り専用 | Tab → Tab → Tab | 操作できる。輪 546（要る量 461） | 操作できる。輪 562（要る量 461） |
| DatePicker | 打つ | Tab → 「2027-1-5」を打つ → Tab | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| DatePicker | カレンダーで選ぶ | Tab、Tab → Enter → ArrowRight、Enter → ArrowRight、Enter → Space → Escape | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| DatePicker | 読み取り専用 | Tab | 操作できる。輪 5026（要る量 4045） | 操作できる。輪 5042（要る量 4045） |
| DateRangePicker | 打つ | Tab → 「2027-1-12」を打つ → Tab → 「2027-1-15」を打つ → Enter → Tab | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| DateRangePicker | カレンダーで選ぶ | Tab、Tab、Tab → Enter → Enter、ArrowDown、Enter → Tab → Tab → Enter → Space → Enter、Escape | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| DateRangePicker | 読み取り専用 | Tab → Tab | 操作できる。輪 5026（要る量 4045） | 操作できる。輪 5042（要る量 4045） |
| DateTimePicker | 打って選ぶ | Tab → 「2027-1-5」を打つ → Tab → Tab → Enter → ArrowDown、Enter | 操作できる。輪 2957（要る量 2398） | 操作できる。輪 2983（要る量 2398） |
| DateTimePicker | カレンダーで選ぶ | Tab、Tab → Enter → ArrowRight、Enter → Space → Escape → Tab | 操作できる。輪 2957（要る量 2398） | 操作できる。輪 2983（要る量 2398） |
| DateTimePicker | 読み取り専用 | Tab → Tab → Enter | 操作できる。輪 2967（要る量 2398） | 操作できる。輪 2984（要る量 2398） |
| Dialog | ふつう | Tab → Enter → Tab → Tab、Tab、Tab → Shift+Tab → Escape → Enter → Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Dialog | 確認 | Tab、Enter → Enter → Space → Escape | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Dialog | 長い中身を動かす | Tab、Enter → Tab → End → Escape | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Drawer | 下 | Tab、Enter → Tab → Tab、Tab、Tab → Escape → Enter → Tab、Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Drawer | 右 | Tab、Enter → Tab → Tab、Tab、Tab → Escape → Enter → Tab、Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| DialogClose | 囲んだボタンで閉じる | Tab、Enter → Tab → Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| IconButton | ふつう | Tab → Enter → Space | 操作できる。輪 333（要る量 256） | 操作できる。輪 359（要る量 256） |
| IconButton | リンク | Tab → Enter | 操作できる。輪 333（要る量 256） | 操作できる。輪 359（要る量 256） |
| Link | default | Tab → Enter | 操作できる。輪 428（要る量 320） | 操作できる。輪 434（要る量 320） |
| Link | subtle | Tab → Enter | 操作できる。輪 428（要る量 320） | 操作できる。輪 434（要る量 320） |
| Link | standalone | Tab → Enter | 操作できる。輪 540（要る量 410） | 操作できる。輪 546（要る量 410） |
| Menu | 操作 | Tab → Enter → ArrowDown、Enter → ArrowDown、Enter → ArrowUp → Escape | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Menu | 2段目 | Tab、Enter → ArrowRight → ArrowLeft → ArrowRight → Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Menu | 開いたMenuからTab | Tab、Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| SegmentedControl | ふつう | Tab → Space、Enter → ArrowRight → ArrowLeft | 操作できる。輪 509（要る量 384） | 操作できる。輪 532（要る量 384） |
| SegmentedControl | アイコンだけ | Tab → ArrowRight | 操作できる。輪 287（要る量 205） | 操作できる。輪 308（要る量 205） |
| Select | 1つだけ | Tab → Enter → ArrowDown、Enter → Space → Escape | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| Select | いくつも | Tab、Enter → Enter → ArrowDown、Space → Escape | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| Select | 開いた一覧からTab | Tab、Enter | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| Select | 読み取り専用 | Tab → Enter | 操作できる。輪 5026（要る量 4045） | 操作できる。輪 5042（要る量 4045） |
| Switch | ふつう | Tab → Space → Enter | 操作できる。輪 303（要る量 243） | 操作できる。輪 327（要る量 243） |
| Switch | 読み取り専用 | Tab → Space | 操作できる。輪 303（要る量 243） | 操作できる。輪 327（要る量 243） |
| Table | 並べ替えと題名 | Tab → Enter → Tab → Space → Tab → Enter → Tab → Tab → Tab | 操作できる。輪 360（要る量 262） | 操作できる。輪 360（要る量 262） |
| Table | 行を選ぶ | Tab → Space → Tab、Enter → Tab → Space → Tab、Tab → Tab → Tab、Tab | 操作できる。輪 204（要る量 128） | 操作できる。輪 208（要る量 128） |
| Tabs | ふつう | Tab → Space、Enter → ArrowRight → ArrowLeft → Home → End | 操作できる。輪 705（要る量 575） | 操作できる。輪 728（要る量 575） |
| Tabs | Enterで切り替える | Tab → ArrowRight → Enter | 操作できる。輪 581（要る量 472） | 操作できる。輪 604（要る量 472） |
| Tag | リンクと× | Tab → Tab → Enter → Space | 操作できる。輪 413（要る量 333） | 操作できる。輪 428（要る量 333） |
| TextField | ふつう | Tab → 「ab」を打つ | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| TextField | 消す× | Tab → Tab → Enter | 操作できる。輪 5016（要る量 4045） | 操作できる。輪 5041（要る量 4045） |
| TextField | 読み取り専用 | Tab → 「a」を打つ | 操作できる。輪 5026（要る量 4045） | 操作できる。輪 5042（要る量 4045） |
| TextArea | ふつう | Tab → 「a」を打つ → Enter | 操作できる。輪 5240（要る量 4224） | 操作できる。輪 5265（要る量 4224） |
| ToastRegion | F6で入って閉じる | Tab → Enter → F6 → Escape → Enter → F6、Tab → Enter → Enter → F6、Tab、Tab → Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| ToastRegion | 出たまま、Tabで元の場所に戻る | Tab、Enter → F6、Shift+Tab → F6、Tab、Tab、Tab | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| Tooltip | ふつう | Tab → Escape → Enter | 操作できる。輪 413（要る量 320） | 操作できる。輪 439（要る量 320） |
| TooltipProvider | 並んだボタン | Tab → Tab → Escape | 操作できる。輪 333（要る量 256） | 操作できる。輪 359（要る量 256） |

単独で試していない部品:

- Avatar: 押せない部品
- AvatarGroup: 押せない部品
- Badge: 押せない部品
- BadgeCount: 押せない部品
- Radio: RadioGroupの中で操作する（RadioGroupの記録を見る）
- Divider: 押せない部品
- Icon: 押せない部品
- BrandIcon: 押せない部品
- Spinner: 押せない部品

## 拡大と長い文

すべてのsizeを並べて測った。200%は640×512、400%は320×256の画面にあたる（1280×1024を拡大したとき）。「文字だけ200%」は、文字の大きさと行の高さのトークンだけを2倍にしたもの。どの拡大でも、Tabで進んだ先が画面の外や別のものの下に隠れないかも見た。番号は [README.md](README.md) の案。

| 部品 | 100% | 200% | 400% | 文字だけ200% |
| --- | --- | --- | --- | --- |
| Accordion | 欠けない | 欠けない | 欠けない | 欠けない |
| AppointmentPicker | 欠けない | 欠けない | 欠けない | 欠けない |
| Avatar | 欠けない | 欠けない | 欠けない | L3 |
| AvatarGroup | 欠けない | 欠けない | 欠けない | L3 |
| Badge | 欠けない | 欠けない | 欠けない | 欠けない |
| BadgeCount | 欠けない | 欠けない | 欠けない | 欠けない |
| Banner | 欠けない | 欠けない | 欠けない | 欠けない |
| Button | 欠けない | L2 | L2 | 欠けない |
| Card | 欠けない | 欠けない | 欠けない | 欠けない |
| Checkbox | 欠けない | 欠けない | 欠けない | 欠けない |
| CheckboxGroup | 欠けない | 欠けない | 欠けない | 欠けない |
| Radio | 欠けない | 欠けない | 欠けない | 欠けない |
| RadioGroup | 欠けない | 欠けない | 欠けない | 欠けない |
| DateField | 欠けない | 欠けない | 欠けない | 欠けない |
| DatePicker | 欠けない | 欠けない | 欠けない | 欠けない |
| DateRangePicker | 欠けない | 欠けない | 欠けない | 欠けない |
| DateTimePicker | 欠けない | 欠けない | 欠けない | 欠けない |
| Dialog | 欠けない | 欠けない | 欠けない | 欠けない |
| Drawer | 欠けない | 欠けない | 欠けない | 欠けない |
| DialogClose | 欠けない | 欠けない | 欠けない | 欠けない |
| Divider | 欠けない | 欠けない | 欠けない | 欠けない |
| Icon | 欠けない | 欠けない | 欠けない | 欠けない |
| BrandIcon | 欠けない | 欠けない | 欠けない | 欠けない |
| Spinner | 欠けない | 欠けない | 欠けない | 欠けない |
| IconButton | 欠けない | 欠けない | 欠けない | 欠けない |
| Link | 欠けない | 欠けない | 欠けない | 欠けない |
| Menu | 欠けない | 欠けない | L4 | 欠けない |
| SegmentedControl | 欠けない | 欠けない | 欠けない | 欠けない |
| Select | 欠けない | 欠けない | L5、L4 | 欠けない |
| Switch | 欠けない | 欠けない | 欠けない | 欠けない |
| Table | 欠けない | 欠けない | L7、L8 | 欠けない |
| Tabs | 欠けない | 欠けない | L6 | 欠けない |
| Tag | 欠けない | 欠けない | L2 | 欠けない |
| TextField | 欠けない | 欠けない | L5 | 欠けない |
| TextArea | 欠けない | 欠けない | 欠けない | 欠けない |
| ToastRegion | 欠けない | 欠けない | 欠けない | 欠けない |
| Tooltip | 欠けない | 欠けない | 欠けない | 欠けない |
| TooltipProvider | 欠けない | 欠けない | 欠けない | 欠けない |

### 問題のあった箇所

**L2 長い文字のButtonとTagは、狭い場所で「…」になる（仕様）**

- Button、長い文、200%: 作品の制作の過程と、…（lg） …で省く 19px
- Button、長い文、400%: 作品の制作の過程と、…（sm） …で省く 245px
- Button、長い文、400%: 作品の制作の過程と、…（md） …で省く 255px
- Button、長い文、400%: 作品の制作の過程と、…（lg） …で省く 339px
- Tag、長い文、400%: 映像と音楽を組み合わ…（sm） …で省く 77px
- Tag、長い文、400%: 映像と音楽を組み合わ…（md） …で省く 139px

**L7 1件ずつの形のTableの、並べ替えのボタンの長い列名は「…」になる（仕様）**

- Table、長い文、400%: お問い合わせの内容に…（sm） …で省く 349px

**L8 400%で、横に動かす形のTableの右の列が、動かすまで見えない（仕様）**

- Table、長い文、400%: お問い合わせの内容に…の横が画面の外
- Table、長い文、400%: お問い合わせの内容に…の横が画面の外
- Table、長い文、400%: Actions fo…（sm）の横が画面の外
- Table、長い文、400%: お問い合わせの内容に…の横が画面の外
- Table、長い文、400%: Actions fo…（sm）の横が画面の外

**L3 文字だけを200%にしたとき、Avatarの幅の広い頭文字（WW）の端が切れる（文書に書いた）**

- Avatar、長い文、文字だけ200%: WW（sm） 切れる 8px
- Avatar、長い文、文字だけ200%: WW（md） 切れる 7px
- Avatar、長い文、文字だけ200%: WW（lg） 切れる 7px
- Avatar、長い文、文字だけ200%: WW（xl） 切れる 8px
- Avatar、長い文、文字だけ200%: WW（xxl） 切れる 14px
- AvatarGroup、長い文、文字だけ200%: WW（sm） 切れる 8px
- AvatarGroup、長い文、文字だけ200%: WW（md） 切れる 7px
- AvatarGroup、長い文、文字だけ200%: WW（lg） 切れる 7px

**L4 400%で、Selectの一覧とMenuのとても長い項目が、一度に全部は見えない（文書に書いた）**

- Menu、長い文、400%: 開いた一覧: お問い合わせの内容に…（md）の縦が画面の外
- Select、長い文、400%: 開いた一覧: お問い合わせの内容に…（sm）の縦が画面の外
- Select、長い文、400%: 開いた一覧: お問い合わせの内容に…（md）の縦が画面の外
- Select、長い文、400%: 開いた一覧: お問い合わせの内容に…（lg）の縦が画面の外

**L5 長い値は、欄の中で「…」になる（仕様）**

- Select、長い文、400%: お問い合わせの内容に…（sm） …で省く 287px
- Select、長い文、400%: お問い合わせの内容に…（md） …で省く 287px
- Select、長い文、400%: お問い合わせの内容に…（lg） …で省く 295px
- TextField、長い文、400%: お問い合わせの内容に…（sm） …で省く 263px
- TextField、長い文、400%: お問い合わせの内容に…（md） …で省く 263px
- TextField、長い文、400%: お問い合わせの内容に…（lg） …で省く 271px

**L6 400%で、画面の幅より長い名前の見出しが、一度に全部は見えない（文書に書いた）**

- Tabs、長い文、400%: お問い合わせの内容に…（sm）の横が画面の外
- Tabs、長い文、400%: お問い合わせの内容に…（md）の横が画面の外
- Tabs、長い文、400%: お問い合わせの内容に…（lg）の横が画面の外
