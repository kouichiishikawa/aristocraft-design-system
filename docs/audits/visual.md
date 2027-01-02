# 全storyの画像の点検

全部のstoryをLightとDark、幅390・768・1440で撮り、崩れを探した結果。撮り方と、もう一度撮る方法は [packages/ui/visual/README.md](../../packages/ui/visual/README.md)。撮った日: 2027-01-02。元の課題: DEV-1225。

画像はリポに入れていない。崩れの画像を並べたページは https://claude.ai/artifact/Fqz7WJFipnuTWKVsH5hDXE （本人だけが開ける）。

## 結果

| 点検 | 結果 |
| --- | --- |
| 撮った枚数 | 3642枚中3642枚（story 607件 × 明暗 × 3つの幅）。撮れないもの0枚 |
| 2回撮って比べた違い | 0枚。1画素から数え、外したstoryは無い |
| 目で見た枚数 | 同じ見た目をまとめた1728枚（561組）。127枚のシートを全部見た |
| 見つかった崩れ | 部品6件、story 5件。どちらも全部直すと本人が決めた（2027-01-02） |

部品は `eb1b9c1`（PR #81まで）。比べた2回の名前は `02370ce-1` と `ab380cf-1`（この道具を作っている途中のコミット。`packages/ui/src` は同じ）。

## 直すもの

部品（P1〜P6）は `DEV-1400` で直す。story（S1〜S5）は `DEV-1401` で直した（下の「storyの直し」）。

| 番号 | 対象 | 崩れ | 見えるstory |
| --- | --- | --- | --- |
| P1 | DateRangePicker | 終わりの日を選ぶ前、指している日の右端だけ線が消え、囲みが閉じない | `daterangepicker--half-way`。全部の幅と明暗 |
| P2 | DateRangePicker | 期間の文が長いと面が14pxほど広がり、カレンダーと「決定」の右端がずれる。仕様は「文は2行まで」 | `daterangepicker--presets`。768と1440 |
| P3 | DatePicker | 下から出る面で「次の月」にフォーカスすると、吹き出しが「閉じる」を隠す | `datepicker-behavior--keyboard`。390 |
| P4 | AppointmentPicker | 全体が無効なのに、月の「⌄」と今日の点が濃いまま | `appointmentpicker--inline-disabled` |
| P5 | AppointmentPicker | 欄のアイコンだけ、ほかの日付の部品より薄い | `a2ui-catalog--dates-taken` |
| P6 | SegmentedControl | 幅が約166pxまで狭いと、文字が選ばれた面の下に隠れる。仕様は「項目の中で折り返す」 | `segmentedcontrol-motion-and-names--slide`。390 |
| S1 | Menuのstory | Triggers（Darkも）を開くと、手元でビルドした公開用のStorybookでページが固まる（公開先では未確認）。`waitFor` の中で要素を足して消すため、無限にくり返す | `menu--triggers`・`menu--triggers-dark` |
| S2 | Tooltipのstory | 左右の余白160pxが固定で、ボタンが約40pxにつぶれる | Tooltipの全story。390 |
| S3 | Menuのstory | 3つの大きさが縦に伸びて、同じ高さに見える | `menu--sizes` |
| S4 | RadioGroupのstory | 小さい丸だけ上にずれる | `radiogroup--control-only` |
| S5 | Iconのstory | 見出し「brand」だけ書体の指定が無く、大きい | `icon--gallery` |

### storyの直し（2027-01-02）

| 番号 | 直したこと | 直す前 → 直した後 |
| --- | --- | --- |
| S1 | 色を `waitFor` の外で読む。同じ書き方だったほかの2か所（Default・Details）も直した | 公開用のStorybookで10秒たっても応答なし → すぐに応答する |
| S2 | 左右の余白を、狭い画面だけ画面の幅の21%に減らした | 幅390で、ボタンの幅38px → 158px（文字が全部読める） |
| S3 | 上でそろえ、縦に伸ばさない | 高さ48・48・48 → 32・40・48 |
| S4 | 縦の中心をそろえた | 小さい丸の中心だけ2px上 → 4つとも同じ高さ |
| S5 | ほかの見出しと同じ書体を指定した | 18.72px → 12px |

直したあとに全部を撮り（`3fe478f-1`、3648枚中3648枚）、`ab380cf-1` と比べた。変わったのは36枚で、全部がS2〜S5のstory。S1のstoryの画像は変わらない。ほかの違いは、あとから増えた `icon--gallery-extra-small` の6枚だけ。

## 残すもの

| 見えたもの | 残す理由 |
| --- | --- |
| Avatarの40・48pxで、「99+」が2文字の頭文字に触れる | 件数が100以上で、写真が無く、小さいときだけ。大きさを上げれば離れる |
| AvatarGroupの「+99」が左に寄って見える | 文字は円の中心にある。左が隣の人で切り抜かれるため |
| 空のTableで、見出しの左が空く（選ぶ列の分） | 行が入ったときに列が動かない。意図かどうかは仕様に書かれていない |
| Tabsの中身のフォーカスの線だけ直角 | 線の角は「要素の角丸+2px」で、中身には角丸が無い |
| Tableの選択中の帯で、390のボタンが縦線に約2pxまで近づく | 重なってはいない。ボタンの文字を短くすれば離れる |
| RadioGroupの無効の項目で、説明だけ薄くならない | 選べない理由を読ませるのに役立つ |
| Cardの画像の角の、1pxのにじみ | 拡大しないと見えない |
| DateRangePickerだけ数字の間隔が広い | 打つ間に「〜」が動かないようにする指定 |
| Toastの題名が、390で「た。」だけ折り返す | 文の長さによる。ボタンが下へ回る条件は仕様どおり |
| Darkのdefaultのボタンと、Lightの完了のBannerの面が薄い | 仕様か、本人が承知で決めたもの（`button.md`、`banner.md`） |
| Button・Card・Bannerなどのstoryが、390や768で横にはみ出す（25件） | storyの固定の幅や、折り返さない並べ方のため |
| フォームのstoryで、欄とボタンがくっつく | 動きを試すためのstoryで、見本ではない |
| Checkboxの3列、Avatarの件数が隣に触れる、Cardの長い文字 | storyの並べ方と、仕様で勧めていない中身のため |

## この画像では確かめられないこと

- 強制カラーと、マウスで押している間の見た目。試験の道具の中でしか出せず、ふだんの色で写る。名前に `forced-colors` が付くstoryは、画像では判断しない
- `play` が途中で失敗した13件（32枚）の、最後の姿。止まった所が写っている
  - 幅390だけ（10件）: `accordion--default`、`banner--default`、`banner--with-title`、`datepicker-behavior--choosing`、`datepicker-behavior--keyboard`、`datepicker--sizes`、`datepicker--dots`、`datepicker--marks`、`table-behavior--server-rendered`、`a2ui-catalog--table-in-data`。広い画面を前提にした確認のため
  - Darkだけ（2件）: `segmentedcontrol--theme`、`a2ui-catalog--card-text-colors`。Lightを前提にした確認のため
  - 全部（1件）: `table-behavior--forced-colors`。試験の道具にしか無い操作を呼ぶため
- 1色だけの画像になる、`server-rendered`・`server-html` のstoryと `a2ui-catalog--unknown-component-on-create`。最後に部品を外すか、何も出さないのが正しい
