# 部品ごとの設計案（DEV-129、2026-10-24、案）

部品共通の規則・一覧・Figma との対応表は [README.md](README.md)。本書は優先度の高い 8 部品の **案**で、Figma で部品を作る前の叩き台。確定は本人が Figma 上で行い、その後コードを合わせる（Figma 先行 → 承認 → コード追従）。Button は [button.md](button.md) が正。2026-10-24 にユーザーが決めた点（README §5、DEV-132）は「決定」と書いた。それ以外は案のまま。

各部品の「Figma」欄の variant 数は、プロパティの値の積から出した見積もり。

## 1. Link

2026-12-25に決定し、実装した。正は [link.md](link.md)。この案から変えたのは2点。hoverで下線を2pxにするのをやめて1pxのままにし、`iconAfter` をやめて矢印を種類ごとに決めた。

## 2. IconButton

2026-12-25に決定し、実装した。正は [icon-button.md](icon-button.md)。この案から変えたのは3点。`md` のアイコンをButtonと同じ16に、`lg` を20にした。SNSのロゴ（`brand`）とリンク（`href`）を足した。オンの状態はFigmaの `State` に混ぜず、独立した `Selected` にした。

## 3. TextField（Textarea を含む）

作成済み。1行の欄は [text-field.md](text-field.md)、複数行の欄は [text-area.md](text-area.md)。

2026-12-25と26に本人が決めて、ここにあった案から変えたところ: 地の色は付けない。枠は薄い線（border.default）。フォーカスは枠そのものを太くし、外にリングを出さない。説明は欄の下に置き、エラーと入れ替える。必須の印は赤い `*`。複数行は `multiline` ではなく別の部品にする。`iconBefore` と `suffix` は、何でも置けるスロットに替える。検索とチャットのために、丸い形（pill）を足す。

## 4. Select

2026-12-27に決定し、実装した。正は [select.md](select.md)。この案から変えたのは次の点。

- いくつも選べる形（`multiple`）、項目のアイコン・説明・見出し、丸い形（pill）を足した
- 選んだ項目の印は、左のチェックと青い文字ではなく、右の青いチェックだけにした。いくつも選べる形は、左の四角だけ
- 指している項目の地は、hoveredではなく1段濃いpressedにした
- 項目の左右の余白は12ではなく、欄の文字と左端がそろう幅にした（`sm` と `md` は8、`lg` は12）
- FigmaのSelectに `Shape`・`Filled` の軸とRead Onlyを足して84にし、項目は36にした

## 5. Checkbox / Radio

2026-12-27に決定し、実装した。正は [checkbox.md](checkbox.md) と [radio.md](radio.md)。この案から変えたのは次の点。

- 未選択の枠はborder.bold（濃い線）ではなく、入力欄と同じborder.default
- まとまりを `CheckboxGroup` と `RadioGroup` の部品にし、名前・説明・エラーを持たせた。`invalid` はやめ、`error` に文を渡す
- InvalidとRead Onlyを、上書きにせずFigmaの `State` に入れた。四角と丸だけの部品を分けた
- 押せる高さは48ではなく、`sm` 36・`md` 40

## 6. SegmentedControl

済。[segmented-control.md](segmented-control.md)。この案から変わった点:

- LanguageSwitcherは作らない（2026-12-28、本人）
- 土台をToggleGroupからRadioGroup + Radioに変えた。もう一度押しても外れず、Tabで選んだ所に入る
- 選んだ項目の面をelevation.surface.overlay、溝と面の間を4にし、`shape`（rounded・pill）と `fullWidth` を足した。`items` は、Selectとそろえて `options` にした

## 7. Tag

2026-12-24に決定し、実装した。正は [tag.md](tag.md)。この案の `variant`（neutral / brand / accent）はやめて `color` 1つにした（brandとaccentの青が同じ色のため）。

## 8. Card（作品カード）

済（2026-12-30）。[card.md](card.md)。案から変わった所は、`cover`（背景が画像）を足したこと、下の段と画像と中身を入れ替えられるようにしたこと、`href` を必須にしなかったこと、カードの角を24にしたこと、押すと縮むようにしたこと。

## P2 以降（一覧の要点のみ）

| 部品 | 要点 |
|---|---|
| Dialog / Drawer | 済。[dialog.md](dialog.md)、[drawer.md](drawer.md) |
| Tooltip | 済。[tooltip.md](tooltip.md) |
| Toast | 済。[toast.md](toast.md) |
| Divider | 済。[divider.md](divider.md) |
| Switch | 済。[switch.md](switch.md) |
| Tabs | 済。[tabs.md](tabs.md) |
| Banner | 済。[banner.md](banner.md) |
| Accordion | 済。[accordion.md](accordion.md) |
| Table | 済。[table.md](table.md) |
| DatePicker | 済。[date-picker.md](date-picker.md) |
| DateRangePicker | 済。[date-range-picker.md](date-range-picker.md) |
| AppointmentPicker | 済。[appointment-picker.md](appointment-picker.md) |
| DateTimePicker | 済。[date-time-picker.md](date-time-picker.md) |
| DateField | 済。[date-field.md](date-field.md) |
| Chip | P3。必要になった画面で設計する |
