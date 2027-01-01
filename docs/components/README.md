# 部品の設計（DEV-129、2026-10-24 決定）

主要部品の一覧、部品共通の variant / 状態 / size / レスポンシブの規則、Figma の既存部品との対応表。部品ごとの案は [proposals.md](proposals.md)、確定済みの部品は [button.md](button.md) / [spinner.md](spinner.md) / [focus-ring.md](focus-ring.md) / [tag.md](tag.md) / [badge.md](badge.md) / [link.md](link.md) / [icon-button.md](icon-button.md) / [text-field.md](text-field.md) / [text-area.md](text-area.md) / [avatar.md](avatar.md) / [tooltip.md](tooltip.md) / [divider.md](divider.md) / [segmented-control.md](segmented-control.md) / [dialog.md](dialog.md) / [drawer.md](drawer.md) / [card.md](card.md) / [menu.md](menu.md) / [tabs.md](tabs.md) / [banner.md](banner.md) / [accordion.md](accordion.md) / [table.md](table.md) / [date-picker.md](date-picker.md) / [date-field.md](date-field.md)。

一覧と共通規則は 2026-10-24 にユーザーが決めた（§5、DEV-132）。部品ごとの細部は proposals.md の案のままで、進め方は「Figma 先行 → 承認 → コード追従」。基準にしたもの: button.md（props と Figma の書き方）、[pf-10-figma.md](../pf-10-figma.md)（Title Case）、[pf-08-token-naming.md](../pf-08-token-naming.md)、[pf-08-layout.md](../pf-08-layout.md)、[pf-08-motion-state.md](../pf-08-motion-state.md)、[ADR 0002](../adr/0002-ui-styling-and-primitives.md)（Base UI 1.8、data 属性で状態を出す）。

## 1. 主要部品の一覧（2026-10-24 決定）

根拠は 3 つ。**要件** = pf-01 §2 の公開必須ページ（Home / Works / About / Music / Contact / 補助 AI、日英）と §5 の v1 利用範囲（作品カード・音楽メディア・ナビ・Contact 導線・言語切替）。**画面** = その画面を組むのに要るもの。**Base UI** = 1.8 に土台があるか（無ければ自前）。

**置くもの**（2026-12-30、本人）: どのプロダクトでも共通で使う部品だけを置く。1つのサイトだけで使うもの（公開サイトのHeader、音楽の再生）は、そのサイトの側で、ここの部品を組み合わせて作る。

優先度: **P1** = v1 の公開画面に必須で、v1 完成条件「公開で使う共通部品の 100%」に入る。**P2** = 公開画面で使うが、P1 を組み合わせたもの、または後回しにできるもの。**P3** = 必要になった画面で設計する。

| 優先 | 部品 | 使う画面・根拠 | Base UI | 状況 |
|---|---|---|---|---|
| P1 | Button | 全画面の操作、Contact の送信 | Button | 済（Figma 210・コード・docs） |
| P1 | Icon / BrandIcon | 全画面、SNS リンク | — | 済（Figma・コード・docs/icons.md） |
| P1 | Spinner | Button の loading、送信中 | — | 済 |
| P1 | Focus Ring | 全部品の focus | — | 済（Figma の部品。コードは CSS の規則） |
| P1 | Link | 本文・フッター・「制作の過程を読む」。Button を `<a>` で描くと role=button になる（ADR 0002） | — | 済（2026-12-25。[link.md](link.md)） |
| P1 | IconButton | メニュー開閉、テーマ切替、閉じる、再生。button.md で別部品と決定済み | Button | 済（2026-12-25。[icon-button.md](icon-button.md)） |
| P1 | TextField / TextArea | Contact、補助 AI の入力 | Field + Input | 済（2026-12-26。[text-field.md](text-field.md)、[text-area.md](text-area.md)） |
| P1 | Select | Contact の「ご相談の種類」 | Select | 済（2026-12-27。[select.md](select.md)） |
| P1 | Checkbox / Radio | Contact の同意・選択 | Checkbox / Radio(Group) | 済（2026-12-27。[checkbox.md](checkbox.md)、[radio.md](radio.md)） |
| P1 | SegmentedControl | テーマ切替。LanguageSwitcherは作らない（2026-12-28、本人。§5 決定 7） | RadioGroup + Radio | 済（2026-12-28。[segmented-control.md](segmented-control.md)） |
| P1 | Tag | 作品カードの分野 | — | 済（2026-12-24。[tag.md](tag.md)） |
| P1 | Card | 作品カード（pf-01 §5）、Music のメディア一覧 | — | 済（2026-12-30。[card.md](card.md)） |
| — | Header / Navigation | 公開サイトだけ | — | 作らない（2026-12-30、本人）。サイトの側で作る |
| P2 | Dialog / Drawer | 補助 AI、スマホのメニュー、取り消せない操作の確認 | Dialog、AlertDialog、Drawer | 済（2026-12-29。[dialog.md](dialog.md)、[drawer.md](drawer.md)） |
| — | MediaPlayer | 公開サイトのMusicだけ | — | 作らない（2026-12-30、本人）。サイトの側で作る |
| P2 | Tooltip | IconButton のラベル | Tooltip | 済（2026-12-28。[tooltip.md](tooltip.md)） |
| P2 | Menu | ボタンから開く操作の一覧 | Menu | 済（2026-12-30。[menu.md](menu.md)） |
| P2 | Tabs | 同じ場所の中身の切り替え | Tabs | 済（2026-12-30。[tabs.md](tabs.md)） |
| P2 | Banner | ページの中に残る警告や案内 | — | 済（2026-12-30。[banner.md](banner.md)） |
| P2 | Toast | 「送信しました」などの短い通知 | Toast | 済（2026-12-30。[toast.md](toast.md)） |
| P2 | Accordion | よくある質問、長い設定の画面 | Accordion | 済（2026-12-31。[accordion.md](accordion.md)） |
| P2 | Table | 作品や予約の一覧、見積もりの内訳 | 土台なし | 済（2026-12-31。[table.md](table.md)） |
| P2 | DatePicker | 予約の画面。作る予定がある（2026-12-30、本人） | Popover（狭い画面ではDrawer） | 済（2026-12-31。[date-picker.md](date-picker.md)） |
| P2 | DateRangePicker | 期間を選ぶ欄。宿泊や集計（2026-12-31、本人） | DatePickerと同じ | 済（2026-12-31。[date-range-picker.md](date-range-picker.md)） |
| P2 | AppointmentPicker | 空いている日と時間から選ぶ予約（2026-12-31、本人） | DatePickerと同じ。時間はRadio Group | 済（2027-01-01。[appointment-picker.md](appointment-picker.md)） |
| P2 | DateTimePicker | 公開や締め切りの日時（2026-12-31、本人） | DatePickerとSelect | 済（2027-01-01。[date-time-picker.md](date-time-picker.md)） |
| P2 | DateField | 誕生日のような、覚えている遠い日付（2027-01-01、本人） | TextField | 済（2027-01-01。[date-field.md](date-field.md)） |
| P3 | Badge / Badge Count | 公開中などの状態、未読などの件数 | — | 済（2026-12-24。[badge.md](badge.md)） |
| P3 | Avatar / Avatar Group | 人や会社を表す画像と、参加者のまとまり | Avatar | 済（2026-12-28。[avatar.md](avatar.md)） |
| P3 | Divider | 一覧の間、ボタンのまとまりの間 | 使わない（[divider.md](divider.md)） | 済（2026-12-28） |
| P3 | Switch | すぐに効く設定のオンとオフ | Switch | 済（2026-12-30。[switch.md](switch.md)） |
| P3 | Chip | 現時点の画面で必須ではない | — | — |

見出し・本文・リード・キャプション（pf-01 §5）は部品にしない。Text Style（`font.*`）を直接使う。

## 2. 部品共通の規則

### 2.1 軸の語彙と Figma の Variant プロパティ

コード側は camelCase の prop と `data-*`、Figma 側は Title Case のプロパティ名と単語に開いた値（pf-10-figma.md の規則）。

| 軸 | コード（prop → data 属性） | Figma のプロパティ | 値（コード → Figma） | 使う部品 |
|---|---|---|---|---|
| variant | `variant` → `data-variant` | `Variant` | `default` → Default、`primary` → Primary、`secondary`、`tertiary`、`danger`、`subtle`、`standalone`、`elevated`、`outlined`、`plain` | Button / IconButton / Link / Card |
| color | `color` → `data-color` | `Color` | `neutral` → Neutral と12色相 | Tag / Avatar |
| status | `status` → `data-status` | `Status` | `neutral` / `success` / `warning` / `error` / `info`。Avatarは `online` / `away` / `busy` / `offline` | Badge / Avatar / Banner |
| emphasis | `emphasis` → `data-emphasis` | `Emphasis` | `subtle` / `bold` | Badge |
| size | `size` → `data-size` | `Size` | `sm` → Small、`md` → Medium、`lg` → Large（Spinner・Icon・Avatar は xs → Extra Small、xl → Extra Large、xxl → Extra Extra Large も） | 寸法を持つ部品すべて。Link は持たない |
| shape | `shape` → `data-shape` | `Shape` | `rounded` → Rounded、`pill` → Pill、`circle` → Circle | Button / IconButton / TextField / TextArea / Select / SegmentedControl / Avatar |
| state（操作の状態） | 擬似クラスと Base UI の data 属性（§2.2）。prop にはしない | `State` | Default / Hovered / Pressed / Focused / Disabled / Loading / Read Only / Invalid / Open | 操作できる部品すべて |
| 値の状態 | `checked` / `selected` / `pressed` など | 状態ごとの独立プロパティ（`Checked = Off / On / Mixed`、`Selected = False / True`） | — | Checkbox / Radio / Switch / SegmentedControl / Tabs / Button と IconButton（トグル） |
| 向き | `orientation` → `data-orientation` | `Orientation` | `vertical` → Vertical、`horizontal` → Horizontal | Card、CheckboxGroup / RadioGroup、Divider |
| 要素の有無 | `iconBefore` / `iconAfter`、`description`、`error` など | boolean（`Icon Before`、`Show Description`）+ instance swap | — | |
| 文字 | `label`、`title` など | text（`Label`、`Title`） | — | |

規則:

1. Figma のプロパティは **Variant → Size → Shape → Orientation → 値の状態 → State** の順に並べる。格子は button.md と同じく、縦 = 種類（Variant、その中で Size × Shape）、横 = State。
2. **値の状態は State に混ぜない**（§5 決定 9）。チェック済み + ホバーのように操作の状態と同時に起きるため。State の値は操作の状態だけにする。
3. 1 つのセットの variant 数はおおむね **200 以内**。超えるときは軸を boolean か instance swap に逃がすか、セットを分ける（TextField と Text Area）。Button はオンの状態を足して210になったが、これより増やさない。
4. 状態の値を持つ部品は、Figma の State に **Default を必ず含める**（Figma で何も選ばないときの既定がその variant になるため）。

### 2.2 状態の語彙と CSS

| 状態 | 意味 | CSS で当てるもの | 見た目の規則（pf-08-motion-state.md） |
|---|---|---|---|
| default | 何もしていない | — | |
| hovered | ポインタが乗っている | `@media (hover: hover) { :hover }`。`[data-disabled]` と `[data-loading]` では当てない | background.*.hovered（1 段濃く）。タッチでは出さない |
| pressed | 押している最中 | `:active` | background.*.pressed（2 段濃く）。ButtonとIconButtonは0.98に縮む（2026-12-25、DEV-1243）。Cardも同じ（2026-12-30）。Tagにも使うかは未決 |
| focused | キーボードの現在地 | `:focus-visible`（入力欄だけは `:focus`） | Focus Ring（2px 空けて 2px、角丸 +2px）。入力欄だけは、リングを出さずに枠そのものを2pxのborder.focusedにする（2026-12-25、[text-field.md](text-field.md)） |
| disabled | 操作できない | Base UI の `[data-disabled]`。Button は明示の disabled を `[data-disabled-explicit]` で分けて持つ（loading と区別するため、DEV-111） | text / background / border.disabled、cursor not-allowed。hover / pressed を持たない。フォーカスは、ふつうの無効では受けず、フォーカスできる無効では受けてFocus Ringを出す（下の「無効の使い分け」） |
| loading | 処理中 | `[data-loading]` + `aria-busy` | 面は変えず Spinner。幅を保つ |
| selected | 選ばれている（一覧の中の現在地） | Tabs.Tab は **`[data-active]`**、Select.Item は `[data-selected]`、ToggleGroup の Toggle は **`[data-pressed]`**、Button と IconButton は `[aria-pressed='true']`、ナビは `[aria-current]` | background.selected + border.selected + text.selected。Selectの項目だけは、地と文字を変えずに印（右のチェックか左の四角）だけにする（2026-12-27、[select.md](select.md)）。SegmentedControlはRadioなので `[data-checked]` で、白い面を浮かせる（[segmented-control.md](segmented-control.md)）。**Tabsは青も線も使わず**、薄い灰色の面（background.neutral.selected）とtext.defaultで示す（2026-12-30、本人。[tabs.md](tabs.md)） |
| highlighted | キーボードやホバーで候補に乗っている（メニュー・Select の中） | `[data-highlighted]` | background.neutral.subtle.hovered。キーボードで動かしたときは、内側に2pxのborder.focusedの輪も付ける（2026-12-30、[select.md](select.md)、[menu.md](menu.md)）。Figmaの名前は、マウスがHighlighted、キーボードがFocused |
| checked / mixed | チェックの値 | `[data-checked]` / `[data-unchecked]` / `[data-indeterminate]` | background.brand.bold + icon.inverse |
| invalid | 検証に失敗した | Field の `[data-invalid]` + `aria-invalid` | border.status.error + text.status.error + アイコン（色だけにしない） |
| readOnly | 読めるが変えられない | `[data-readonly]` / `:read-only` | 枠なし、地はbackground.neutral.subtlest（2026-12-25）。選んでいないCheckboxとRadio、オフのSwitchだけは、形が見えるようにborder.defaultの枠を持つ（2026-12-28）。focus は持つ |
| open | ポップアップか、Accordionの項目が開いている | Accordionの見出しは `[data-panel-open]`。ポップアップは、Trigger の `[data-popup-open]`、Popup の `[data-open]`、出入りは `[data-starting-style]` / `[data-ending-style]` | transition.enter / exit |

**名前の衝突に注意**: Base UI の Toggle の `data-pressed` は「オン（選択中）」の意味で、本書の pressed（押している最中 = `:active`）とは違う。CSS では `[data-pressed]` を selected として読む。Tabs の選択中も `data-selected` ではなく `data-active`。

**部品 × 状態**（○ = 持つ、— = 持たない）

| 部品 | hovered | pressed | focused | disabled | loading | selected | checked | invalid | readOnly | open |
|---|---|---|---|---|---|---|---|---|---|---|
| Button | ○ | ○ | ○ | ○ | ○ | ○（トグル時） | — | — | — | — |
| IconButton | ○ | ○ | ○ | ○ | ○ | ○（トグル時） | — | — | — | — |
| Link | ○ | ○（hoveredと同じ） | ○ | — | — | ○（visited。defaultだけ） | — | — | — | — |
| TextField | ○ | — | ○ | ○ | — | — | — | ○ | ○ | — |
| Select | ○ | — | ○ | ○ | — | ○（Item） | — | ○ | ○ | ○ |
| Menu | — | — | — | ○（項目） | — | — | ○（項目） | — | — | ○ |
| Checkbox / Radio | ○ | ○ | ○ | ○ | — | — | ○ | ○ | ○ | — |
| SegmentedControl | ○ | ○（hoveredと同じ） | ○ | ○ | — | ○ | — | — | — | — |
| Tabs | ○ | ○（hoveredと同じ） | ○ | ○（項目） | — | ○ | — | — | — | — |
| Accordion | ○ | ○ | ○ | ○（項目） | — | — | — | — | — | ○（項目） |
| DatePicker | ○ | — | ○ | ○ | — | ○（日、月） | — | ○ | ○ | ○ |
| DateRangePicker | ○ | — | ○ | ○ | — | ○（日） | — | ○ | ○ | ○ |
| AppointmentPicker | ○ | — | ○ | ○ | ○（時間） | ○（日、時間） | — | ○ | ○ | ○ |
| DateTimePicker | ○ | — | ○ | ○ | — | — | — | ○ | ○ | ○ |
| DateField | ○ | — | ○ | ○ | — | — | — | ○ | ○ | — |
| Table | ○（見出し、題名） | — | ○ | — | ○（最初の読み込み） | ○（行） | — | — | — | — |
| Switch | ○ | ○（オフはhoveredと同じ） | ○ | ○ | — | — | ○ | — | ○ | — |
| Tag | href のときだけ | href のときだけ（面はhoveredと同じ） | href のときだけ | — | — | — | — | — | — | — |
| Dialog / Drawer | — | — | — | — | — | — | — | — | — | ○ |
| ToastRegion | — | — | — | — | — | — | — | — | — | ○ |
| Card | href のときだけ | href のときだけ（全体が縮む） | href のときだけ | — | — | — | — | — | — | — |

#### 無効の使い分け（2026-12-25、DEV-1242）

押せないようにする前に、次の3つから選ぶ。

| 場面 | 使うもの | 例 |
|---|---|---|
| 押せない理由が、まわりを見れば分かる | 無効にする（`disabled`） | 最初のページにいるときの「前へ」 |
| 押せない理由を伝えたい | フォーカスできる無効にして（`disabled` と `focusableWhenDisabled` の両方）、理由の文を添える | 受付期間の前の「申し込む」と「受付は4月1日から」 |
| フォームの送信 | 無効にしない。押したあとに、足りない所を伝える | Contactの「送信」 |

- 理由の文はボタンの近くにいつも見せ、`aria-describedby` でボタンとつなぐ。乗せたときだけ出る文にはしない
- 送信を押して足りない所があったら、その欄にエラーを文字で出し、最初の欄へフォーカスを移す。送っている間は `loading` にして、二重の送信を防ぐ
- 理由の文とエラーの言葉は、[画面の言葉の決まり](../ui-writing.md)に合わせる
- リンクに無効は無い（[link.md](link.md)）

入力欄は、値を読ませたいか、送りたいかで選ぶ。

| | `readOnly`（Read Only） | `disabled` |
|---|---|---|
| 使う場面 | 変えられないが、読ませたい・送りたい | 今はこの欄に入力する必要が無い（例: ほかの項目を選ぶまで要らない欄） |
| フォーカス | 受ける | 受けない |
| フォームの送信 | 値を送る | 値を送らない |

HTMLの `readonly` は文字を入れる欄のためのもので、チェックボックスやラジオボタンには効かない。CheckboxとRadioの `readOnly` は、値を変えられないようにしたうえで、読み上げに伝える。

根拠:

- **仕様や解説で確かめたこと**
  - [ARIA APG](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_disabled_controls): フォーカスできない無効の要素は、スクリーンリーダーの利用者に見つけられにくい。あることを推測できるものはHTMLの `disabled` でフォーカスから外し、見つけてほしいものは `aria-disabled` でフォーカスを残す。義務ではなく、勧められている慣習
  - [WCAG 2.2の3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html): 入力の誤りを自動で見つけたら、誤りのある項目を示し、内容を文字で伝える
  - [WCAG 2.2の1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): 無効の部品の文字は、コントラストの基準の対象外。読みにくくてもよいという意味ではないので、理由の文は無効の色にしない
  - [ARIA 1.2の `aria-readonly`](https://www.w3.org/TR/wai-aria-1.2/#aria-readonly): 読めるが変えられない値。そこへの移動を妨げない
- **このデザインシステムの判断**（WCAGの要求ではない）
  - 送信を無効にしないこと。上の3.3.1の解説に、送信ボタンを無効にするなとは書いていない。無効のままだと、何が足りないかを伝えるきっかけが無くなるので、こう決めた
  - 理由をいつも見せること、最初の誤りの欄へフォーカスを移すこと

### 2.3 size の段

**sm 32 / md 40 / lg 48**（`dimension.size.800 / 1000 / 1200`）を、高さを持つ操作部品すべてで共有する（button.md の決定を広げる）。並べたときに Button・TextField・Select・SegmentedControl の高さがそろう。

| size | 高さ | 左右余白 | 角丸 | ラベル文字 | アイコン |
|---|---|---|---|---|---|
| sm | size.800 = 32 | space.300 = 12 | radius.200 = 8 | label.md | 16 |
| md | size.1000 = 40 | space.400 = 16（入力欄は space.300） | radius.300 = 12 | label.md | 16 |
| lg | size.1200 = 48 | space.500 = 20（入力欄は space.400） | radius.300 = 12 | label.lg | 20 |

- 入力欄の **入力値は全 size で body.md（16px）**。16px 未満だと iOS Safari がフォーカス時に画面を拡大する
- 箱の小さい部品（Checkbox / Radio 16・20、Switch 24・28、Tag 24・32、Badge 20・24）は別の段を持つ。名前は sm / md を使い、値は部品ごとの表に書く
- 既定は md。lg はスマホで主要な操作に、sm は表やツールバーのような密な場面に使う
- **ターゲット 48 の規則**（pf-08-motion-state.md）と sm 32 は合わないので、sm は見た目 32 のまま疑似要素で当たり判定を 48 に広げる（§5 決定 2）。CheckboxとRadioは項目の間が12なので、隣と重ならない36・40まで。Switchも同じ（[checkbox.md](checkbox.md#寸法)）

### 2.4 レスポンシブ

| 扱い | 規則 |
|---|---|
| breakpoint で変えないもの | 部品の size・variant・色・文字の大きさ。**部品は viewport を見ない**。size は置く側が選ぶ。日付の4部品（DatePicker・DateRangePicker・AppointmentPicker・DateTimePicker）だけは、開くときに画面の幅を見て、欄の下に出すか、下から [Drawer](drawer.md) で出すかを選ぶ（2026-12-31、[date-picker.md](date-picker.md#見た目)） |
| breakpoint で変えるもの（パターン・ページ側） | 列数（grid 4 / 4 / 6 / 12 …）、ヘッダーのメニューを畳むか（md 未満で Drawer）、フォームの段組（xs 1 列 → md 2 列）。DialogとDrawerは幅では切り替えない。別の部品で、Dialogはスマホでも中央に出る（2026-12-29、[dialog.md](dialog.md)） |
| container query | 部品が **自分の幅で形を変える**ときだけ使う。Card（480px 以上で横並び）、DialogとDrawerのボタンの並び（窓を置く画面の幅が480px以上で右寄せ）。値は breakpoint と同じ数（480 / 768）を使い、新しい数を作らない |
| fullWidth | Button は既定 false（`fullWidth` で親の幅）。TextField・Select は **既定 true**（§5 決定 3）。xs で Button を幅いっぱいにするかはパターン側が `fullWidth` を渡して決める |
| 文字 | 部品の文字は breakpoint で変えない。見出しの大きさを変えるのはページ側（font.display / heading の段を選び替える） |

### 2.5 Figma のページ

- 1 部品 = 1 ページ（`——— Components ———` の下）。中身はテンプレート v3（pf-10-figma.md「コンポーネントページのテンプレート v3」）
- セット名は Title Case で単語を空白で区切る（`Icon Button`、`Text Field`、`Segmented Control`）。コード側は PascalCase（`IconButton`）
- 内部だけで使う部品（`Select Item`、`Segmented Control Item`）は同じページの Parts に置く
- 部品ページに Code layer（実装）と Spec（この文書群の写し）を足す案がある（2026-11-09、未承認）。案は pf-10-figma.md「Code layers と Specs（2026-11-09 案）」、Spec の正本は `docs/components/<部品>.md` のまま

### 2.6 部品を足すとき・変えるとき

上の2つの検査に部品を登録し、3つともリポの直下で流す。どれも画面を開いて調べるので、CIでは流さない（CIで流すのは、検査の仕組みの試験だけ）。

| 検査 | 見るもの | 足す所 | 流し方 |
|---|---|---|---|
| 色と操作の点検 | 文字と枠の色、キーボードの操作、拡大 | `packages/ui/audit/samples/`（[書き方](../../packages/ui/audit/README.md#部品を足す)） | `npm run audit`。[docs/audits/](../audits/README.md) を書き直す |
| Figmaとコードの比べ | 寸法・色・変数・名前と既定の値 | `packages/ui/figma/diff/` の `pages.js`・`values/`・`specs/`（[書き方](../../packages/ui/figma/diff/README.md#部品を足すとき)） | `npm run check:figma` |
| storyの画像の比べ | 全storyの見た目が、変える前と違うか | 登録は要らない（storyを自動で見つける） | 変える前と後に `npm run visual`（[使い方](../../packages/ui/visual/README.md)、[前回の結果](../audits/visual.md)） |

先に `npm ci` と `npm run build`、Playwrightのchromium（`npx playwright install chromium`）が要る。

## 3. Figma の既存部品との対応表

2026-10-24 に `get_metadata` / `get_variable_defs` で読み取った（書き込みなし）。variant 数は各セットの子の部品（`Prop=Value` 名）を数えた実測値。boolean / text / instance swap のプロパティは読み取りの出力に出ないので、docs の記述を写した（「docs による」）。

| 部品 | Figma のページ（ID） | セット / 部品のノード ID | variant 数 | Variant プロパティ（値ごとの件数） | その他のプロパティ（docs による） | コード | docs |
|---|---|---|---|---|---|---|---|
| Button | Button（36:2） | セット 39:426（現行の文書フレーム 198:722 > Components > Grid の中） | 210 | Variant: Default（66）/ Primary / Secondary / Tertiary / Danger（各 36）、Size: Small / Medium / Large（各 70）、Shape: Rounded / Pill（各 105）、Selected: False（180）/ True（30、Default のみ）、State: Default / Hovered / Pressed / Focused / Disabled（各 36）/ Loading（30）（2026-12-25に数え直した） | Label（text）、Icon Before / Icon After（boolean + Icon の instance swap） | `Button` | button.md |
| Icon Button | Icon Button（346:273） | セット 346:1078 | 138 | Variant: Default / Primary（各 36）/ Tertiary（66）、Size: Small / Medium / Large（各 46）、Shape: Rounded / Circle（各 69）、Selected: False（108）/ True（30、Tertiary のみ）、State: Default / Hovered / Pressed / Focused / Disabled（各 24）/ Loading（18） | なし（アイコンは中の Icon の Glyph で差し替える） | `IconButton` | icon-button.md |
| Icon | Icons（16:2） | セット 22:413 | 6 | Size: Extra Small / Small / Medium / Large / Extra Large / Extra Extra Large（12 / 16 / 20 / 24 / 32 / 48） | Glyph（instance swap） | `Icon` | icons.md |
| Icon/*（Lucide） | Icons（16:2） | 単体 71 | — | — | — | `Icon` の glyph | icons.md |
| Brand/*（Simple Icons + LinkedIn） | Icons（16:2） | 単体 10 | — | — | — | `BrandIcon` | icons.md |
| Spinner | Spinner（70:2） | セット 70:48 | 6 | Size: Extra Small / Small / Medium / Large / Extra Large / Extra Extra Large（12 / 16 / 20 / 24 / 32 / 48） | — | `Spinner` | spinner.md |
| Focus Ring | Focus Ring（75:2） | 部品 77:2（40 × 40、セットではない） | — | — | — | なし（CSS の outline の規則） | focus-ring.md |
| Tag | Tag（335:81） | セット 335:888 | 78 | Color: 13（各 6）、Size: Small / Medium（各 39）、State: Default / Hovered / Focused（各 26） | Label（text）、Icon Before（boolean + Icon の instance swap）、Remove（boolean） | `Tag` | tag.md |
| Badge | Badge（335:889） | セット 335:1010 | 20 | Status: 5（各 4）、Emphasis: Subtle / Bold（各 10）、Size: Small / Medium（各 10） | Label（text）、Icon Before（boolean + Icon の instance swap） | `Badge` | badge.md |
| Badge Count | Badge（335:889） | 部品 335:1011（セットではない） | — | — | Label（text） | `BadgeCount` | badge.md |
| Avatar | Avatar（435:2） | セット 437:3967 | 156 | Color: 13（各 12）、Size: 6（各 26）、Shape: Circle / Rounded（各 78） | Initials（text）、Show Image・Show Initials・Show Icon・Show Status・Show Icon Badge・Show Count・Wide Count・Stacked（boolean） | `Avatar` | avatar.md |
| Avatar Group | Avatar Group（438:395） | セット 438:855 | 4 | Size: Extra Small / Small / Medium / Large（各 1） | Avatars（slot）、Show Overflow（boolean） | `AvatarGroup` | avatar.md |
| Text Field | Text Field（380:2023） | セット 384:1873 | 72 | Size: Small / Medium / Large（各 24）、Shape: Rounded / Pill（各 36）、Filled: False / True（各 36）、State: Default / Hovered / Focused / Invalid / Disabled / Read Only（各 12） | Placeholder / Value（text）、Show Label / Show Before / Show After / Clear Button / Show Support Text（boolean）、Before / After（slot） | `TextField` | text-field.md |
| Field Label、Support Text | Text Field（380:2023）のParts | 部品 383:57、セット 383:73 | 1、2 | Support TextのState: Default / Invalid | Field Label: Label（text）、Required（boolean）。Support Text: Text / Count（text）、Show Count（boolean） | なし（`TextField/Field.tsx`。外に出していない） | text-field.md |
| Text Area | Text Area（384:2166） | セット 384:2587 | 24 | Shape: Rounded / Pill（各 12）、Filled: False / True（各 12）、State: 6（各 4） | Placeholder / Value（text）、Show Label / Show Top / Show Bottom / Show Support Text / Min 3 Rows（boolean）、Top / Bottom（slot） | `TextArea` | text-area.md |
| Checkbox | Checkbox（413:2） | セット 414:4239 | 42 | Size: Medium / Small（各 21）、Checked: Off / On / Mixed（各 14）、State: Default / Hovered / Pressed / Focused / Invalid / Disabled / Read Only（各 6） | Label（text）、Required / Show Support Text（boolean） | `Checkbox` | checkbox.md |
| Checkbox Group | Checkbox（413:2） | セット 414:4646 | 8 | Size: 2（各 4）、Orientation: Vertical / Horizontal（各 4）、State: Default / Invalid（各 4） | Options（slot）、Show Support Text（boolean） | `CheckboxGroup` | checkbox.md |
| Radio | Radio（414:4647） | セット 414:4997 | 28 | Size: 2（各 14）、Checked: Off / On（各 14）、State: 7（各 4） | Label（text）、Show Support Text（boolean） | `Radio` | radio.md |
| Radio Group | Radio（414:4647） | セット 414:5314 | 8 | Checkbox Groupと同じ | Checkbox Groupと同じ | `RadioGroup` | radio.md |
| Checkbox Control、Radio Control | それぞれのページのParts | セット 414:3658、414:4696 | 42、28 | CheckboxとRadioと同じ | — | なし（`CheckboxControl.tsx`、`RadioControl.tsx`。外に出していない） | checkbox.md |
| Select | Select（422:4972） | セット 422:6928 | 84 | Size: Small / Medium / Large（各 28）、Shape: Rounded / Pill（各 42）、Filled: False / True（各 42）、State: Default / Hovered / Focused / Open / Invalid / Disabled / Read Only（各 12） | Placeholder / Value（text）、Show Label / Show Icon / Show Support Text（boolean） | `Select` | select.md |
| Select Item | Select（422:4972）のParts | セット 422:5450 | 48 | Size: 3（各 16）、Multiple: False / True（各 24）、Selected: False / True（各 24）、State: Default / Highlighted / Focused / Disabled（各 12） | Label / Description（text）、Show Icon / Show Description（boolean） | なし（`Select/SelectList.tsx`。外に出していない） | select.md |
| Select Popup、Select Group Label | Select（422:4972）のParts | 部品 422:5458、セット 422:5457 | 1、3 | Select Group LabelのSize: 3 | Select Popup: Items（slot）、Show Scroll Up / Show Scroll Down（boolean）。Select Group Label: Label（text） | なし（同上） | select.md |
| Link | Link（344:81） | セット 344:183 | 13 | Variant: Default（5）/ Subtle（4）/ Standalone（4）、State: Default / Hovered / Pressed / Focused（各 3）/ Visited（1、Default のみ） | Label（text）、External（boolean） | `Link` | link.md |
| Tooltip | Tooltip（451:9691） | 部品 451:9692（セットではない） | — | — | Label（text） | `Tooltip` | tooltip.md |
| Divider | Divider（451:9687） | セット 451:9690 | 2 | Orientation: Horizontal / Vertical（各 1） | — | `Divider` | divider.md |
| _Doc（文書用、内部） | _Doc（119:264） | v3: `_Doc/Page Header` 157:35（Status 3）、Section Head 157:36、Caption 157:39、Caption Strong 157:41 | 3 | Status: Draft / Ready / Deprecated | — | なし | pf-10-figma.md（テンプレート v3） |
| Segmented Control | Segmented Control（468:9076） | セット 468:16758 | 36 | Size: Small / Medium / Large（各 12）、Shape: Rounded / Pill（各 18）、Content: Icon and Label / Label / Icon Only（各 12）、State: Default / Disabled（各 18） | Show Item 3 / Show Item 4（boolean） | `SegmentedControl` | segmented-control.md |
| Segmented Control Item | Segmented Control（468:9076）のParts | セット 468:9320 | 84 | Size: 3（各 28）、Shape: Rounded / Pill（各 42）、Content: Label / Icon Only（各 42）、Selected: False（48）/ True（36）、State: Default / Focused / Disabled（各 24）/ Hovered（12、Selected = Falseのみ） | Label（text）、Show Icon（boolean） | なし（`SegmentedControl.tsx` の中） | segmented-control.md |
| Dialog | Dialog（489:1072） | セット 489:1319 | 8 | Variant: Default（5）/ Confirmation（3）、Size: Medium（1）/ Small（6）/ Large（1）、Layout: Wide（4）/ Narrow / Stacked（各 2） | Title（text）、Content / Actions（slot）、Show Title / Show Actions / Show Top Line / Show Bottom Line（boolean） | `Dialog` | dialog.md |
| Drawer | Drawer（489:1320） | セット 489:1516 | 6 | Side: Bottom / Right（各 3）、Layout: Narrow / Wide / Stacked（各 2） | Dialogと同じ | `Drawer` | drawer.md |
| Switch | Switch（524:11620） | セット 524:19925 | 24 | Size: Medium / Small（各 12）、Checked: Off / On（各 12）、State: Default / Hovered / Pressed / Focused / Read Only / Disabled（各 4） | Label（text）、Show Support Text（boolean） | `Switch` | switch.md |
| Switch Control | Switch（524:11620）のParts | セット 524:11673 | 24 | Switchと同じ | — | なし（`Switch.tsx` の中） | switch.md |
| Menu | Menu（537:12390） | セット 537:13378 | 3 | Size: Medium / Small / Large | Items（slot） | `Menu` | menu.md |
| Menu Item | Menu（537:12390）のParts | セット 537:13231 | 60 | Size: Medium / Small / Large（各 20）、Type: Default / Danger / Check / Submenu（各 15）、State: Default / Highlighted / Focused / Disabled / Disabled Focused（各 12） | Label / Description / Shortcut（text）、Show Icon / Show Description / Show Shortcut / Checked（boolean）、Icon（中の部品の差し替え） | なし（`MenuList.tsx` の中） | menu.md |
| Menu Group Label、Menu Divider | Menu（537:12390）のParts | セット 537:13238、537:13245 | 各3 | Size: Medium / Small / Large | Label（text、見出しだけ） | なし（`MenuList.tsx` の中） | menu.md |
| Tabs | Tabs（545:404） | セット 545:976 | 6 | Size: Medium / Small / Large（各 2）、Width: Hug / Fill（各 3） | Show Tab 3〜Show Tab 6（boolean） | `Tabs` | tabs.md |
| Tab | Tabs（545:404）のParts | セット 545:609 | 18 | Size: Medium / Small / Large（各 6）、Selected: False（12）/ True（6）、State: Default / Focused（各 6）/ Hovered / Disabled（各 3、Selected = Falseのみ） | Label（text）、Show Icon / Show Count（boolean） | なし（`Tabs.tsx` の中） | tabs.md |
| Banner | Banner（553:13591） | セット 553:14096 | 20 | Status: Info / Success / Warning / Error / Neutral（各 4）、Titled: False / True（各 10）、Layout: Wide / Narrow（各 10） | Title / Message（text）、Actions（slot）、Show Actions / Show Close（boolean） | `Banner` | banner.md |
| Toast | Toast（561:14167） | セット 561:14328 | 8 | Type: Default / Success / Error / Loading（各 2）、Described: False / True（各 4） | Message / Title / Description（text）、Show Action（boolean） | `toast()`、`ToastRegion` | toast.md |
| Card | Card（516:18753） | セット 518:11320 | 16 | Variant: Plain / Outlined / Elevated / Cover（各 4）、Orientation: Vertical（12）/ Horizontal（4、Defaultのみ）、State: Default（8）/ Hovered / Focused（各 4） | Title（text）、Media / Content / Footer / Top（slot）、Show Content / Show Footer / Show Top（boolean） | `Card` | card.md |
| Accordion | Accordion（569:14804） | 単体 569:15003 | 1 | — | Items（slot） | `Accordion` | accordion.md |
| Accordion Item | Accordion（569:14804）のParts | セット 569:15002 | 10 | Open: False / True（各 5）、State: Default / Hovered / Pressed / Focused / Disabled（各 2） | Title / Description / Value（text）、Content（slot）、Show Divider / Show Icon / Show Description / Show Value（boolean）、Icon（中の部品の差し替え） | なし（`Accordion.tsx` の中） | accordion.md |
| Table | Table（583:15671） | セット 584:2686 | 2 | Layout: Rows / Scroll（各 1） | Rows / Pinned（slot） | `Table` | table.md |
| Table Row | Table（583:15671）のParts | セット 583:15888 | 4 | Type: Header / Body / Total、Selected: False / True（Bodyのみ） | Cells（slot）、Show Divider / Show Checkbox / Show Menu（boolean） | なし（`columns` と `rows`） | table.md |
| Table Header Cell | Table（583:15671）のParts | セット 583:15782 | 16 | Align: Start / End（各 8）、Sort: Off（2）/ Unsorted（6）/ Ascending（4）/ Descending（4）、State: Default / Hovered / Focused | Label（text） | なし（`columns` の `header`） | table.md |
| Table Cell | Table（583:15671）のParts | セット 583:15818 | 11 | Type: Text / Title / Total / Loading / Custom、Align: Start / End、State: Default / Hovered / Focused | Value（text）、Content（slot） | なし（`rows` の `cells`） | table.md |
| Table Selection Bar | Table（583:15671）のParts | 単体 584:2033 | 1 | — | Label（text）、Actions（slot）、Show Menu（boolean） | なし（`selectionActions` と `selectionMenu`） | table.md |
| Table Stacked Header | Table（583:15671）のParts | 単体 584:2058 | 1 | — | Label（text）、Show Checkbox / Show Sort（boolean） | なし（`narrow="stack"`） | table.md |
| Table Record | Table（583:15671）のParts | セット 584:2365 | 2 | Selected: False / True（各 1） | Title（text）、Fields（slot）、Show Divider / Show Checkbox / Show Menu（boolean） | なし（`narrow="stack"`） | table.md |
| Table Field | Table（583:15671）のParts | セット 584:2317 | 2 | Type: Text / Custom（各 1） | Label / Value（text）、Content（slot） | なし（`narrow="stack"`） | table.md |
| Table Empty | Table（583:15671）のParts | 単体 584:2366 | 1 | — | Title / Description（text）、Show Description / Show Action（boolean） | なし（`empty`） | table.md |
| Date Picker | Date Picker（592:17489） | セット 592:19881 | 42 | Size: Small / Medium / Large（各 14）、Filled: False / True（各 21）、State: Default / Hovered / Focused / Open / Invalid / Disabled / Read Only（各 6） | 中の `Text Field` のプロパティ | `DatePicker` | date-picker.md |
| Calendar | Date Picker（592:17489）のParts | セット 592:18371 | 4 | Size: Medium / Large（各 2）、View: Days / Months（各 2） | Show Week 5 / Show Week 6（boolean） | なし（`Calendar.tsx`。外に出していない） | date-picker.md |
| Calendar Day | Date Picker（592:17489）のParts | セット 592:17682 | 32 | Size: Medium / Large、Mark: None / Text、Selected: False / True（各 16）、State: Default / Hovered / Focused / Unavailable（各 8） | Number / Mark Text（text）、Show Number / Today（boolean） | なし（同上） | date-picker.md |
| Calendar Month | Date Picker（592:17489）のParts | セット 592:17711 | 8 | Selected: False / True（各 4）、State: Default / Hovered / Focused / Unavailable（各 2） | Month（text） | なし（同上） | date-picker.md |
| Calendar Heading | Date Picker（592:17489）のParts | セット 592:17750 | 6 | Open: False / True（各 3）、State: Default / Hovered / Focused（各 2） | Label（text） | なし（同上） | date-picker.md |
| Date Picker Popup | Date Picker（592:17489）のParts | 単体 592:18372 | 1 | — | — | なし（同上） | date-picker.md |
| Date Range Picker | Date Range Picker（601:4532） | セット 601:8225 | 42 | Size: Small / Medium / Large（各 14）、Filled: False / True（各 21）、State: Default / Hovered / Focused / Open / Invalid / Disabled / Read Only（各 6） | Show Label / Show Support Text（boolean） | `DateRangePicker` | date-range-picker.md |
| Calendar Range | Date Range Picker（601:4532）のParts | セット 601:5915 | 2 | Size: Medium / Large（各 1） | Show Week 5 / Show Week 6（boolean） | なし（DatePickerの `Calendar.tsx` の `range`。外に出していない） | date-range-picker.md |
| Calendar Range Day | Date Range Picker（601:4532）のParts | セット 601:4685 | 22 | Size: Medium / Large（各 11）、Range: None（2）/ Start / Middle / Week Start / Week End / End（各 4）、Preview: False（12）/ True（10） | 中の `Calendar Day` のプロパティ | なし（同上） | date-range-picker.md |
| Picker Footer | Date Range Picker（601:4532）のParts | セット 601:6398 | 2 | Ready: True / False（各 1） | Summary（text） | なし（`PickerFooter.tsx`。外に出していない） | date-range-picker.md |
| Date Range Popup | Date Range Picker（601:4532）のParts | 単体 601:6399 | 1 | — | Show Presets（boolean） | なし（`DateRangePicker.tsx` の中） | date-range-picker.md |
| Appointment Picker | Appointment Picker（602:44） | セット 602:8222 | 42 | Size: Small / Medium / Large（各 14）、Filled: False / True（各 21）、State: Default / Hovered / Focused / Open / Invalid / Disabled / Read Only（各 6） | Placeholder / Value（text）、Show Label / Show Support Text（boolean） | `AppointmentPicker` | appointment-picker.md |
| Appointment Calendar | Appointment Picker（602:44）のParts | セット 602:5361 | 2 | Size: Medium / Large（各 1） | — | なし（`AppointmentCalendar.tsx`。`inline` で出る形） | appointment-picker.md |
| Time Slots | Appointment Picker（602:44）のParts | セット 602:324 | 4 | Status: Available / Empty / Loading / No Day（各 1） | Title（text） | なし（`TimeSlots.tsx`。外に出していない） | appointment-picker.md |
| Time Slot | Appointment Picker（602:44）のParts | セット 602:69 | 7 | Selected: False（4）/ True（3）、State: Default / Hovered / Focused（各 2）/ Unavailable（1） | Time（text） | なし（同上） | appointment-picker.md |
| Appointment Popup | Appointment Picker（602:44）のParts | 単体 602:6505 | 1 | — | — | なし（`AppointmentPicker.tsx` の中） | appointment-picker.md |
| Date Time Picker | Date Time Picker（602:9783） | セット 602:10882 | 24 | Size: Small / Medium / Large（各 8）、Filled: False / True（各 12）、State: Default / Invalid / Disabled / Read Only（各 6） | Show Label / Show Support Text（boolean） | `DateTimePicker` | date-time-picker.md |
| Date Field | Date Field（616:970） | セット 616:4781 | 48 | Names: Inside / Above（各 24）、Size: Small / Medium / Large（各 16）、Filled: False / True（各 24）、State: Default / Invalid / Disabled / Read Only（各 12） | Name 1 / Name 2 / Name 3（text）、Show Label / Show Support Text（boolean） | `DateField` | date-field.md |
| P1 の Figma 未作成 1 部品 | — | なし | — | — | — | なし | proposals.md |

読み取りで分かったこと（直すのは本人。本書では Figma を変えていない）:

- （解消済み、2026-11-12）Button ページに古い文書フレームが残っている: frame `Axes (old)` 124:472・`Button (old)` 124:247・`Button (old)` 157:609、instance `Header (old)` 128:392・136:692、section `Example (old)` 128:400・136:710、`Components (old)` 128:474・136:718、`Parts (old)` 128:497。2026-11-12 に本人の指示で 10 個とも削除した（DEV-397）。今の Button ページにあるのは `Button` 198:722・`Button Spec` 227:870・`Code` 228:871 だけ
- （解消済み、2026-11-12）_Doc ページに v1・v2 の部品が残っている: v1 `_Doc/Header (old)` 120:29、`_Doc/Note` 120:47、`_Doc/Table Row` 120:58 ほか単体 6、v2 `_Doc/Header` 135:56・Banner 135:57・Chip 135:60。どれも (old) のフレームからしか使われていなかった。DEV-24 で `_Archive` ページへ移し、2026-11-12 に (old) を消してインスタンスが 0 になったのを数えてから 12 個とも削除した（DEV-397、参照切れ 0）。今の `_Doc` には v3 の 4 部品だけがある
- pf-10-figma.md「Focus Ring ページ」は `Focus Ring (old)` が残っていると書くが、Focus Ring ページにあるのは 77:2 だけ（2026-10-06 に削除済み、todo.md 47 行目）
- pf-10-figma.md「Icons ページ」は Icon セットの Size を Small / Medium / Large / Extra Large の 4 段と書くが、実物は Extra Small を含む 5 段（2026-12-25に20を足して6段）
- Cover / Getting Started / Typography / Spacing & Layout / Elevation の 5 ページは空。Palette（61:2）は部品を持たない
- Button セットが使う変数は 48 件（color 20、dimension 14、opacity 6、typography 3、border 2、font 1、Text Style `Font/Label/MD`・`LG`）

## 4. 既存文書との食い違い（本書では直していない）

| 箇所 | 食い違い | 正しいと思われる方 |
|---|---|---|
| tasks/todo.md 52 行目 | Button の variant を「default / primary / secondary / **link** / danger」と書いている | button.md・コードは tertiary（2026-10-06 改名） |
| tasks/todo.md 53 行目 | 「Palette (old) を削除」が未完了のまま | 47 行目で完了（2026-10-06） |
| pf-08-layout.md「使い方」の CSS | `--layout-container-content` など接頭辞 `ac` が無い | 現行は `--ac-layout-*`（ADR 0002 §3） |
| pf-08-motion-state.md「disabled」 | 画像・アイコンは opacity.40 | button.md では icon.disabled（primary / danger）。部品は色トークン、opacity は画像だけ、と読み分ける |

## 5. 決定（2026-10-24、ユーザー）

DEV-129 で「判断待ち」として出した 9 点は、2026-10-24 にユーザーが全部推奨案で決めた（DEV-132）。

1. **一覧**: P1 は 12 部品（決定時は済 4 + 案 8）。言語切替の `LanguageSwitcher` は SegmentedControl の行に同居させ、12 部品のまま数えた（2026-12-28に作らないと決まり、行の数は変わらない。7）。Header / Dialog / MediaPlayer は P1 がそろってから P2 で設計する
   - 2026-12-28に、順番だけを変えた。ほかの部品や画面の材料になるものから作る: Divider・Tooltip → SegmentedControl → Dialog / Drawer → Card → Header。優先度（P1〜P3）とv1の完成条件は変えない
   - 2026-12-30に、HeaderとMediaPlayerを一覧から外した。どのプロダクトでも使う部品だけを置くため（本人。§1）
   - 2026-12-30に、次に作る共通部品と順番を決めた: Menu → Tabs → Banner → Toast → Accordion を1つずつ。そのあとTableとDatePicker（本人）。候補19個は https://claude.ai/artifact/3gSX4oEaBemmJiy83Rykfj で比べた
2. **sm 32 とターゲット 48**: sm は見た目 32 のまま、当たり判定を疑似要素で 48 に広げる。WCAG 2.2 AA（2.5.8）の最小 24 は sm でも満たしている
3. **TextField / Select の fullWidth 既定**: true（フォームは親の幅で組む）。Button は false のまま
4. **IconButton**: 既定 variant は tertiary。Figma の Variant は Default / Primary / Tertiary の 3 種で、secondary / danger はコードだけで持つ（件数は、形とオンの状態を足して138件になった。2026-12-25）
5. **Select**: Base UI（見た目と Field の検証をそろえる）。選択肢が 10 を超える入力が出たらネイティブを再検討する
6. **Link の size**: 持たない（親の文字を継承）。standalone も親の文字に合わせる
7. **言語切替**: 決定時は、SegmentedControlと同じ見た目でLinkを並べる別部品 `LanguageSwitcher` を作るとした。**2026-12-28に、本人が「部品としては作らない」と変えた。**公開サイトの言語の切り替え（pf-01 §5）は残り、画面を作るときにLinkなどで組む。SegmentedControlの土台も、ToggleGroupからRadioGroupに変えた（[segmented-control.md](segmented-control.md)）
8. **カードのホバー**: plain / outlined は画像 scale 1.02 + タイトルの下線。lift（−2px + shadow.lifted）は elevated だけ。pf-08-motion-state.md の未決 1 もこれで閉じた。`cover`（2026-12-30に追加）は plain と同じ
9. **値の状態**: State と別の軸にする（§2.1 規則 2）。Button の格子（横 = State）とは矛盾しない
