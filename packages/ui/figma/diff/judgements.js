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
  {
    kind: 'code', title: '大きいSegmentedControlの文字が、label.mdの変数も使っている',
    why: '書体・太さ・字間だけがlabel.mdの変数のまま。今は値が同じなので、見た目は変わらない。label.lgだけを変えたときに、Figmaと食い違う',
    fix: '`SegmentedControl.module.css` の `[data-size=lg]` で、書体・太さ・字間もlabel.lgの変数にする（Buttonは2026-12-28に直した）',
    where: { set: ['Segmented Control', 'Segmented Control Item'], variant: /^Size=Large/, layer: /^(Item \d\/)?Label$/, key: 'Text Style', figma: 'Font/Label/LG', code: 'Font/Label/MD + Font/Label/LG' },
  },

  // ---- Known ----
  {
    kind: 'known', title: 'Buttonのフォーカスの輪の幅が、ボタンに合っていない',
    why: '輪は外側2pxなので、ボタンより4px広いはずが、0〜1pxしか広くない。FigmaのButtonのページの細かい食い違いは「そのままでよい」（本人、2026-12-28）',
    where: { set: 'Button', layer: 'Focus Ring', key: 'w', ...px(4.05) },
  },
  {
    kind: 'known', title: 'ButtonとTagの長い文字を「…」で省略するのは、コードだけ',
    why: '`docs/components/button.md` と `tag.md`（本人の決定、2026-12-28）。Figmaの部品は文字の長さに合わせて伸びるので、入りきらないことが無い',
    where: { set: ['Button', 'Tag', 'Text Area', 'Dialog', 'Drawer'], layer: ['Label', 'Field/Top/Tag/Label', 'Field/Bottom/Button/Label', /^Footer\/Actions\/Button#\d\/Label$/], key: '省略', figma: false, code: true },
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
      name('Badge Count', 'Label', 'count'), name('Tooltip', 'Label', 'content'), name('Icon', 'Glyph', 'icon'),
      name('Select', 'Show Icon', 'options'), name('Select Item', 'Selected', 'value'),
      name('Segmented Control', ['Show Item 3', 'Show Item 4'], 'options'), name('Segmented Control Item', ['Show Icon', 'Label'], 'options'), name('Segmented Control Item', 'Selected', 'value'),
      name('Text Area', 'Min 3 Rows', 'minRows'), name('Text Field', 'Clear Button', 'clearable'),
    ],
  },
  {
    kind: 'known', title: 'SegmentedControlのContentは、コードでは `iconOnly` と、項目に渡すアイコンで決まる',
    why: '`docs/components/segmented-control.md`。Figmaは3つの形を1つの軸に置く。コードは `icon` を渡すとアイコンと文字、`iconOnly` でアイコンだけになる。どちらも初めはアイコンだけではない',
    where: { set: ['Segmented Control', 'Segmented Control Item'], layer: '', key: ['Content: 名前', 'Content: 値', 'Content: 既定'] },
  },
  {
    kind: 'known', title: 'アイコンだけの項目は、コードではアイコンを消せない',
    why: '`docs/components/segmented-control.md`。Figmaの `Show Icon` は文字つきの項目のための切り替え。コードは `iconOnly` に `icon` が無いと型エラーになる',
    where: { set: 'Segmented Control Item', variant: /Content=Icon Only/, layer: 'Icon', key: 'layer', figma: 'ない', code: 'ある' },
  },
  {
    kind: 'known', title: 'DialogとDrawerのLayoutと上下の線は、Figmaだけの切り替え',
    why: '`docs/components/dialog.md`、`drawer.md`。コードは画面の幅・ボタンの文字の長さ・隠れた中身の有無から自分で決める。`Content` は `children` に当たる',
    where: [{ set: ['Dialog', 'Drawer'], key: ['Layout', 'Show Top Line', 'Show Bottom Line'], code: 'なし' }, name(['Dialog', 'Drawer'], 'Content', 'children')],
  },

  // ---- Limit ----
  {
    kind: 'limit', title: 'DialogとDrawerでボタンが無いとき、下の余白の変数を読めない',
    why: 'コードは、中身の下に置いたフォーカスの輪のための4pxを余白から引く（`calc()`）。引いた値からは名前を引けない。余白の値は、窓の高さで比べる',
    where: { set: ['Dialog', 'Drawer'], layer: '', key: '下の余白の変数', figma: ['Dimension/Space/400', 'Dimension/Space/600'], code: null },
  },
  {
    kind: 'limit', title: 'Drawerの角丸の変数を、角ごとに読めない',
    why: '角ごとに変数が違うと、読み取りは `mixed` としか返さない。4つの角の値は「角丸」で比べる。角ごとの変数は `figma/lib/overlay.test.js` で見る',
    where: { set: 'Drawer', layer: '', key: '角丸の変数', figma: 'mixed', code: 'Dimension/Radius/600 + 変数なし' },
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
