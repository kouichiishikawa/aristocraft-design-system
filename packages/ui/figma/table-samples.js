/** The tables shown on the Table page in Figma (table-doc-stage.js). The first column without a width takes the rest. */
const WORKS = [
  ['夏の旅の記録', ['公開中', 'Success'], '2026/12/28', '1,240'], ['カフェのメニュー', ['下書き', 'Neutral'], '2026/12/24', '–'],
  ['展示のお知らせ', ['確認中', 'Info'], '2026/12/19', '386'], ['ブランドの手引き', ['公開中', 'Success'], '2026/11/30', '12,905'],
];
const head = (names, sorts = []) => ({ type: 'Header', cells: names.map((n, i) => ({ head: n, sort: sorts[i] })) });
const U = 'Unsorted', D = 'Descending';
const LIST = { cols: [{}, { w: 104 }, { w: 136 }, { w: 120, end: true }], head: head(['作品名', '状態', '更新日', '閲覧数'], [U, U, D, U]) };
const work = ([title, badge, date, views], sel) => ({ sel, cells: [{ title }, { badge }, date, views] });
const record = ([title, badge, date, views], sel) => ({ sel, record: title, fields: [['状態', badge], ['更新日', date], ['閲覧数', views]] });
const total = (list) => ({ type: 'Total', cells: list.map((x) => ({ total: x })) });
const SMALL = [{}, { w: 120, end: true }], LONG = '海辺の町で撮った、夏の終わりの旅の記録';

export const ROWS = [
  [{ caption: '一覧。並べ替え・行を選ぶ・行ごとのメニュー', w: 720, check: true, menu: true, cols: LIST.cols, rows: [LIST.head, ...WORKS.map((x) => work(x))] }],
  [{ caption: '行を選んだとき。見出しの行が操作の帯に入れ替わり、表の位置は動かない', w: 720, check: true, menu: true, cols: LIST.cols, rows: [{ bar: '2件を選択中' }, ...WORKS.map((x, i) => work(x, i === 0 || i === 2))] }],
  [{ caption: '金額の表。数字は右にそろえ、最後に合計の行を置く', w: 720, cols: [{}, { w: 96, end: true }, { w: 144, end: true }, { w: 144, end: true }], rows: [
    head(['内容', '数量', '単価（円）', '金額（円）']), ['撮影', '2', '40,000', '80,000'], ['レタッチ', '12', '3,500', '42,000'], ['データの書き出し', '1', '8,000', '8,000'], total(['合計', ' ', ' ', '130,000']),
  ].map((r) => (Array.isArray(r) ? { cells: [{ title: r[0] }, ...r.slice(1)] } : r)) }],
  [{ caption: '読むための表。長い文は折り返す', w: 720, cols: [{ w: 136 }, {}, {}], rows: [
    head(['役割', 'できること', '向いている人']), ['見る人', '作品を見て、コメントを書く。', '感想や確認だけをお願いする相手。'], ['編集する人', '作品の中身を変え、新しいバージョンを保存する。', '一緒に作る人。'], ['管理する人', '編集に加えて、公開の範囲と支払いを変え、ほかの人を招待する。', '責任を持つ1人か2人。'],
  ].map((r) => (Array.isArray(r) ? { cells: [{ title: r[0] }, ...r.slice(1)] } : r)) }],
  [
    { caption: '狭い幅の1つ目。横に動かす（指定しないときの形）', w: 360, menu: true, scroll: 416, cols: LIST.cols.map((c, i) => (i ? c : {})), rows: [LIST.head, ...WORKS.map((x) => work(x))] },
    { caption: '狭い幅の2つ目。1件ずつ並べる', w: 360, check: true, menu: true, rows: [{ top: 'すべて選ぶ' }, ...WORKS.slice(0, 2).map((x) => record(x))] },
  ],
  [
    { caption: '題名が長いとき。折り返す', w: 360, cols: SMALL, rows: [head(['作品名', '閲覧数']), { cells: [{ title: LONG }, '1,240'] }, { cells: [{ title: 'カフェのメニュー' }, '–'] }] },
    { caption: '1件ずつ並べる形で、行を選んだとき', w: 360, check: true, menu: true, rows: [{ bar: '1件を選択中' }, record(WORKS[0], true)] },
  ],
  [
    { caption: '1行で切る列。使う側が列ごとに選ぶ', w: 360, cols: SMALL, rows: [head(['作品名', '閲覧数']), { cells: [{ title: LONG, cut: true }, '1,240'] }, { cells: [{ title: 'カフェのメニュー' }, '–'] }] },
    { caption: '指したときと、キーボードで移ったとき', w: 360, cols: [{}, { w: 136, end: true }], rows: [{ type: 'Header', cells: [{ head: '作品名', sort: U, state: 'Hovered' }, { head: '閲覧数', sort: D, state: 'Focused' }] }, { cells: [{ title: '夏の旅の記録', state: 'Hovered' }, '1,240'] }, { cells: [{ title: 'カフェのメニュー', state: 'Focused' }, '–'] }] },
  ],
  [{ caption: '1件も無いとき。見出しは残す', w: 720, cols: LIST.cols, rows: [head(['作品名', '状態', '更新日', '閲覧数']), { empty: true }] }],
  [{ caption: '最初の読み込み中。並べ替えの間は、今の行を残す', w: 720, cols: LIST.cols, rows: [head(['作品名', '状態', '更新日', '閲覧数']), ...[0, 1, 2].map(() => ({ cells: [{ load: true }, { load: true }, { load: true }, { load: true }] }))] }],
];
