// What the three pages of date-range-doc-stage.js show: [spec of buildComponentPage, data of dateSections].
//   month: { heading, first (column of the 1st), days, today, off, range: [start, end, or null and the hovered day], selected, summary, wait, slots }
const STORY = 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-';
const COLS = { full: ['Default', 'Hovered', 'Focused', 'Open', 'Invalid', 'Disabled', 'Read Only'], two: ['Default', 'Invalid', 'Disabled', 'Read Only'] };
const spec = (name, story, cols, summary, example, components) => ({
  page: name, set: name, width: 208 + 64 + cols.length * 336,
  header: { status: 'Ready', title: name, updated: '2026-12-31', storybook: STORY + story + '--default', summary },
  example: { description: example, rows: [] },
  components: { description: components, grid: { cols, groups: ['Medium', 'Small', 'Large'], sub: ['Empty', 'Filled'].map((s) => [s, 96]), colW: 336, rowH: 136, pad: 32, groupStride: 272 } },
});
const JAN = { heading: '2027年1月', first: 5, days: 31, today: 6 }, FEB = { heading: '2027年2月', first: 1, days: 28 };
const PAST = [1, 2, 3, 4, 5], STAY = '宿泊する日', VISIT = '来店の日時', POST = '公開する日時', SUNDAY = [...PAST, 10, 17, 24, 31];
const stay = (value, open) => ({ label: STAY, value, state: 'Open', open }), visit = (value, open) => ({ label: VISIT, value, state: 'Open', open });
const LONG = ['2027/01/29', '2027/02/02'], LONG_TEXT = '1月29日〜2月2日\n（4泊）', DAY15 = { ...JAN, off: SUNDAY, selected: 15, summary: '1月15日（金）13:00', slots: {} };
const day = (n, name, slots, more) => ({ ...JAN, off: SUNDAY, selected: n, summary: `1月${n}日（${name}）`, wait: true, slots: { title: `1月${n}日（${name}）の時間`, ...slots }, ...more });

export const DATE_RANGE_DOC = {
  range: [
    spec('Date Range Picker', 'daterangepicker', COLS.full, '始まりと終わりの日を、打つかカレンダーから選ぶ欄。1日だけならDate Picker、日付と時刻ならDate Time Pickerを使う。',
      '1行目は、1か月の中の期間、月をまたぐ期間と、その次の月。帯は「続く」ほうの端がまっすぐになる。2行目は、始まりだけを選んだところ（線は、指している日までの候補）、選べない日がある月、近道を渡した形。3行目は閉じた欄、4行目はスマホの下から出す形。「決定」を押すまで値は変わらない。LightとDarkは同じ構成。',
      '全42 variant（Size 3 × Filled 2 × State 7）。枠・ラベル・エラーはText Fieldと同じで、エラーは期間に1つ。Openはカレンダーが開いている間。Read Onlyはボタンを出さない。'),
    { use: ['Drawer'], phoneH: 680,
      rows: [
        [[stay(['2027/01/13', '2027/01/21'], { ...JAN, range: [13, 21], summary: '1月13日〜21日（8泊）' })], [stay(LONG, { ...JAN, range: [29, 99], summary: LONG_TEXT })], [stay(LONG, { ...FEB, range: [-2, 2], summary: LONG_TEXT })]],
        [[stay(null, { ...JAN, range: [12, null, 20], summary: '1月12日〜', wait: true })], [stay(['2027/01/18', '2027/01/22'], { ...JAN, off: [...PAST, 9, 10, 11, 23, 24], range: [18, 22], summary: '1月18日〜22日（4泊）' })],
          [{ label: '集計する期間', value: ['2026/12/31', '2027/01/06'], state: 'Open', open: { ...JAN, range: [-0.5, 6], presets: true, summary: '12月31日〜1月6日\n（7日間）' } }]],
        [[{ label: STAY, required: true, support: '例: 2027/01/29〜2027/02/02' }, { label: STAY, value: LONG }], [{ label: STAY, required: true, state: 'Invalid', support: '宿泊する日を入力してください。' }, { label: STAY, value: ['2027/02/02', '2027/01/29'], state: 'Invalid', support: '終わりは、始まりの日以降にしてください。' }],
          [{ label: STAY, value: LONG, state: 'Disabled' }, { label: STAY, value: LONG, state: 'Read Only' }]],
      ],
      phones: [{ ...JAN, range: [13, 21], summary: '1月13日〜21日（8泊）', title: '宿泊する日を選ぶ', field: { label: STAY, value: ['2027/01/13', '2027/01/21'], state: 'Open' } }, { ...JAN, range: [29, null], summary: '1月29日〜', wait: true, title: '宿泊する日を選ぶ', field: { label: STAY, state: 'Open' } }],
      partsText: 'カレンダーを組み立てる部品。日のマスは、Date PickerのCalendar Dayに帯を付けたもの。Picker Footerは、予約の面でも使う。',
      parts: [[['Calendar Range · Medium / Large', 'Calendar Range'], ['Date Range Popup', 'Date Range Popup'], ['Picker Footer · Ready', 'Picker Footer']], [['Calendar Range Day · 帯の形 × 候補', 'Calendar Range Day']]] },
  ],
  appointment: [
    spec('Appointment Picker', 'appointmentpicker', COLS.full, '空いている日と時間から、予約の日時を選ぶ欄。時刻を自由に決めるフォームなら、Date Time Pickerを使う。',
      '1行目は、日と時間を選んだところ、空きが無い日、空きを確認している間。2行目は、日を選ぶ前、ページにそのまま置く形（「決定」は無く、時間を押すと決まる）、閉じた欄。3行目はスマホの下から出す形。欄は打てない。LightとDarkは同じ構成。',
      '全42 variant（Size 3 × Filled 2 × State 7）。欄は押すと開くボタンで、枠・ラベル・エラーはText Fieldと同じ。Openは面が開いている間。Read Onlyはアイコンを出さない。'),
    { use: ['Drawer'], phoneH: 812,
      rows: [
        [[visit('1月15日（金）13:00', DAY15)], [visit(null, day(16, '土', { status: 'Empty' }))], [visit(null, day(18, '月', { status: 'Loading' }))]],
        [[visit(null, { ...JAN, off: SUNDAY, summary: '日時を選んでください', wait: true, empty: true, slots: { status: 'No Day' } })], [{ inline: DAY15 }],
          [{ label: VISIT, required: true, support: '日曜はお休みです。' }, { label: VISIT, value: '1月15日（金）13:00' }, { label: VISIT, required: true, state: 'Invalid', support: '来店の日時を選んでください。' }, { label: VISIT, value: '1月15日（金）13:00', state: 'Invalid', support: 'この時間は埋まりました。ほかの時間を選んでください。' }, { label: VISIT, value: '1月15日（金）13:00', state: 'Read Only' }]],
      ],
      phones: [{ ...DAY15, title: '来店の日時を選ぶ', field: { label: VISIT, value: '1月15日（金）13:00', state: 'Open' } }, { ...day(16, '土', { status: 'Empty' }), title: '来店の日時を選ぶ', field: { label: VISIT, state: 'Open' } }],
      partsText: '予約の面を組み立てる部品。カレンダーはDate PickerのCalendar、下の帯はDate Range PickerのPicker Footerを使う。',
      parts: [[['Appointment Calendar · Medium / Large', 'Appointment Calendar'], ['Appointment Popup', 'Appointment Popup']], [['Time Slots · 空きあり / 無し / 確認中 / 日を選ぶ前', 'Time Slots']], [['Time Slot', 'Time Slot']]] },
  ],
  datetime: [
    spec('Date Time Picker', 'datetimepicker', COLS.two, '公開の日時のように、日付と時刻を決めるフォームの欄。空いている時間から選ぶ予約なら、Appointment Pickerを使う。',
      '上から、日付を開いたところ・時刻を開いたところ、閉じた欄。日付はDate Picker、時刻はSelectで、ラベル・説明・エラーは2つで1つ。時刻の間隔は、初めは30分。スマホでも同じ形で、日付だけが下から出る。LightとDarkは同じ構成。',
      '全24 variant（Size 3 × Filled 2 × State 4）。中の2つの欄はDate PickerとSelectの実物で、指したときやフォーカスの見た目は、それぞれの欄が持つ。'),
    { use: ['Date Picker Popup', 'Select Popup'], phoneH: 0, phones: [], parts: [], partsText: '',
      rows: [
        [[{ label: POST, value: true, state: 'Open', part: 'Date', open: { ...JAN, selected: 15 } }], [{ label: POST, value: true, state: 'Open', part: 'Time', open: { menu: ['12:30', '13:00', '13:30', '14:00'] } }]],
        [[{ label: POST, required: true, support: '日本時間で公開します。' }, { label: POST, value: true }], [{ label: POST, required: true, state: 'Invalid', support: '公開する日付と時刻を入力してください。' }, { label: POST, value: true, state: 'Invalid', support: '今より後の日時にしてください。' }]],
      ] },
  ],
};
