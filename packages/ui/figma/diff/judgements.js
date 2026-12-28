// What was decided about each known difference. `where` says which differences it covers; keep it as narrow as the reason.
// `kind`: figma / code = to be fixed there, undecided = new, the user has not chosen a side yet, known = decided or written in the docs, limit = not a real difference.
// How to add one: README.md, 判断を足す.

const px = (within) => ({ within });
const name = (set, key, code) => ({ set, layer: '', key: `${key}: 名前`, code });

export default [
  // ---- Figma ----
  {
    kind: 'figma', title: '既定の大きさがコードと違う（Button、Icon、Spinner）',
    why: 'Figmaで部品を置いたときに最初に出る大きさと、コードで `size` を書かないときの大きさが違う。Figmaの既定は、左上に置いたvariantで決まる',
    fix: 'Figmaのセットの左上に、コードの既定と同じ大きさを置く（ButtonはMedium、IconとSpinnerはLarge）。本人の決定（2026-12-28）: 直す。別の課題で行う',
    where: [{ set: 'Button', key: 'Size: 既定', figma: 'Small', code: 'Medium' }, { set: ['Icon', 'Spinner'], key: 'Size: 既定', figma: 'Extra Small', code: 'Large' }],
  },
  {
    kind: 'figma', title: 'Checkboxのフォーカスの輪に、角のなめらかさが無い',
    why: '箱の角は60%で、輪だけが円弧。コードの輪は箱の角の形に沿う',
    fix: 'FigmaのCheckbox ControlのFocused 6件で、Focus RingのCorner Smoothingを60%にする。本人の決定（2026-12-28）: 直す。別の課題で行う',
    where: { set: ['Checkbox', 'Checkbox Control'], layer: /Focus Ring$/, key: '角のなめらかさ', figma: 0, code: 0.6 },
  },

  {
    kind: 'figma', title: '書体の変数の値が、Inter Displayではなく、Interになっている',
    why: '欧文の書体はInter Displayと決めてある（2026-10-06）。Interは、スクリプトでText Styleを直すあいだだけの値（`docs/pf-10-figma.md`）。Figmaの文字の幅も、Interで測った値になっている',
    fix: '本人が、Figmaの `Typography/Family/Sans` をInter Displayに戻す（この値は本人だけが変える）',
    where: { set: '変数', layer: ['Typography/Family/Sans', 'Font/Family/Default'], figma: 'Inter', code: 'Inter Display' },
  },

  // ---- Code ----
  {
    kind: 'code', title: 'Badgeの角が円弧のままで、Figmaのなめらかさ60%が無い',
    why: 'Figmaは、ほかの部品と同じなめらかな角。コードは円弧のまま（`docs/components/badge.md` の「角丸」）。角丸4pxなので、見た目の差は小さい',
    fix: '`Badge.module.css` で共通のcornerを使う。`badge.md` の角丸の節も直す。本人の決定（2026-12-28）: コードをFigmaに合わせる。`DEV-1349` で行う',
    where: { set: 'Badge', layer: '', key: '角のなめらかさ', figma: 0.6, code: 0 },
  },
  {
    kind: 'code', title: '大きいButtonの文字が、label.lgとlabel.mdの変数の混ざりになっている',
    why: '大きさと行の高さはlabel.lg、書体・太さ・字間はlabel.mdの変数を使う。今は値が同じなので見た目は変わらないが、label.lgの太さを変えるとFigmaだけが変わる',
    fix: '`Button.module.css` の `[data-size=\'lg\']` で、書体・太さ・字間もlabel.lgの変数にする。本人の決定（2026-12-28）: 直す。別の課題で行う',
    where: { set: 'Button', layer: 'Label', key: 'Text Style', figma: 'Font/Label/LG', code: 'Font/Label/MD + Font/Label/LG' },
  },
  {
    kind: 'code', title: 'Selectの無効な項目のアイコンが、文字の色の変数を使っている',
    why: 'Figmaと、ほかの部品の無効なアイコンはicon.disabled。ここだけ `color: inherit` でtext.disabledになる。今は値が同じ',
    fix: '`SelectList.module.css` の無効な項目で、`.icon` と `.check` をicon.disabledにする。本人の決定（2026-12-28）: 直す。別の課題で行う',
    where: { set: 'Select Item', layer: ['Row/Icon Box/Icon', 'Row/Check Slot/Check'], key: 'アイコンの色の変数', figma: 'Color/Icon/Disabled', code: 'Color/Text/Disabled' },
  },

  // ---- Known ----
  {
    kind: 'known', title: 'Buttonのフォーカスの輪の幅が、ボタンに合っていない',
    why: '輪は外側2pxなので、ボタンより4px広いはずが、0〜1pxしか広くない。FigmaのButtonのページの細かい食い違いは「そのままでよい」（本人、2026-12-28）',
    where: { set: 'Button', layer: 'Focus Ring', key: 'w', ...px(4.05) },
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
      name(['Checkbox', 'Checkbox Group', 'Radio', 'Radio Group', 'Select', 'Text Area', 'Text Field'], 'Show Support Text', 'description'),
      name('Support Text', 'Text', 'description'), name('Support Text', 'Count', 'maxLength'),
      name(['Checkbox Group', 'Radio Group'], 'Options', 'children'),
      name('Avatar Group', 'Avatars', 'people'), name('Avatar Group', 'Show Overflow', 'max'),
      name('Avatar', 'Show Image', 'src'), name('Avatar', 'Show Icon Badge', 'badgeIcon'), name('Avatar', 'Wide Count', 'count'),
      { set: 'Avatar', key: 'Stacked', code: 'なし' },
      name('Badge Count', 'Label', 'count'), name('Icon', 'Glyph', 'icon'),
      name('Select', 'Show Icon', 'options'), name('Select Item', 'Selected', 'value'),
      name('Text Area', 'Min 3 Rows', 'minRows'), name('Text Field', 'Clear Button', 'clearable'),
    ],
  },

  // ---- Undecided ----
  {
    kind: 'undecided', title: '下線つきのText Styleの大きさ・太さが、変数につながっていない',
    why: 'Figmaだけの派生スタイル（`docs/pf-10-figma.md`）。値は元のLabel MD・LGと同じ。元の変数を変えると、下線つきだけが古い値のまま残る',
    fix: 'Figmaの2つのスタイルを、元のスタイルと同じ変数につなぐ（書体の変数は本人だけが変える）',
    where: { set: '変数', layer: ['Font/Label/MD Underlined', 'Font/Label/LG Underlined'], key: 'Text Styleの変数', figma: '||' },
  },

  // ---- Limit ----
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
