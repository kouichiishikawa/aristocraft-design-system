// Prints the `use_figma` script that creates or updates the parts of Date Range Picker, Appointment Picker and Date Time Picker.
//   node figma/date-range-stage.js <all|names with commas> [--check]   (run date-picker-stage.js and select-stage.js first)
// Names, in this order: rangeDay, calendarRange, footer, rangePopup, rangePicker | slot, slots, apCalendar, apPopup, apPicker | dtPicker
// Looks: docs/components/date-range-picker.md. Re-running updates in place (lib/field.js).
import { fieldLib } from './lib/field.js';
import { DATE_PICKER_GRID } from './date-picker-grid.js';
const STATES = ['Default', 'Hovered', 'Focused', 'Open', 'Invalid', 'Disabled', 'Read Only'];
const SPEC = {
  states: STATES, grid: { picker: { colW: 336, rowH: 136, pad: 32 } },
  calendar: { Medium: { day: 40, width: 280 }, Large: { day: 44, width: 311 } },
  sizes: { // side padding, padding on the side of the button, radius
    Medium: { height: 'Dimension/Size/1000', pad: 'Dimension/Space/300', button: 'Small', end: 'Dimension/Space/100', radius: 'Dimension/Radius/300' },
    Small: { height: 'Dimension/Size/800', pad: 'Dimension/Space/300', button: 'Small', end: 'Dimension/Space/0', radius: 'Dimension/Radius/200' },
    Large: { height: 'Dimension/Size/1200', pad: 'Dimension/Space/400', button: 'Medium', end: 'Dimension/Space/100', radius: 'Dimension/Radius/300' },
  },
  month: { first: 5, days: 31, today: 6, start: 13, end: 21 }, // January 2027
  ranges: ['None', 'Start', 'Middle', 'Week Start', 'Week End', 'End'],
  text: {
    heading: '2027年1月', weekdays: ['日', '月', '火', '水', '木', '金', '土'], range: '1月13日〜21日（8泊）', appointment: '1月15日 13:00',
    clear: '消す', confirm: '決定', presets: ['過去7日', '過去30日', '今月'], times: [['10:00', 'off'], ['10:30'], ['11:00'], ['13:00', 'on'], ['13:30'], ['14:00', 'off']], timesTitle: '1月15日（金）の時間',
    status: { Empty: 'この日に空いている時間はありません。\nほかの日を選んでください。', Loading: '空いている時間を確認しています。', 'No Day': '日を選ぶと、空いている時間が出ます。' },
    rangeDay: '期間のカレンダーの、1日のマス。中の日はCalendar Dayそのもの。Rangeは帯の形: Startは右半分、Endは左半分、Middleは全体、Week StartとWeek Endは端が丸い。月の初めと終わりではMiddleを使い、まっすぐ切って「続く」ことを示す。Previewは、終わりの日を選ぶ前に指している所までの候補で、線だけ。両端の日はCalendar DayのSelectedをTrueにする。',
    calendarRange: '期間を選ぶ、1か月のカレンダー。いつも1か月で見せる。面は持たないので、パソコンではDate Range Popup、スマホではDrawerの中に置く。月の一覧は、CalendarのView=Monthsを使う。',
    footer: '「決定」で決まる面の、下の帯。左に選んだ内容、右に「消す」と「決定」。文は2行まで入る高さで、選んでも帯の高さは変わらない。Ready=Falseは、始まりだけを選んだときのように、まだ決められないとき。スマホではこの部品を使わず、DrawerのActionsに2つのボタンを置く。',
    popup: 'パソコンで、期間の欄の下に4空けて開く面。中はCalendar Range。「決定」を押すまで値は変わらない。Show Presetsは、使う側が近道（「過去7日」など）を渡したとき。',
    picker: '始まりと終わりの日を、打つかカレンダーから選ぶ欄。1つの枠に2つの日付が入る。Size Small 32 · Medium 40 · Large 48。枠・エラー・必須・説明はText Fieldと同じで、エラーは期間に1つだけ。右のボタンでカレンダーが開く。Openは開いている間。Read Onlyはボタンを出さない。実装: <DateRangePicker label value={{ start, end }} min max isDateUnavailable presets countLabel error required disabled readOnly>',
    slot: '予約の時間の、1つのボタン。1つだけ選ぶ並びで使う。Unavailableは埋まった時間。', slots: '選んだ日の、空いている時間。3列。StatusのEmptyは空きが無い日、Loadingは確認している間、No Dayは日を選ぶ前。どれも2行分の高さを取る。',
    apCalendar: '予約の日と時間を選ぶ所。Calendarの下にTime Slotsを置いたもの。面は持たない。Appointment Popup・Drawerの中のほか、欄を持たずにページへそのまま置いてもよい。ページに置いたときは「決定」が無く、時間を押すと決まる。',
    apPopup: 'パソコンで、予約の欄の下に4空けて開く面。中はAppointment CalendarとPicker Footer。「決定」を押すまで値は変わらない。',
    apPicker: '空いている日と時間から、予約の日時を選ぶ欄。打てない。押すと開く。Size Small 32 · Medium 40 · Large 48。枠・エラー・必須・説明はText Fieldと同じ。実装: <AppointmentPicker label value times inline min max isDateUnavailable error required disabled readOnly>',
    dtPicker: '公開の日時のように、日付と時刻を決めるフォームの欄。日付はDate Picker、時刻はSelectで、ラベルとエラーは2つで1つ。予約のように、空いている時間から選ぶときはAppointment Picker。実装: <DateTimePicker label value step min max error required disabled readOnly>',
  },
};
const COMMON = String.raw`
const SPEC = __SPEC__, T = SPEC.text, G = SPEC.grid;
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const edge = (w) => ({ strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w });
const tint = (inst, ink) => { for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };
const cap = (b) => (b ? 'True' : 'False');
await figma.loadFontAsync(styles['Font/Label/LG'].fontName); await figma.loadFontAsync(styles['Font/Label/SM'].fontName);
const size = (n, w, h) => { if (Math.abs(n.width - w) > 0.01 || Math.abs(n.height - h) > 0.01) write(n, 'size', () => n.resize(w, h)); };
const absolute = (parent, n, name, x, y, constraints) => { n.name = name; parent.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.x = x; n.y = y; n.constraints = constraints; return n; };
const BOTH = { horizontal: 'STRETCH', vertical: 'STRETCH' };
const focusRing = (c, ringMain) => { const r = ringMain.createInstance(); r.resize(c.width + 4, c.height + 4); return absolute(c, r, 'Focus Ring', -2, -2, BOTH); };
const wide = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const surface = async (c) => {
  const shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Floating');
  bind(c, { ...all('Dimension/Radius/400'), ...edge('Border/Width/Default') }); put(c, 'cornerSmoothing', 0.6); put(c, 'clipsContent', true);
  color(c, 'fills', 'Elevation/Surface/Overlay'); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
  if (c.effectStyleId !== shadow.id) write(c, 'effect', () => { c.effectStyleId = shadow.id; });
};
const fieldItems = (g, states, mark) => { const rows = Object.entries(SPEC.sizes).flatMap(([size, s]) => [false, true].map((filled) => ({ ...s, size, filled }))); return { rows, items: rows.flatMap((row, r) => states.map((state, c) => ({ ...row, state, x: g.pad + c * g.colW, y: g.pad + r * g.rowH, name: 'Size=' + row.size + ', Filled=' + cap(row.filled) + ', State=' + state, layers: ['Field Label', ...mark, 'Support Text'] }))) }; };
const box = (c) => { const f = auto('Field', 'HORIZONTAL'); c.appendChild(f); f.counterAxisAlignItems = 'CENTER'; f.layoutSizingHorizontal = 'FILL'; f.layoutSizingVertical = 'FIXED'; return f; };
const dressBox = (c, i, end) => { const f = layer(c, 'Field'); bind(f, { itemSpacing: 'Dimension/Space/200', height: i.height, paddingLeft: i.pad, paddingRight: end }); dress(f, i.state === 'Open' ? 'Focused' : i.state, i.radius, false); };
`;
const RANGE_DAY = String.raw`
const day = await main('Date Picker', 'Calendar Day');
const rows = Object.entries(SPEC.calendar).flatMap(([size, s]) => [false, true].map((preview) => ({ size, side: s.day, preview })));
const items = rows.flatMap((row, r) => SPEC.ranges.filter((x) => !(row.preview && x === 'None')).map((range) => ({ ...row, range, x: 16 + SPEC.ranges.indexOf(range) * 104, y: 16 + r * 64,
  name: 'Size=' + row.size + ', Range=' + range + ', Preview=' + cap(row.preview), layers: ['Day', ...(range === 'None' ? [] : ['Band'])] })));
out.rangeDay = await buildField({
  page: 'Date Range Picker', name: 'Calendar Range Day', x: 0, y: 1400, isSet: true, description: T.rangeDay, items, size: [32 + 6 * 104, 32 + 4 * 64],
  create: (i) => {
    const c = component('HORIZONTAL'); c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER'; c.counterAxisSizingMode = 'FIXED'; c.resize(i.side, i.side);
    if (i.range !== 'None') { const half = i.range === 'Start' || i.range === 'End', b = figma.createRectangle(); b.resize(half ? i.side / 2 : i.side, i.side); absolute(c, b, 'Band', i.range === 'Start' ? i.side / 2 : 0, 0, { horizontal: 'SCALE', vertical: 'STRETCH' }); }
    exposed(c, variant(day, 'Size=' + i.size + ', Mark=None, Selected=' + cap(i.range === 'Start' || (i.range === 'End' && !i.preview)) + ', State=' + (i.range === 'End' && i.preview ? 'Hovered' : 'Default')).createInstance(), 'Day'); return c;
  },
  update: (c, i) => {
    if (i.side === 40) bind(c, { width: 'Dimension/Size/1000', height: 'Dimension/Size/1000' }); else size(c, i.side, i.side);
    if (i.range === 'None') return;
    const b = layer(c, 'Band'), left = i.range === 'Week Start', right = i.range === 'Week End', R = (x) => 'Dimension/Radius/' + (x ? 'Full' : 'None');
    bind(b, { topLeftRadius: R(left), bottomLeftRadius: R(left), topRightRadius: R(right), bottomRightRadius: R(right) });
    color(b, 'fills', i.preview ? undefined : 'Color/Background/Neutral/Selected'); color(b, 'strokes', i.preview ? 'Color/Border/Default' : undefined); put(b, 'strokeAlign', 'INSIDE');
    if (i.preview) for (const [k, w] of Object.entries({ strokeTopWeight: 1, strokeBottomWeight: 1, strokeLeftWeight: left ? 1 : 0, strokeRightWeight: right ? 1 : 0 })) put(b, k, w);
  },
  links: [],
});`;
const CALENDAR_RANGE = String.raw`
const buttons = await main('Icon Button', 'Icon Button'), glyph = {}; for (const n of ['Icon/Chevron Left', 'Icon/Chevron Right']) glyph[n] = (await main('Icons', n)).id;
const heading = await main('Date Picker', 'Calendar Heading'), day = await main('Date Range Picker', 'Calendar Range Day'), M = SPEC.month;
const items = Object.entries(SPEC.calendar).map(([name, s], c) => ({ ...s, size: name, x: 16 + c * 376, y: 16, name: 'Size=' + name, layers: ['Header/Heading Area/Heading', 'Header/Previous', 'Header/Next', 'Body/Weekdays', ...[1, 2, 3, 4, 5, 6].map((n) => 'Body/Weeks/Week ' + n)] }));
const spread = (parent, name) => { const f = wide(parent, auto(name, 'HORIZONTAL')); f.primaryAxisAlignItems = 'CENTER'; return f; };
out.calendarRange = await buildField({
  page: 'Date Range Picker', name: 'Calendar Range', x: 800, y: 1400, isSet: true, description: T.calendarRange, items, size: [32 + 376 + 311, 32 + 352],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(i.width, 100); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED';
    const h = wide(c, auto('Header', 'HORIZONTAL')); h.counterAxisAlignItems = 'CENTER';
    const a = auto('Heading Area', 'HORIZONTAL'); h.appendChild(a); a.layoutSizingHorizontal = 'FILL';
    exposed(a, props(variant(heading, 'Open=False, State=Default').createInstance(), { Label: T.heading }), 'Heading');
    for (const [name, g] of [['Previous', 'Icon/Chevron Left'], ['Next', 'Icon/Chevron Right']]) { const b = variant(buttons, 'Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(); b.name = name; props(b.children.find((n) => n.name === 'Icon'), { Glyph: glyph[g] }); h.appendChild(b); }
    const b = wide(c, auto('Body', 'VERTICAL')), w = spread(b, 'Weekdays');
    for (const name of T.weekdays) { const x = auto('Weekday', 'HORIZONTAL'); w.appendChild(x); x.primaryAxisSizingMode = 'FIXED'; x.primaryAxisAlignItems = 'CENTER'; x.resize(i.day, 16); x.counterAxisSizingMode = 'AUTO'; x.appendChild(text('Name', 'Font/Label/SM', name, 'Color/Text/Subtle')); }
    const weeks = wide(b, auto('Weeks', 'VERTICAL'));
    for (let r = 0; r < 6; r++) {
      const row = spread(weeks, 'Week ' + (r + 1));
      for (let k = 0; k < 7; k++) {
        const n = r * 7 + k - M.first + 1, there = n >= 1 && n <= M.days, inside = n > M.start && n < M.end;
        const range = n === M.start ? 'Start' : n === M.end ? 'End' : inside ? (k === 0 ? 'Week Start' : k === 6 ? 'Week End' : 'Middle') : 'None', d = variant(day, 'Size=' + i.size + ', Range=' + range + ', Preview=False').createInstance();
        props(layer(d, 'Day'), { 'Show Number': there, Today: n === M.today, ...(there ? { Number: String(n) } : {}) }); d.name = there ? 'Day' : 'Blank'; row.appendChild(d);
      }
    }
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/200' }); if (Math.abs(c.width - i.width) > 0.01) write(c, 'width', () => c.resize(i.width, c.height));
    bind(layer(c, 'Header'), { itemSpacing: 'Dimension/Space/100' }); bind(layer(c, 'Body'), { itemSpacing: 'Dimension/Space/300' }); bind(layer(c, 'Body/Weeks'), { itemSpacing: 'Dimension/Space/100' });
    for (const x of layer(c, 'Body/Weekdays').children) { const t = layer(x, 'Name'); put(t, 'textStyleId', styles['Font/Label/SM'].id); color(t, 'fills', 'Color/Text/Subtle'); }
  },
  links: [['Body/Weeks/Week 5', 'Show Week 5', 'visible', true], ['Body/Weeks/Week 6', 'Show Week 6', 'visible', true]],
});`;
const FOOTER = String.raw`
const button = await main('Button', 'Button');
const items = [true, false].map((ready, r) => ({ ready, x: 16, y: 16 + r * 88, name: 'Ready=' + cap(ready), layers: ['Summary/Value', 'Clear', 'Confirm'] }));
out.footer = await buildField({
  page: 'Date Range Picker', name: 'Picker Footer', x: 1600, y: 1900, isSet: true, description: T.footer, items, size: [344, 192],
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(312, 64); c.primaryAxisSizingMode = 'FIXED'; c.counterAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    const s = auto('Summary', 'VERTICAL'); c.appendChild(s); s.layoutSizingHorizontal = 'FILL'; s.primaryAxisAlignItems = 'CENTER'; const t = text('Value', 'Font/Body/SM', T.range, 'Color/Text/Subtle'); s.appendChild(t); fillText(t);
    for (const [name, v, label] of [['Clear', 'Default', T.clear], ['Confirm', 'Primary', T.confirm]]) exposed(c, props(variant(button, 'Variant=' + v + ', Size=Small, Shape=Rounded, Selected=False, State=' + (name === 'Confirm' && !i.ready ? 'Disabled' : 'Default')).createInstance(), { Label: label }), name);
    return c;
  },
  update: (c) => {
    padAll(c, 'Dimension/Space/400', 'Dimension/Space/300'); bind(c, { itemSpacing: 'Dimension/Space/200', strokeTopWeight: 'Border/Width/Default' }); for (const k of ['strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight']) put(c, k, 0);
    color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false); bind(layer(c, 'Summary'), { minHeight: 'Dimension/Size/1000' });
    const t = layer(c, 'Summary/Value'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Subtle');
  },
  links: [['Summary/Value', 'Summary', 'characters', T.range]],
});`;
const RANGE_POPUP = String.raw`
const calendar = await main('Date Range Picker', 'Calendar Range'), footer = await main('Date Range Picker', 'Picker Footer'), button = await main('Button', 'Button');
out.rangePopup = await buildField({
  page: 'Date Range Picker', name: 'Date Range Popup', x: 1600, y: 1400, isSet: false, description: T.popup, items: [{ name: 'Date Range Popup', layers: ['Body/Presets', 'Body/Calendar', 'Footer'] }],
  create: () => {
    const c = component('VERTICAL'); c.resize(312, 100); c.primaryAxisSizingMode = 'AUTO'; const b = wide(c, auto('Body', 'VERTICAL'));
    const p = wide(b, auto('Presets', 'HORIZONTAL')); p.layoutWrap = 'WRAP'; for (const label of T.presets) p.appendChild(props(variant(button, 'Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(), { Label: label }));
    exposed(b, variant(calendar, 'Size=Medium').createInstance(), 'Calendar'); exposed(c, variant(footer, 'Ready=True').createInstance(), 'Footer').layoutSizingHorizontal = 'FILL'; return c;
  },
  update: (c) => { padAll(layer(c, 'Body'), 'Dimension/Space/400', 'Dimension/Space/400'); bind(layer(c, 'Body'), { itemSpacing: 'Dimension/Space/300' }); bind(layer(c, 'Body/Presets'), { itemSpacing: 'Dimension/Space/200', counterAxisSpacing: 'Dimension/Space/200' }); },
  links: [['Body/Presets', 'Show Presets', 'visible', false]],
});
await surface(await main('Date Range Picker', 'Date Range Popup'));`;
const RANGE_PICKER = String.raw`
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text'), buttons = await main('Icon Button', 'Icon Button'), calendarIcon = (await main('Icons', 'Icon/Calendar')).id;
const { rows, items } = fieldItems(G.picker, SPEC.states, ['Field/Dates/Start', 'Field/Dates/To', 'Field/Dates/End']);
const P = { Start: '年/月/日', End: '年/月/日' };
out.rangePicker = await buildField({
  page: 'Date Range Picker', name: 'Date Range Picker', x: 0, y: 0, isSet: true, description: T.picker, items, size: [G.picker.pad * 2 + SPEC.states.length * G.picker.colW, G.picker.pad * 2 + rows.length * G.picker.rowH],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(312, 96); c.primaryAxisSizingMode = 'AUTO'; exposed(c, label.createInstance(), 'Field Label'); const f = box(c), d = auto('Dates', 'HORIZONTAL'); f.appendChild(d); d.layoutSizingHorizontal = 'FILL';
    const bad = i.state === 'Invalid', V = i.filled ? { Start: bad ? '2027/02/02' : '2027/01/29', End: bad ? '2027/01/29' : '2027/02/02' } : P, ink = valueColor(i.state, i.filled);
    d.appendChild(text('Start', 'Font/Body/MD', V.Start, ink)); d.appendChild(text('To', 'Font/Body/MD', '〜', 'Color/Text/Subtle')); d.appendChild(text('End', 'Font/Body/MD', V.End, ink));
    if (i.state !== 'Read Only') { const b = variant(buttons, 'Variant=Tertiary, Size=' + i.button + ', Shape=Rounded, Selected=False, State=' + (i.state === 'Disabled' ? 'Disabled' : i.state === 'Open' ? 'Hovered' : 'Default')).createInstance(); props(b.children.find((n) => n.name === 'Icon'), { Glyph: calendarIcon }); b.name = 'Calendar Button'; f.appendChild(b); }
    exposed(c, variant(support, 'State=' + (bad ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL'; return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150' }); if (Math.abs(c.width - 312) > 0.01) write(c, 'width', () => c.resize(312, c.height)); dressBox(c, i, i.state === 'Read Only' ? i.pad : i.end); bind(layer(c, 'Field/Dates'), { itemSpacing: 'Dimension/Space/150' });
    for (const n of ['Start', 'To', 'End']) { const t = layer(c, 'Field/Dates/' + n); put(t, 'textStyleId', styles['Font/Body/MD'].id); color(t, 'fills', n === 'To' ? (i.state === 'Disabled' ? 'Color/Text/Disabled' : 'Color/Text/Subtle') : valueColor(i.state, i.filled)); }
    if (i.state === 'Disabled') color(layer(c, 'Field/Calendar Button'), 'fills', undefined);
    props(layer(c, 'Field Label'), { Label: '宿泊する日' }); props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? (i.filled ? '終わりは、始まりの日以降にしてください。' : '宿泊する日を入力してください。') : '例: 2027/01/29〜2027/02/02' });
  },
  links: [['Field Label', 'Show Label', 'visible', true], ['Support Text', 'Show Support Text', 'visible', true]],
});`;
const SLOT = String.raw`
const ringMain = await main('Focus Ring', 'Focus Ring');
const items = [false, true].flatMap((selected, r) => ['Default', 'Hovered', 'Focused', 'Unavailable'].filter((s) => !(selected && s === 'Unavailable')).map((state, c) => ({ selected, state, x: 16 + c * 112, y: 16 + r * 64, name: 'Selected=' + cap(selected) + ', State=' + state, layers: ['Time Box/Time', ...(state === 'Unavailable' ? ['Time Box/Line'] : []), ...(state === 'Focused' ? ['Focus Ring'] : [])] })));
out.slot = await buildField({
  page: 'Appointment Picker', name: 'Time Slot', x: 0, y: 1400, isSet: true, description: T.slot, items, size: [32 + 4 * 112, 32 + 2 * 64],
  create: (i) => {
    const c = component('HORIZONTAL'); c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER'; c.counterAxisSizingMode = 'FIXED'; c.resize(88, 40);
    const b = auto('Time Box', 'HORIZONTAL'); c.appendChild(b); b.appendChild(text('Time', 'Font/Label/MD', '13:00', 'Color/Text/Default'));
    if (i.state === 'Unavailable') absolute(b, figma.createRectangle(), 'Line', 0, 10, { horizontal: 'STRETCH', vertical: 'CENTER' });
    if (i.state === 'Focused') focusRing(c, ringMain); return c;
  },
  update: (c, i) => {
    const off = i.state === 'Unavailable', hover = i.state === 'Hovered', ink = i.selected ? 'Color/Text/Inverse' : off ? 'Color/Text/Disabled' : 'Color/Text/Default';
    size(c, 88, 40); bind(c, { ...all('Dimension/Radius/300'), ...edge('Border/Width/Default') }); put(c, 'cornerSmoothing', 0.6); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    const chosen = 'Color/Background/Brand/Bold' + (hover ? '/Hovered' : ''); // the border keeps the width equal to its neighbours
    color(c, 'fills', i.selected ? chosen : hover ? 'Color/Background/Neutral/Subtle/Hovered' : undefined); color(c, 'strokes', i.selected ? chosen : off ? 'Color/Border/Disabled' : 'Color/Border/Default');
    const t = layer(c, 'Time Box/Time'); put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', ink);
    if (off) { const l = layer(c, 'Time Box/Line'); color(l, 'fills', ink); size(l, layer(c, 'Time Box').width, 1); }
    if (i.state === 'Focused') { const r = layer(c, 'Focus Ring'); put(r, 'cornerRadius', 14); put(r, 'cornerSmoothing', 0.6); }
  },
  links: [['Time Box/Time', 'Time', 'characters', '13:00']],
});`;
const SLOTS = String.raw`
const slot = await main('Appointment Picker', 'Time Slot'), spinner = await main('Spinner', 'Spinner');
const items = ['Available', 'Empty', 'Loading', 'No Day'].map((status, c) => ({ status, x: 16 + c * 312, y: 16, name: 'Status=' + status, layers: status === 'Available' ? ['Title', 'Times/Row 1', 'Times/Row 2'] : [...(status === 'No Day' ? [] : ['Title']), 'Message/Note'] }));
out.slots = await buildField({
  page: 'Appointment Picker', name: 'Time Slots', x: 600, y: 1400, isSet: true, description: T.slots, items, size: [32 + 3 * 312 + 280, 32 + 116],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(280, 116); c.primaryAxisSizingMode = 'AUTO';
    if (i.status !== 'No Day') { const t = text('Title', 'Font/Label/MD', T.timesTitle, 'Color/Text/Default'); c.appendChild(t); fillText(t); }
    if (i.status === 'Available') {
      const g = wide(c, auto('Times', 'VERTICAL'));
      for (let r = 0; r < 2; r++) { const row = wide(g, auto('Row ' + (r + 1), 'HORIZONTAL')); for (const [time, s] of T.times.slice(r * 3, r * 3 + 3)) { const n = props(variant(slot, 'Selected=' + cap(s === 'on') + ', State=' + (s === 'off' ? 'Unavailable' : 'Default')).createInstance(), { Time: time }); n.name = 'Time Slot'; wide(row, n); } }
      return c;
    }
    const m = wide(c, auto('Message', 'HORIZONTAL')); m.counterAxisAlignItems = 'CENTER'; m.primaryAxisAlignItems = 'CENTER'; m.layoutSizingVertical = 'FIXED'; m.resize(m.width, i.status === 'No Day' ? 116 : 88);
    if (i.status === 'Loading') { const s = variant(spinner, 'Size=Small').createInstance(); s.name = 'Spinner'; m.appendChild(s); }
    const t = text('Note', 'Font/Body/SM', T.status[i.status], 'Color/Text/Subtle'); m.appendChild(t); if (i.status !== 'Loading') { fillText(t); t.textAlignHorizontal = 'CENTER'; } return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/200' }); const t = layer(c, 'Title'); if (t) { put(t, 'textStyleId', styles['Font/Label/MD'].id); color(t, 'fills', 'Color/Text/Default'); }
    if (i.status === 'Available') { bind(layer(c, 'Times'), { itemSpacing: 'Dimension/Space/200' }); for (const r of ['1', '2']) bind(layer(c, 'Times/Row ' + r), { itemSpacing: 'Dimension/Space/200' }); }
    else { bind(layer(c, 'Message'), { itemSpacing: 'Dimension/Space/200' }); const m = layer(c, 'Message/Note'); put(m, 'textStyleId', styles['Font/Body/SM'].id); color(m, 'fills', 'Color/Text/Subtle'); }
  },
  links: [['Title', 'Title', 'characters', T.timesTitle]],
});`;
const AP_CALENDAR = String.raw`
const calendar = await main('Date Picker', 'Calendar'), slots = await main('Appointment Picker', 'Time Slots');
const items = Object.entries(SPEC.calendar).map(([size, s], c) => ({ ...s, size, x: 16 + c * 376, y: 16, name: 'Size=' + size, layers: ['Calendar', 'Time Slots'] }));
out.apCalendar = await buildField({
  page: 'Appointment Picker', name: 'Appointment Calendar', x: 0, y: 1700, isSet: true, description: T.apCalendar, items, size: [32 + 376 + 311, 32 + 500],
  create: (i) => { const c = component('VERTICAL'); c.resize(i.width, 100); c.primaryAxisSizingMode = 'AUTO'; exposed(c, variant(calendar, 'Size=' + i.size + ', View=Days').createInstance(), 'Calendar').layoutSizingHorizontal = 'FILL'; exposed(c, variant(slots, 'Status=Available').createInstance(), 'Time Slots').layoutSizingHorizontal = 'FILL'; return c; },
  update: (c, i) => { bind(c, { itemSpacing: 'Dimension/Space/400' }); if (Math.abs(c.width - i.width) > 0.01) write(c, 'width', () => c.resize(i.width, c.height)); },
  links: [],
});`;
const AP_POPUP = String.raw`
const calendar = await main('Appointment Picker', 'Appointment Calendar'), footer = await main('Date Range Picker', 'Picker Footer');
out.apPopup = await buildField({
  page: 'Appointment Picker', name: 'Appointment Popup', x: 800, y: 1700, isSet: false, description: T.apPopup, items: [{ name: 'Appointment Popup', layers: ['Body/Appointment Calendar', 'Footer'] }],
  create: () => { const c = component('VERTICAL'); c.resize(312, 100); c.primaryAxisSizingMode = 'AUTO'; const b = wide(c, auto('Body', 'VERTICAL')); exposed(b, variant(calendar, 'Size=Medium').createInstance(), 'Appointment Calendar'); exposed(c, props(variant(footer, 'Ready=True').createInstance(), { Summary: T.appointment }), 'Footer').layoutSizingHorizontal = 'FILL'; return c; },
  update: (c) => { padAll(layer(c, 'Body'), 'Dimension/Space/400', 'Dimension/Space/400'); },
  links: [],
});
await surface(await main('Appointment Picker', 'Appointment Popup'));`;
const AP_PICKER = String.raw`
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text'), icon = await loadIcons(['Icon/Calendar']);
const { rows, items } = fieldItems(G.picker, SPEC.states, ['Field/Icon Slot']); for (const i of items) { i.value = i.filled ? 'Value' : 'Placeholder'; i.layers.push('Field/' + i.value, ...(i.state === 'Read Only' ? [] : ['Field/Icon Slot/Icon'])); }
const ink = (i) => (i.state === 'Disabled' ? 'Color/Icon/Disabled' : 'Color/Icon/Subtle'), TX = { Value: '1月15日（金）13:00', Placeholder: '日時を選ぶ' };
out.apPicker = await buildField({
  page: 'Appointment Picker', name: 'Appointment Picker', x: 0, y: 0, isSet: true, description: T.apPicker, items, size: [G.picker.pad * 2 + SPEC.states.length * G.picker.colW, G.picker.pad * 2 + rows.length * G.picker.rowH],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(312, 96); c.primaryAxisSizingMode = 'AUTO'; exposed(c, label.createInstance(), 'Field Label'); const f = box(c), t = text(i.value, 'Font/Body/MD', TX[i.value], valueColor(i.state, i.filled)); f.appendChild(t); fillText(t); t.textTruncation = 'ENDING'; t.maxLines = 1;
    const k = auto('Icon Slot', 'HORIZONTAL'); f.appendChild(k); k.layoutSizingHorizontal = 'FIXED'; k.counterAxisSizingMode = 'FIXED'; if (i.state !== 'Read Only') k.appendChild(icon('Small', 'Icon/Calendar', 'Icon', ink(i)));
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL'; return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150' }); if (Math.abs(c.width - 312) > 0.01) write(c, 'width', () => c.resize(312, c.height)); dressBox(c, i, i.pad);
    const k = layer(c, 'Field/Icon Slot'); bind(k, { width: 'Dimension/Size/400', height: 'Dimension/Size/400' }); if (i.state !== 'Read Only') tint(layer(k, 'Icon'), ink(i));
    const t = layer(c, 'Field/' + i.value); put(t, 'textStyleId', styles['Font/Body/MD'].id); color(t, 'fills', valueColor(i.state, i.filled));
    props(layer(c, 'Field Label'), { Label: '来店の日時' }); props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? (i.filled ? 'この時間は埋まりました。ほかの時間を選んでください。' : '来店の日時を選んでください。') : '日曜はお休みです。' });
  },
  links: [['Field Label', 'Show Label', 'visible', true], ['Support Text', 'Show Support Text', 'visible', true], ['Field/Placeholder', 'Placeholder', 'characters', TX.Placeholder], ['Field/Value', 'Value', 'characters', TX.Value]],
});`;
const DT_PICKER = String.raw`
const label = await main('Text Field', 'Field Label'), support = await main('Text Field', 'Support Text'), date = await main('Date Picker', 'Date Picker'), select = await main('Select', 'Select');
const { rows, items } = fieldItems(G.picker, ['Default', 'Invalid', 'Disabled', 'Read Only'], ['Fields/Date', 'Fields/Time']);
out.dtPicker = await buildField({
  page: 'Date Time Picker', name: 'Date Time Picker', x: 0, y: 0, isSet: true, description: T.dtPicker, items, size: [G.picker.pad * 2 + 4 * G.picker.colW, G.picker.pad * 2 + rows.length * G.picker.rowH],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(312, 96); c.primaryAxisSizingMode = 'AUTO'; exposed(c, label.createInstance(), 'Field Label'); const r = wide(c, auto('Fields', 'HORIZONTAL'));
    const d = exposed(r, variant(date, 'Size=' + i.size + ', Filled=' + cap(i.filled) + ', State=' + i.state).createInstance(), 'Date'); d.layoutSizingHorizontal = 'FILL';
    const s = exposed(r, variant(select, 'Size=' + i.size + ', Shape=Rounded, Filled=' + cap(i.filled) + ', State=' + i.state).createInstance(), 'Time'); s.layoutSizingHorizontal = 'FIXED'; s.resize(127, s.height); s.layoutSizingVertical = 'HUG';
    if (i.filled) props(layer(d, 'Text Field'), { Value: '2027/01/15' }); props(s, i.filled ? { Value: '13:00' } : { Placeholder: '時刻' });
    props(layer(d, 'Text Field'), { 'Show Label': false, 'Show Support Text': false }); props(s, { 'Show Label': false, 'Show Support Text': false });
    exposed(c, variant(support, 'State=' + (i.state === 'Invalid' ? 'Invalid' : 'Default')).createInstance(), 'Support Text').layoutSizingHorizontal = 'FILL'; return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/150' }); if (Math.abs(c.width - 312) > 0.01) write(c, 'width', () => c.resize(312, c.height)); bind(layer(c, 'Fields'), { itemSpacing: 'Dimension/Space/200' });
    props(layer(c, 'Field Label'), { Label: '公開する日時' }); props(layer(c, 'Support Text'), { Text: i.state === 'Invalid' ? (i.filled ? '今より後の日時にしてください。' : '公開する日付と時刻を入力してください。') : '日本時間で公開します。' });
  },
  links: [['Field Label', 'Show Label', 'visible', true], ['Support Text', 'Show Support Text', 'visible', true]],
});`;
const STAGES = { rangeDay: RANGE_DAY, calendarRange: CALENDAR_RANGE, footer: FOOTER, rangePopup: RANGE_POPUP, rangePicker: RANGE_PICKER, slot: SLOT, slots: SLOTS, apCalendar: AP_CALENDAR, apPopup: AP_POPUP, apPicker: AP_PICKER, dtPicker: DT_PICKER };
const names = process.argv[2] === 'all' ? Object.keys(STAGES) : (process.argv[2] ?? '').split(',');
const stage = names.map((n) => { if (!STAGES[n]) throw new Error(`usage: <all|${Object.keys(STAGES).join('|')}> [--check]`); return `{${STAGES[n]}\n}`; }).join('\n');
process.stdout.write(`${fieldLib()}${COMMON}${stage}\nreturn report();`.replace('__SPEC__', () => JSON.stringify(SPEC)));
