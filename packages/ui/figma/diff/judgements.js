// What was decided about each known difference. `where` says which differences it covers; keep it as narrow as the reason.
// `kind`: figma / code = to be fixed there, undecided = new, the user has not chosen a side yet, known = decided or written in the docs, limit = not a real difference.
// How to add one: README.md, 判断を足す.

const px = (within) => ({ within });
const name = (set, key, code) => ({ set, layer: '', key: [key].flat().map((k) => `${k}: 名前`), code });

export default [
  // ---- Figma ----
  {
    kind: 'figma', title: '書体の変数の値が、Inter Displayではなく、Interになっている',
    why: '欧文の書体はInter Displayと決めてある（2026-10-06）。Interは、スクリプトでText Styleを直すあいだだけの値（`docs/pf-10-figma.md`）。Figmaの文字の幅も、Interで測った値になっている',
    fix: '本人が、Figmaの `Typography/Family/Sans` をInter Displayに戻す（この値は本人だけが変える）',
    where: { set: '変数', layer: ['Typography/Family/Sans', 'Font/Family/Default'], figma: 'Inter', code: 'Inter Display' },
  },

  // ---- Code ----

  // ---- Known ----
  {
    kind: 'known', title: 'Buttonのフォーカスの輪の幅が、ボタンに合っていない',
    why: '輪は外側2pxなので、ボタンより4px広いはずが、0〜1pxしか広くない。FigmaのButtonのページの細かい食い違いは「そのままでよい」（本人、2026-12-28）',
    where: { set: 'Button', layer: 'Focus Ring', key: 'w', ...px(4.05) },
  },
  {
    kind: 'known', title: 'ButtonとTagの長い文字を「…」で省略するのは、コードだけ',
    why: '`docs/components/button.md` と `tag.md`（本人の決定、2026-12-28）。Figmaの部品は文字の長さに合わせて伸びるので、入りきらないことが無い',
    where: { set: ['Button', 'Tag', 'Text Area', 'Dialog', 'Drawer', 'Card', 'Banner', 'Toast', 'Table Selection Bar', 'Table Stacked Header', 'Table Empty', 'Picker Footer', 'Date Range Popup', 'Appointment Popup'], layer: ['Label', /(Clear|Confirm)\/Label$/, /^Body\/Presets\/Button#\d\/Label$/, 'Sort Button/Label', 'Action/Button/Label', 'Field/Top/Tag/Label', 'Field/Bottom/Button/Label', 'End/Action/Label', /^Footer\/Actions\/Button#\d\/Label$/, /Footer\/Tag\/Label$/, /Actions\/Button\/Label$/], key: '省略', figma: false, code: true },
  },
  {
    kind: 'known', title: 'IconButtonのSecondaryとDangerは、コードだけにある',
    why: '`docs/components/README.md` §5の決定5',
    where: { set: 'Icon Button', key: 'Variant: 値', figma: 'Default、Primary、Tertiary', code: 'Danger、Default、Primary、Secondary、Tertiary' },
  },
  {
    kind: 'known', title: 'Checkboxの必須の印が、Figmaでは枠の右端にある',
    why: '`docs/components/checkbox.md`。コードは文字のすぐ後ろに置く',
    where: { set: 'Checkbox', layer: 'Text/Label Row/Required', key: 'x' },
  },
  {
    kind: 'known', title: 'Linkの矢印の大きさは、コードでは文字に合わせる',
    why: '`docs/components/link.md`。Linkは文字の大きさを持たない。label.lgの中では、どちらも16px',
    where: { set: 'Link', layer: /External$|Arrow$/, key: ['幅の変数', '高さの変数'], figma: 'Dimension/Size/400', code: 'Font/Label/LG' },
  },
  {
    kind: 'known', title: 'Filledは、Figmaだけの軸',
    why: '入力された文字と例の文字の見た目を分けて置くため（`text-field.md`、`text-area.md`、`select.md`）。コードでは `value` で決まる',
    where: { set: ['Text Field', 'Text Area', 'Select', 'Date Picker', 'Date Range Picker', 'Appointment Picker', 'Date Time Picker', 'Date Field'], key: 'Filled' },
  },
  {
    kind: 'known', title: '名前が違うが、部品の一覧に対応が書いてある',
    why: '`docs/components/README.md` の部品の一覧に、Figmaの名前がこのまま載っている。コードのpropは、中身を渡すと出る形なので、`Show …` に当たる名前を持たない',
    where: [
      name(['Checkbox', 'Checkbox Group', 'Radio', 'Radio Group', 'Select', 'Switch', 'Text Area', 'Text Field', 'Date Range Picker', 'Appointment Picker', 'Date Time Picker', 'Date Field'], 'Show Support Text', 'description'),
      name('Support Text', 'Text', 'description'), name('Support Text', 'Count', 'maxLength'),
      name(['Checkbox Group', 'Radio Group'], 'Options', 'children'),
      name('Avatar Group', 'Avatars', 'people'), name('Avatar Group', 'Show Overflow', 'max'),
      name('Avatar', 'Show Image', 'src'), name('Avatar', 'Show Icon Badge', 'badgeIcon'), name('Avatar', 'Wide Count', 'count'),
      { set: 'Avatar', key: 'Stacked', code: 'なし' },
      name('Badge Count', 'Label', 'count'), name('Tooltip', 'Label', 'content'), name('Icon', 'Glyph', 'icon'),
      name('Select', 'Show Icon', 'options'), name('Select Item', 'Selected', 'value'),
      name('Segmented Control', ['Show Item 3', 'Show Item 4'], 'options'), name('Segmented Control Item', ['Show Icon', 'Label'], 'options'), name('Segmented Control Item', 'Selected', 'value'),
      name('Menu Group Label', 'Label', 'heading'),
      name('Tabs', ['Show Tab 3', 'Show Tab 4', 'Show Tab 5', 'Show Tab 6'], 'items'), name('Tab', 'Selected', 'value'),
      name('Text Area', 'Min 3 Rows', 'minRows'), name('Text Field', 'Clear Button', 'clearable'),
    ],
  },
  {
    kind: 'known', title: 'SegmentedControlのContentは、コードでは `iconOnly` と、項目に渡すアイコンで決まる',
    why: '`docs/components/segmented-control.md`。Figmaは3つの形を1つの軸に置く。コードは `icon` を渡すとアイコンと文字、`iconOnly` でアイコンだけになる。どちらも初めはアイコンだけではない',
    where: { set: ['Segmented Control', 'Segmented Control Item'], layer: '', key: ['Content: 名前', 'Content: 値', 'Content: 既定'] },
  },
  {
    kind: 'known', title: 'TabsのWidthは、コードでは `fullWidth`',
    why: '`docs/components/tabs.md`。FigmaはHugとFill、コードはオンとオフ',
    where: { set: 'Tabs', layer: '', key: ['Width: 名前', 'Width: 値', 'Width: 既定'] },
  },
  {
    kind: 'known', title: 'アイコンだけの項目は、コードではアイコンを消せない',
    why: '`docs/components/segmented-control.md`。Figmaの `Show Icon` は文字つきの項目のための切り替え。コードは `iconOnly` に `icon` が無いと型エラーになる',
    where: { set: 'Segmented Control Item', variant: /Content=Icon Only/, layer: 'Icon', key: 'layer', figma: 'ない', code: 'ある' },
  },
  {
    kind: 'known', title: 'Menu ItemのTypeは、コードでは項目に渡すもので決まる',
    why: '`docs/components/menu.md`。`danger`、`checked`、`items` のどれを渡したかで形が変わる。種類を書くpropは無い',
    where: { set: 'Menu Item', key: 'Type', code: 'なし' },
  },
  {
    kind: 'known', title: 'Menu ItemのCheckedは、Figmaではオンから始まる',
    why: 'チェックの形を見せるための見本。コードの `checked` は必ず渡すもので、既定は無い（`docs/components/menu.md`）',
    where: { set: 'Menu Item', key: 'Checked: 既定', figma: 'true', code: 'checked = false' },
  },
  {
    kind: 'known', title: 'Toastの種類と説明の有無は、コードでは呼び方で決まる',
    why: '`docs/components/toast.md`。種類は `toast.success()` のように関数の名前で、説明は `description` を渡すと出る。1文だけのMessageと、説明が付くときのTitleは、コードでは同じ文',
    where: [{ set: 'Toast', key: ['Type', 'Described'], code: 'なし' }, name('Toast', 'Title', 'message')],
  },
  {
    kind: 'known', title: 'DialogとDrawerのLayoutと上下の線は、Figmaだけの切り替え',
    why: '`docs/components/dialog.md`、`drawer.md`。コードは画面の幅・ボタンの文字の長さ・隠れた中身の有無から自分で決める。`Content` は `children` に当たる',
    where: [{ set: ['Dialog', 'Drawer'], key: ['Layout', 'Show Top Line', 'Show Bottom Line'], code: 'なし' }, name(['Dialog', 'Drawer'], 'Content', 'children')],
  },
  {
    kind: 'known', title: 'BannerのLayoutは、コードでは箱の幅から決まる',
    why: '`docs/components/banner.md`。Figmaの部品は自分の幅で形を変えられないので、WideとNarrowを選ぶ。`Titled` は `title` の有無、`Message` は `children` に当たる',
    where: [{ set: 'Banner', key: 'Layout', code: 'なし' }, name('Banner', 'Titled', 'title'), name('Banner', 'Message', 'children')],
  },
  {
    kind: 'known', title: 'Cardの向きは、コードではカードの幅から決まる（`auto`）',
    why: '`docs/components/card.md`。Figmaの部品は自分の幅で形を変えられないので、VerticalとHorizontalを選ぶ。`Content` は `children` に当たる',
    where: [{ set: 'Card', layer: '', key: ['Orientation: 値', 'Orientation: 既定'] }, name('Card', ['Content', 'Show Content'], 'children')],
  },
  {
    kind: 'known', title: '枠なしのCardの角丸は、コードではフォーカスの輪の形になる',
    why: '`docs/components/card.md`。面も線も無いので、ふだんは見えない。輪の角丸は「Focus Ring」の層で比べる',
    where: { set: 'Card', variant: /Variant=Plain/, layer: '', key: ['角丸', '角のなめらかさ', '角丸の変数'], figma: [0, null], code: [16, 0.6, 'Dimension/Radius/400'] },
  },
  {
    kind: 'known', title: 'Coverの絵が読み込まれる前の地は、コードでは暗い灰色',
    why: '`docs/components/card.md`。絵が届く前も白い文字を読めるようにするため。Figmaはほかの見た目と同じ薄い灰色で、絵に隠れて見えない',
    where: { set: 'Card', layer: 'Surface/Media Area', key: ['塗り', '塗りの変数'], code: null },
  },
  {
    kind: 'known', title: 'Coverの文字の影を、Figmaは層の影、コードは `text-shadow` で描く',
    why: '`docs/components/card.md`。値は同じ `elevation.shadow.text`。`text-shadow` は中の文字にも受け継がれるので、中の層にも出る。違う値になると、新しいずれとして出る',
    where: [
      { set: 'Card', layer: /^Surface\/(Text\/(Body|Footer)|Top Area)/, key: ['影', '影の値'], figma: ['Elevation/Shadow/Text', '0 0 2 0 #000000/0.3, 0 0 10 0 #000000/0.4 · 0 0 2 0 #000000/0.3, 0 0 10 0 #000000/0.4'], code: null },
      { set: 'Card', layer: /^Surface\/(Text|Top Area)/, key: 'ほかの見た目', figma: [null, 'variable modes 1'], code: 'textShadow rgba(0, 0, 0, 0.3) 0px 0px 2px, rgba(0, 0, 0, 0.4) 0px 0px 10px' },
    ],
  },
  {
    kind: 'known', title: 'Accordion Itemの名前は、コードでは項目に渡すものの名前になる',
    why: '`docs/components/accordion.md`。`Open` ははじめに開いておく `defaultValue`、`Value` は `value`（項目を見分ける文字）と重なるので `detail`。項目の間の線は、コードでは2つ目から自動で付く',
    where: [
      name('Accordion Item', 'Open', 'defaultValue'), name('Accordion Item', ['Value', 'Show Value'], 'detail'),
      { set: 'Accordion Item', layer: '', key: 'Show Divider', code: 'なし' },
    ],
  },
  {
    kind: 'known', title: 'Accordionの見出しの行の角丸は、フォーカスの輪の形になる',
    why: '`docs/components/accordion.md`。行には面も線も無いので見えない。輪は行の6px内側に出るので、輪の16に6を足した値。輪の角丸は「Focus Ring」の層で比べる',
    where: { set: ['Accordion', 'Accordion Item'], layer: /Header$/, key: '角丸', figma: 0, code: 22 },
  },
  {
    kind: 'known', title: 'Tableの部品の名前は、コードでは列と行に渡すものの名前になる',
    why: '`docs/components/table.md`。コードは部品を並べず、`columns` と `rows` のデータを受け取る。行と行の間の線、見出しとふつうの行の区別は自動。見出しの `Sort` は、並べ替えられる列かどうか（`sortable`）と、今の並び（`sort`）に分かれる',
    where: [
      ...['Table Row', 'Table Record'].flatMap((set) => [{ set, layer: '', key: 'Show Divider', code: 'なし' }, name(set, 'Show Checkbox', 'selectable')]),
      { set: ['Table Row', 'Table Cell', 'Table Field'], layer: '', key: 'Type', code: 'なし' }, { set: 'Table Cell', layer: '', key: 'Align', code: 'なし' },
      name('Table Header Cell', 'Label', 'header'), { set: 'Table Header Cell', layer: '', key: ['Sort: 名前', 'Sort: 値', 'Sort: 既定'] },
      name('Table Cell', ['Content', 'Value'], 'cells'), name('Table Record', ['Fields', 'Title'], 'cells'), name('Table Field', ['Content', 'Value'], 'rows'), name('Table Field', 'Label', 'header'),
      name('Table Selection Bar', 'Actions', 'selectionActions'), name('Table Selection Bar', 'Show Menu', 'selectionMenu'), name('Table Selection Bar', 'Label', 'selected'),
      name('Table Stacked Header', 'Show Checkbox', 'selectable'), { set: 'Table Stacked Header', layer: '', key: 'Show Checkbox: 既定' }, name('Table Stacked Header', 'Show Sort', 'onSortChange'), { set: 'Table Stacked Header', layer: '', key: 'Label', code: 'selectAll（コードに無い）' },
    ],
  },
  {
    kind: 'known', title: 'Tableの見出しと題名のマスは、コードでは地の色を持つ',
    why: '`docs/components/table.md`。横に動かしたときの題名と、縦に動かしたときの見出しの下を、ほかのマスが通る。地が無いと文字が重なる。色はページの地と同じなので、動かすまでは見えない',
    where: { set: ['Table', 'Table Row', 'Table Header Cell', 'Table Cell'], layer: /^$|Table (Header )?Cell(#\d)?$/, key: ['塗り', '塗りの変数'], figma: null, code: ['#f8f6f4 · #12100d', 'Elevation/Surface/Default'] },
  },
  {
    kind: 'known', title: 'Tableの行の左右の余白は、コードでは端のマスが持つ',
    why: 'Figmaは行に8とマスに12、コードは端のマスに20。文字の位置は同じ（中の文字の層で比べている）。地と押せる範囲が、箱の端まで届く',
    where: [
      { set: ['Table', 'Table Row'], layer: /^$|Table Row#\d$/, key: ['左の余白の変数', '右の余白の変数'], figma: 'Dimension/Space/200', code: null },
      { set: ['Table', 'Table Row'], layer: /Table (Header )?Cell(#\d)?$/, key: ['左の余白の変数', '右の余白の変数'], figma: 'Dimension/Space/300', code: 'Dimension/Space/500' },
      { set: ['Table', 'Table Row'], layer: /Table (Header )?Cell#\d$/, key: ['x', 'w'], ...px(8.55) },
      { set: 'Table', layer: /^Pinned\/.*Cell$/, key: ['x', 'w'], ...px(16.05) },
    ],
  },
  {
    kind: 'known', title: 'Tableの並べ替えのボタンの角丸は、フォーカスの輪の形になる',
    why: 'ボタンには面も線も無いので見えない。輪の角丸は「Focus Ring」の層で比べる',
    where: { set: ['Table', 'Table Row', 'Table Header Cell'], layer: /Button$/, key: '角丸', figma: 0, code: 4 },
  },
  {
    kind: 'known', title: '1件ずつの形で行を選べないとき、コードは「すべて選ぶ」の文字を出さない',
    why: '文字は四角の名前なので、四角と一緒に消える。Figmaでは、四角だけを消すと文字が残る。並べ替えのボタンの位置は同じ',
    where: { set: 'Table Stacked Header', layer: ['', 'Label'], key: ['左の余白の変数', 'layer'] },
  },

  {
    kind: 'known', title: 'Tableの見出しの行の四角は、コードでは表の外にある',
    why: '`docs/components/table.md`。選んで操作の帯に入れ替わっても同じ四角が残り、フォーカスが消えないように、見出しの上に重ねる。四角は「Table Selection Bar」で比べる',
    where: { set: 'Table Row', variant: /Type=Header/, layer: 'Checkbox Area/Checkbox', key: 'layer' },
  },

  {
    kind: 'known', title: '横に動かすTableの動く側は、Figmaでは行の余白8の分だけ右から始まる',
    why: 'Figmaは、残る列と動く列を別々の行で描くので、行の左の余白が2回付く。コードは1つの表で、動かしても列の余白は変わらない。線の位置の0.5は、縦のDividerを境目の中央に置いているため',
    where: { set: 'Table', variant: 'Layout=Scroll', layer: /^Viewport\/Rows\/Table Row#\d\/Cells\/Table (Header )?Cell#\d\/(Button.*|Value)$/, key: 'x', ...px(8.55) },
  },
  {
    kind: 'known', title: 'DatePickerの中の部品の名前は、コードでは渡す日付で決まる',
    why: '`docs/components/date-picker.md`。カレンダーは部品として外に出さない。大きさ（`Size`）は画面の幅、日と月の表示（`View`・`Open`）は押したかどうか、数字と文字は月と言葉、週の数はその月で決まる。選んだ日は `value`、印は `renderDay`',
    where: [
      { set: 'Calendar', layer: '', key: ['Size', 'View', 'Show Week 5', 'Show Week 6'], code: 'なし' },
      { set: 'Calendar Day', layer: '', key: ['Size', 'Show Number', 'Number'], code: 'なし' },
      { set: 'Calendar Month', layer: '', key: 'Month', code: 'なし' }, { set: 'Calendar Heading', layer: '', key: ['Open', 'Label'], code: 'なし' },
      name(['Calendar Day', 'Calendar Month'], 'Selected', 'value'), name('Calendar Day', ['Mark', 'Mark Text'], 'renderDay'),
    ],
  },
  {
    kind: 'known', title: 'DateRangePickerの中の部品の名前は、コードでは選んだ期間で決まる',
    why: '`docs/components/date-range-picker.md`。カレンダーと下の帯は部品として外に出さない。大きさは画面の幅、帯の形は選んだ日、下の文は選んだ日と `countLabel`、「決定」が押せるかは両方の日があるかで決まる',
    where: [
      { set: 'Calendar Range', layer: '', key: ['Size', 'Show Week 5', 'Show Week 6'], code: 'なし' },
      { set: 'Calendar Range Day', layer: '', key: ['Size', 'Range', 'Preview'], code: 'なし' }, { set: 'Picker Footer', layer: '', key: ['Ready', 'Summary'], code: 'なし' },
    ],
  },
  {
    kind: 'known', title: 'DateRangePickerの「〜」と終わりの日が、文字の幅の分だけ右か左にずれる',
    why: '`docs/components/date-range-picker.md`。コードは、一番広い日付（空なら入力例）の幅を取っておき、打つ間も「〜」が動かないようにする。Figmaは今の文字の幅',
    where: { set: 'Date Range Picker', layer: ['Field/Dates/To', 'Field/Dates/End'], key: 'x', ...px(5) },
  },
  {
    kind: 'known', title: 'スマホの期間のカレンダーの日が、最大1.5pxずれる',
    why: '7日で308pxのマスを311pxの幅に置く。Figmaは帯がつながるように真ん中へ詰める。コードは帯を1本で敷くので、DatePickerと同じく端までそろえても切れない',
    where: { set: 'Calendar Range', variant: 'Size=Large', key: 'x', ...px(1.55) },
  },
  {
    kind: 'known', title: 'AppointmentPickerの中の部品の名前は、コードでは渡す時間と選んだ日で決まる',
    why: '`docs/components/appointment-picker.md`。カレンダーと時間の並びは部品として外に出さない。大きさは画面の幅、時間の並びと空きは `times`、題名は選んだ日、入力例の文は `words` で決まる',
    where: [
      { set: 'Appointment Calendar', layer: '', key: 'Size', code: 'なし' }, { set: 'Time Slots', layer: '', key: ['Title', 'Status'], code: 'なし' },
      name('Time Slot', 'Time', 'times'), name('Time Slot', 'Selected', 'value'), name('Appointment Picker', 'Placeholder', 'words'),
    ],
  },
  {
    kind: 'known', title: '読み取り専用のAppointmentPickerで、Figmaにはアイコンの空の置き場所が残る',
    why: '`docs/components/appointment-picker.md`。どちらもアイコンを出さない。コードは置き場所も無くし、文字の入る幅が24px広い',
    where: [
      { set: 'Appointment Picker', variant: /State=Read Only/, layer: 'Field/Icon Slot', key: 'layer' },
      { set: 'Appointment Picker', variant: /State=Read Only/, layer: ['Field/Placeholder', 'Field/Value'], key: 'w', ...px(24.05) },
    ],
  },
  {
    kind: 'known', title: 'DateTimePickerの日付と時刻の幅の、1px未満の違い',
    why: '`docs/components/date-time-picker.md`。コードは残りの幅を7:5で分ける（312pxでは177.33と126.67）。Figmaは整数に丸めた177と127',
    where: { set: 'Date Time Picker', layer: /^Fields\/(Date|Time)/, key: ['x', 'w'], ...px(0.35) },
  },
  {
    kind: 'known', title: 'DateFieldの欄の名前と場所は、コードでは言葉で決まる',
    why: '`docs/components/date-field.md`。3つの名前がどれも1文字なら欄の中、そうでなければ上に出す。名前は `words`、言語は `locale` で変わる',
    where: [name('Date Field', ['Names', 'Name 1', 'Name 2', 'Name 3'], 'words')],
  },
  { kind: 'known', title: 'Tableの2つの形は、コードでは部品の幅で決まる', why: '`docs/components/table.md`。はみ出したときだけ題名の列が残る。`Layout` と `Pinned` は見本のためのプロパティ', where: { set: 'Table', layer: '', key: ['Layout', 'Pinned'], code: 'なし' } },

  // ---- Limit ----
  {
    kind: 'limit', title: 'Tableの選んだ行の線は、地と同じ要素なので、塗りの箱と比べられない',
    why: '1辺の線は、地の無い要素でだけ塗りとして読める。選んでいない行の「Divider」で、色と太さを比べている',
    where: { set: ['Table Row', 'Table Record'], variant: /Selected=True/, layer: 'Divider', key: ['塗り', '塗りの変数', '線', '線の変数', '線の太さ', 'ほかの見た目'] },
  },
  {
    kind: 'limit', title: 'Tableの、並べ替えない見出しの文字は、行の箱の高さで測れない',
    why: 'コードでは `<span>` の文字で、箱は文字の高さ17になる。文字の行の高さ20は「Button/Label」の層で比べている',
    where: { set: 'Table Header Cell', variant: /Sort=Off/, layer: 'Button', key: ['y', 'h'], ...px(3.05) },
  },
  {
    kind: 'limit', title: '開いたAccordionの矢印を、コードは下向きの絵を回して描く',
    why: 'Figmaは上向きの矢印の絵。見た目は同じ。閉じた項目で回っていれば、新しいずれとして出る',
    where: [
      { set: 'Accordion Item', variant: /Open=True/, layer: 'Header/Chevron Area/Chevron/Icon', key: 'ほかの見た目', figma: null, code: 'rotate 180deg' },
      { set: 'Accordion', layer: 'Items/Accordion Item#2/Header/Chevron Area/Chevron/Icon', key: 'ほかの見た目', figma: null, code: 'rotate 180deg' },
    ],
  },
  {
    kind: 'limit', title: 'Accordionの右側の文字の右そろえは、読み取った値では比べない',
    why: '入力欄でない文字は、そろえ方を位置で比べる決まり。1行の文字は幅が文字と同じで、どちらにそろえても同じ位置になる。折り返したときの右そろえは、`Accordion.stories.tsx` のLongTextを目で見て比べた',
    where: { set: 'Accordion Item', layer: 'Header/Value', key: 'ほかの見た目', figma: 'textAlignHorizontal RIGHT', code: null },
  },
  {
    kind: 'limit', title: 'Coverの中では、変数の名前を引けない',
    why: '絵の上はいつもDarkの色（`data-theme="dark"`）。測る仕組みは変数の値をページ全体で置き換えるので、テーマを替えた中には届かない。色の値は両方の画面で比べている',
    where: { set: 'Card', layer: /^Surface\//, key: ['文字の色の変数', '塗りの変数'], figma: ['Color/Text/Default', 'Color/Background/Scrim/Bold', 'Color/Background/Scrim/Default', 'Color/Background/Scrim/Subtle'], code: ['Color/Neutral/50', null] },
  },
  {
    kind: 'limit', title: '横に並ぶCardの幅を、比べる側の計算（`layout.js`）が2等分する',
    why: 'Figmaで測った幅は、枠なしが256と384、枠線と影が250と374で、コードと同じ（2:3）。計算は、並ぶものが同じ幅に広がるとみなす。コードの幅と位置は、ここに書いた値だけを通す',
    where: [
      { set: 'Card', variant: /Variant=(Plain|Outlined|Elevated), Orientation=Horizontal/, layer: /^(Media Area|Text)/, key: 'w', code: [256, 384, 364, 249.59, 374.41, 350.41] },
      { set: 'Card', variant: /Variant=(Plain|Outlined|Elevated), Orientation=Horizontal/, layer: /^Text/, key: 'x', code: [256, 276, 257.59, 273.59] },
      { set: 'Card', variant: /Variant=(Plain|Outlined|Elevated), Orientation=Horizontal/, layer: /^Text\/Footer\/Tag/, key: 'x', ...px(64.05) },
    ],
  },
  {
    kind: 'limit', title: '幅いっぱいのTabsでは、見出しの5つ目と6つ目を比べない',
    why: '見出しの数が変わったときの分け方を、比べる側の計算（`layout.js`）が出せない。見出しの数は、中身に合わせる幅（Hug）で比べている',
    where: { set: 'Tabs', variant: /Width=Fill/, layer: ['Tab 5', 'Tab 6'], key: '対応' },
  },
  {
    kind: 'limit', title: 'Cardの絵の高さが、1px未満だけ違う',
    why: 'Figmaの見本は、幅と比率から出した高さを1px単位に丸めて置く（427と188。コードは426.66と187.19）。下にあるものも、その分だけずれる',
    where: [
      { set: 'Card', variant: /Variant=Cover, Orientation=Vertical/, key: ['y', 'h'], ...px(0.4) },
      { set: 'Card', variant: /Variant=(Outlined|Elevated), Orientation=Horizontal/, key: ['y', 'h'], ...px(0.85) },
    ],
  },
  {
    kind: 'limit', title: 'Coverの中身を消したときの幕の高さを、比べる側が計算し直さない',
    why: 'Figmaの幕は、文字のかたまりに合わせて伸び縮みする指定（上下にのばす）。計算はこの指定を読まない。コードは、文字の上端の88px上から下端まで（180と172）',
    where: { set: 'Card', layer: 'Surface/Text/Scrim/Shade', key: 'h', figma: 208, code: [180, 172] },
  },
  {
    kind: 'limit', title: 'DialogとDrawerでボタンが無いとき、下の余白の変数を読めない',
    why: 'コードは、中身の下に置いたフォーカスの輪のための4pxを余白から引く（`calc()`）。引いた値からは名前を引けない。余白の値は、窓の高さで比べる',
    where: { set: ['Dialog', 'Drawer'], layer: '', key: '下の余白の変数', figma: ['Dimension/Space/500', 'Dimension/Space/600'], code: null },
  },
  {
    kind: 'limit', title: '開いたSelectの矢印を、コードは下向きの絵の上下を返して描く',
    why: 'Figmaは上向きの矢印の絵。見た目は同じ',
    where: { set: 'Select', layer: 'Field/Chevron Slot', key: 'ほかの見た目', variant: /State=Open/, figma: null, code: 'transform matrix(1, 0, 0, -1, 0, 0)' },
  },
  {
    kind: 'limit', title: '開いた見出しの文字が、Figmaの部品では「2027年1月」のまま',
    why: '文字のプロパティは、部品の全部の形で1つの既定を使う。カレンダー（`Calendar`、View=Months）の中では「2027年」に変えてあり、そちらで比べる',
    where: { set: 'Calendar Heading', variant: /Open=True/, layer: 'Label', key: '文字', figma: '2027年1月', code: '2027年' },
  }, {
    kind: 'limit', title: 'エラーのDatePickerの見本は、無い日付を値として渡せない',
    why: '「2027/02/30」は打ったときにだけ残る文字で、`value` には渡せない。比べる側は28日を渡す。無い日付が残ることは `DatePicker.behavior.stories.tsx` で検査する',
    where: { set: 'Date Picker', variant: /Filled=True, State=Invalid/, layer: 'Text Field/Field/Value', key: '文字', figma: '2027/02/30', code: '2027/02/28' },
  },
  {
    kind: 'limit', title: '期間の候補の終わりの日の灰色は、見本では出ない',
    why: 'ポインターが乗っている日の色。見本では、乗せたことだけを部品に伝える。色は `Calendar Day` のHoveredで比べる',
    where: { set: 'Calendar Range Day', variant: /Range=End, Preview=True/, layer: 'Day', key: ['塗り', '塗りの変数'], code: null },
  },
  {
    kind: 'limit', title: '選べない時間の取り消し線を、Figmaは線の図形、コードは文字の飾りで描く',
    why: '見た目は同じ。有無は `AppointmentPicker.stories.tsx` で検査する',
    where: { set: ['Time Slot', 'Time Slots', 'Appointment Calendar', 'Appointment Popup'], layer: /^$|Time Slot#\d$|Time Box\/Time$/, key: 'ほかの見た目', figma: null, code: 'textDecorationLine line-through' },
  },
  {
    kind: 'limit', title: '予約の面の下の文が、Figmaの部品では曜日の無い仮の文のまま',
    why: '部品の既定の文。Figmaの使い方の例とコードは、どちらも「1月15日（金）13:00」',
    where: { set: 'Appointment Popup', layer: 'Footer/Summary/Value', key: '文字', figma: '1月15日 13:00', code: '1月15日（金）13:00' },
  },
  {
    kind: 'limit', title: 'エラーのDateRangePickerの見本は、逆の順の期間を値として渡せない',
    why: '終わりが始まりより前の期間は、打ったときにだけ残る文字で、`value` には渡せない。比べる側は正しい順で渡す。逆の順が残ることは `DateRangePicker.behavior.stories.tsx` で検査する',
    where: [['Start', '2027/02/02', '2027/01/29'], ['End', '2027/01/29', '2027/02/02']].map(([side, figma, code]) => ({ set: 'Date Range Picker', variant: /Filled=True, State=Invalid/, layer: `Field/Dates/${side}`, key: '文字', figma, code })),
  },
  {
    kind: 'limit', title: '書体の変数の参照先は、トークンの書き出しに無い',
    why: 'Figmaの `Font/Family/*` は `Typography/Family/*` を参照する。書き出し（`dist/figma/variables.json`）は、書体の並びの先頭を値で書く。値は「変数の値」で比べる',
    where: ['Default', 'Serif', 'Mono'].map((n) => ({ set: '変数', layer: `Font/Family/${n}`, key: '変数の参照先', figma: `Typography/Family/${n === 'Default' ? 'Sans' : n}`, code: null })),
  },
  {
    kind: 'limit', title: '横に並べた選択肢の幅が、Figmaでは1〜2px広い',
    why: 'Figmaの見本は、文字の幅を1px単位に切り上げた固定の幅。右の選択肢も、その分だけずれる',
    where: { set: ['Checkbox Group', 'Radio Group'], variant: /Orientation=Horizontal/, layer: /^Options\//, key: ['x', 'w'], ...px(2.05) },
  },
  {
    kind: 'limit', title: 'Linkの矢印の高さが0.17px違う',
    why: 'コードは文字の大きさに合わせた比率（-0.136em）で行の中央に置く。端数の差で、画面では同じ位置になる',
    where: { set: 'Link', layer: /External$|Arrow$/, key: 'y', ...px(0.2) },
  },
  {
    kind: 'limit', title: 'Avatarの重なりの変数が、Figmaではマイナスの変数になっている',
    why: 'Figmaの間隔はマイナスの変数につなぐ。コードは同じ大きさの変数に-1を掛ける。値は同じ',
    where: ['100', '150', '200'].map((n) => ({ set: 'Avatar Group', key: '間隔の変数', figma: `Dimension/Space/Negative/${n}`, code: `−Dimension/Space/${n}` })),
  },
];
