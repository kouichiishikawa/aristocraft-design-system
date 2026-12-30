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
    where: { set: ['Button', 'Tag', 'Text Area', 'Dialog', 'Drawer', 'Card', 'Banner', 'Toast'], layer: ['Label', 'Field/Top/Tag/Label', 'Field/Bottom/Button/Label', 'End/Action/Label', /^Footer\/Actions\/Button#\d\/Label$/, /Footer\/Tag\/Label$/, /Actions\/Button\/Label$/], key: '省略', figma: false, code: true },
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
    where: { set: ['Text Field', 'Text Area', 'Select'], key: 'Filled' },
  },
  {
    kind: 'known', title: '名前が違うが、部品の一覧に対応が書いてある',
    why: '`docs/components/README.md` の部品の一覧に、Figmaの名前がこのまま載っている。コードのpropは、中身を渡すと出る形なので、`Show …` に当たる名前を持たない',
    where: [
      name(['Checkbox', 'Checkbox Group', 'Radio', 'Radio Group', 'Select', 'Switch', 'Text Area', 'Text Field'], 'Show Support Text', 'description'),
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

  // ---- Limit ----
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
