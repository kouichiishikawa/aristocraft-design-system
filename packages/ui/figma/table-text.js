/** The words of the Figma components, used by table-stage.js. */
export const TABLE_TEXT = {
  label: '作品名', text: '夏の旅の記録', badge: '公開中', count: '2件を選択中', every: 'すべて選ぶ', name: '更新日', value: '2026/12/28',
  none: '作品はまだありません', next: '最初の作品を作ると、ここに並びます。',
  table: '行と列で情報を並べる。管理画面の一覧、金額や数字の表、読むための表に使う。名前と値の組だけのとき、長い文章、表の中での編集には使わない。Rowsはスロットで、Table Rowを複製して増やす。行を選んでいる間は、Headerの行をTable Selection Barに入れ替える。1件も無いときは、Headerの下にTable Emptyを置く。Layout: Rows（ふつうの形。1件ずつ並べる形も、中身をTable Stacked HeaderとTable Recordにして作る）· Scroll（狭い幅。題名の列がPinnedに残り、ほかの列は横に動く。右の端の薄くなる面は、右の端まで動かすと消える）。Cardの中には置かない（箱の中に箱が入る）。実装: <Table columns rows>',
  row: '表の1行。高さは56で、長い文が折り返すと伸びる。Type: Header（見出し）· Body · Total（合計）。Selected: 薄い灰色の地とチェックで示す。Cellsはスロットで、マスを複製して列を増やす。どの行も同じ数のマスにして幅をそろえると、列がまっすぐになる。Show CheckboxとShow Menuは、表の全部の行で同じにする。指しても地は変わらない（行の全体は押せないため）。',
  head: '列の見出し。薄い文字だけで、地の色は付けない。Alignは中身に合わせる（文字はStart、数字はEnd）。Sort: Off（並べ替えられない列）· Unsorted · Ascending · Descending。並べている列は、表に1つだけ。単位は見出しに書く。',
  cell: '表のマス。Type: Text · Title（題名の列。押せるときは、指すと下線が付く）· Total（合計の行）· Loading（最初の読み込み中）· Custom（中身がスロット。BadgeやAvatarを置く）。数字はAlign=Endにする。値が無いときは「–」と書く。長い文は折り返す。1行で切りたいときは、文字のTruncate textを使う。',
  bar: '行を選んでいる間、見出しの行と入れ替わる帯。高さは同じ56なので、表の位置は動かない。Actionsはスロットで、ボタンは2つまで。ほかの操作はメニューに入れる。四角はCheckedをMixed（一部）かOn（全部）にする。',
  top: '1件ずつ並べる形の、いちばん上の行。列の見出しが無くなるので、全部を選ぶ四角と、並べ替えのボタンをここに出す。並べ替えのボタンを押すと、列と順番を選ぶMenuが開く。選んでいる間は、Table Selection Barに入れ替わる。',
  record: '1件ずつ並べる形の1件。Fieldsはスロットで、Table Fieldを複製して増やす。',
  field: '1件ずつ並べる形の、見出しと値の組。Type: Text · Custom（値がスロット。Badgeなどを置く）。',
  empty: '1件も無いとき、見出しの行の下に出す。何がまだ無いのかと、次にできることを1つ書く。',
  cells: 'Table Header CellかTable Cellを並べる場所。複製して列を増やし、いらないものは消す。', content: 'BadgeやAvatarなど、文字のほかの中身。',
  rows: 'Table Rowなどを並べる場所。複製して増やし、いらないものは消す。', actions: '選んだ行への操作。Buttonの大きさはSmall、2つまで。', fields: 'Table Fieldを並べる場所。複製して増やし、いらないものは消す。',
};
