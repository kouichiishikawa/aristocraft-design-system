// Prints the `use_figma` script that builds one of the Date Picker components on the "Date Picker" page.
//   node figma/date-picker-stage.js <day|month|heading|calendar|popup|picker|all> [--check] → use_figma   (in that order)
// Design: docs/components/date-picker.md. What exists is updated in place; --check only lists the differences (lib/field.js).
//   Calendar Day      — Size 2 × Mark 2 × Selected 2 × State 4 = 32. Medium 40 (popover), Large 44 (phone).
//   Calendar Month    — Selected 2 × State 4 = 8. One month in the list of months.
//   Calendar Heading  — Open 2 × State 3 = 6. "2027年1月", the button that opens the list of months.
//   Calendar          — Size 2 × View 2 = 4. No surface of its own: it goes in the popup or in a Drawer.
//   Date Picker Popup — the surface with a Calendar.
//   Date Picker       — Size 3 × Filled 2 × State 7 = 42. A Text Field with the calendar button in its After slot.
import { fieldLib } from './lib/field.js';
import { DATE_PICKER_GRID, DAY_STATES, MONTH_STATES, PICKER_STATES } from './date-picker-grid.js';

const SPEC = {
  grid: DATE_PICKER_GRID, dayStates: DAY_STATES, monthStates: MONTH_STATES, pickerStates: PICKER_STATES,
  // the calendar has no width token: 7 days of 40, and what a Drawer of 359 leaves between its paddings
  calendar: { Medium: { day: 40, width: 280 }, Large: { day: 44, width: 311 } },
  // button = the size of the calendar button, end = the padding of the field on that side
  picker: { Medium: { button: 'Small', end: 'Dimension/Space/100' }, Small: { button: 'Small', end: 'Dimension/Space/0' }, Large: { button: 'Medium', end: 'Dimension/Space/100' } },
  month: { first: 5, days: 31, today: 6, selected: 15 }, // January 2027
  text: {
    heading: '2027年1月', year: '2027年', weekdays: ['日', '月', '火', '水', '木', '金', '土'], mark: '○',
    label: '公開日', placeholder: '年/月/日', value: '2027/01/15', help: '例: 2027/01/15', error: '公開日を入力してください。', wrong: '2027/02/30', wrongError: '2月30日はありません。日付を確認してください。',
    day: 'カレンダーの1日。Size Medium 40（パソコン）· Large 44（スマホ）。Selectedは青い丸。Todayで下に点が付く（Mark=Textでは、印とぶつからないように上に付く）。Unavailableは選べない日で、線が付き、押しても決まらない。Mark=Textは、数字の下に短い印や文字を足す形（空きの○△×など）で、必要な画面でだけ使う。月の外の空いたマスは Show Number をオフにする。',
    month: '月の一覧の1か月。Selectedは、今選んでいる日のある月。Unavailableは、選べる日が1日も無い月。',
    headingNote: 'カレンダーの見出し。押すと月の一覧に変わり（Open=True）、もう一度押すと日に戻る。',
    calendar: '1か月のカレンダーと、月の一覧（View=Months）。面は持たないので、パソコンではDate Picker Popup、スマホではDrawerの中に置く。Size Medium は1日のマスが40、Large は44で、Largeは置いた幅いっぱいに広がる。週は日曜から（使う側で月曜にも変えられる）。4〜5週の月は、Show Week 5・Show Week 6をオフにする。',
    popup: 'パソコンで、欄の下に4空けて開く面。中はCalendar。日を押すと決まって閉じるので、「決定」のボタンは無い。スマホではこの面を使わず、DrawerのContentにCalendar（Size=Large）を置く。',
    picker: '日付を1日、打つかカレンダーから選ぶ欄。Size Small 32 · Medium 40 · Large 48。欄はText Fieldの部品そのもので、枠・エラー・必須・説明も同じ。右のボタンでカレンダーが開く。Openは開いている間で、枠はFocusedと同じ2px。Read Onlyは開かないので、ボタンを出さない。ラベルや文字は、中のText Fieldのプロパティで変える。実装: <DatePicker label value min max isDateUnavailable size description error required disabled readOnly>',
  },
};
const COMMON = String.raw`
const SPEC = __SPEC__, T = SPEC.text, G = SPEC.grid;
const all = (r) => ({ topLeftRadius: r, topRightRadius: r, bottomLeftRadius: r, bottomRightRadius: r });
const edge = (w) => ({ strokeTopWeight: w, strokeRightWeight: w, strokeBottomWeight: w, strokeLeftWeight: w });
const tint = (inst, ink) => { for (const s of inst.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', ink); };
const cap = (b) => (b ? 'True' : 'False');
await figma.loadFontAsync(styles['Font/Label/LG'].fontName);
const size = (n, w, h) => { if (Math.abs(n.width - w) > 0.01 || Math.abs(n.height - h) > 0.01) write(n, 'size', () => n.resize(w, h)); };
const absolute = (parent, n, name, x, y, constraints) => { n.name = name; parent.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; n.x = x; n.y = y; n.constraints = constraints; return n; };
const BOTH = { horizontal: 'STRETCH', vertical: 'STRETCH' };
// 2px outside, over the neighbours' empty corners
const focusRing = (c, ringMain) => { const r = ringMain.createInstance(); r.resize(c.width + 4, c.height + 4); return absolute(c, r, 'Focus Ring', -2, -2, BOTH); };
// The number with a line through it. A drawn line: texts that share one property lose their own strikethrough.
const struck = (parent, name, chars, ink, line) => {
  const b = auto(name + ' Box', 'HORIZONTAL'); parent.appendChild(b); b.appendChild(text(name, 'Font/Label/MD', chars, ink));
  if (line) absolute(b, figma.createRectangle(), 'Line', 0, 10, { horizontal: 'MIN', vertical: 'CENTER' }); // its width is set in fitLine
  return b;
};
const fitLine = (box, ink) => { const l = layer(box, 'Line'); color(l, 'fills', ink); size(l, box.width, 1); if (l.constraints?.horizontal !== 'STRETCH') write(l, 'constraints', () => { l.constraints = { horizontal: 'STRETCH', vertical: 'CENTER' }; }); }; // as wide as the text, also when the text changes
const look = (i) => { // shared by the days and the months
  const off = i.state === 'Unavailable', hover = i.state === 'Hovered';
  const fill = i.selected ? 'Color/Background/Brand/Bold' + (hover ? '/Hovered' : '') : hover ? 'Color/Background/Neutral/Subtle/Hovered' : undefined;
  return { fill, off, ring: i.state === 'Focused', ink: i.selected ? 'Color/Text/Inverse' : off ? 'Color/Text/Disabled' : 'Color/Text/Default', sub: i.selected ? 'Color/Text/Inverse' : off ? 'Color/Text/Disabled' : 'Color/Text/Subtle', dot: i.selected ? 'Color/Icon/Inverse' : off ? 'Color/Icon/Disabled' : 'Color/Icon/Default' };
};
`;
const DAY = String.raw`
await figma.loadFontAsync(styles['Font/Label/XS'].fontName);
const ringMain = await main('Focus Ring', 'Focus Ring');
const rows = Object.entries(SPEC.calendar).flatMap(([name, s]) => [false, true].flatMap((mark) => [false, true].map((selected) => ({ size: name, side: s.day, mark, selected }))));
const items = rows.flatMap((row, r) => SPEC.dayStates.map((state, c) => ({
  ...row, state, x: G.day.pad + c * G.day.colW, y: G.day.pad + r * G.day.rowH,
  name: 'Size=' + row.size + ', Mark=' + (row.mark ? 'Text' : 'None') + ', Selected=' + cap(row.selected) + ', State=' + state,
  layers: ['Content/Number Box/Number', 'Dot', ...(row.mark ? ['Content/Mark'] : []), ...(state === 'Unavailable' ? ['Content/Number Box/Line'] : []), ...(state === 'Focused' ? ['Focus Ring'] : [])],
})));
out.day = await buildField({
  page: 'Date Picker', name: 'Calendar Day', x: 0, y: 1200, isSet: true, description: T.day, items, size: [G.day.pad * 2 + SPEC.dayStates.length * G.day.colW, G.day.pad * 2 + rows.length * G.day.rowH],
  create: (i) => {
    const L = look(i), c = component('HORIZONTAL'); c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER'; c.counterAxisSizingMode = 'FIXED'; c.resize(i.side, i.side);
    const t = auto('Content', 'VERTICAL'); c.appendChild(t); t.counterAxisAlignItems = 'CENTER';
    struck(t, 'Number', '15', L.ink, L.off);
    if (i.mark) t.appendChild(text('Mark', 'Font/Label/XS', T.mark, L.sub));
    const d = figma.createEllipse(); d.resize(4, 4); absolute(c, d, 'Dot', i.side / 2 - 2, 0, { horizontal: 'CENTER', vertical: i.mark ? 'MIN' : 'MAX' });
    if (L.ring) focusRing(c, ringMain);
    return c;
  },
  update: (c, i) => {
    const L = look(i); if (i.side === 40) bind(c, { width: 'Dimension/Size/1000', height: 'Dimension/Size/1000' }); else size(c, i.side, i.side); // 44 has no variable
    bind(c, all('Dimension/Radius/Full')); color(c, 'fills', L.fill);
    const n = layer(c, 'Content/Number Box/Number'); put(n, 'textStyleId', styles['Font/Label/MD'].id); color(n, 'fills', L.ink);
    if (L.off) fitLine(layer(c, 'Content/Number Box'), L.ink);
    if (i.mark) { const m = layer(c, 'Content/Mark'); put(m, 'textStyleId', styles['Font/Label/XS'].id); color(m, 'fills', L.sub); }
    const d = layer(c, 'Dot'); color(d, 'fills', L.dot); put(d, 'y', i.mark ? 2 : i.side - 9);
    if (L.ring) put(layer(c, 'Focus Ring'), 'cornerRadius', 9999);
  },
  links: [['Content', 'Show Number', 'visible', true], ['Dot', 'Today', 'visible', false], ['Content/Mark', 'Mark Text', 'characters', T.mark], ['Content/Number Box/Number', 'Number', 'characters', '15']],
});`;
const MONTH = String.raw`
const ringMain = await main('Focus Ring', 'Focus Ring');
const rows = [false, true];
const items = rows.flatMap((selected, r) => SPEC.monthStates.map((state, c) => ({
  selected, state, x: G.month.pad + c * G.month.colW, y: G.month.pad + r * G.month.rowH, name: 'Selected=' + cap(selected) + ', State=' + state,
  layers: ['Month Box/Month', ...(state === 'Unavailable' ? ['Month Box/Line'] : []), ...(state === 'Focused' ? ['Focus Ring'] : [])],
})));
out.month = await buildField({
  page: 'Date Picker', name: 'Calendar Month', x: 600, y: 1200, isSet: true, description: T.month, items, size: [G.month.pad * 2 + SPEC.monthStates.length * G.month.colW, G.month.pad * 2 + rows.length * G.month.rowH],
  create: (i) => {
    const L = look(i), c = component('HORIZONTAL'); c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER'; c.counterAxisSizingMode = 'FIXED'; c.resize(90, 44);
    struck(c, 'Month', '1月', L.ink, L.off); if (L.ring) focusRing(c, ringMain); return c;
  },
  update: (c, i) => {
    const L = look(i); size(c, 90, 44); bind(c, all('Dimension/Radius/300')); put(c, 'cornerSmoothing', 0.6); color(c, 'fills', L.fill);
    const n = layer(c, 'Month Box/Month'); put(n, 'textStyleId', styles['Font/Label/MD'].id); color(n, 'fills', L.ink);
    if (L.off) fitLine(layer(c, 'Month Box'), L.ink);
    if (L.ring) { const r = layer(c, 'Focus Ring'); put(r, 'cornerRadius', 14); put(r, 'cornerSmoothing', 0.6); }
  },
  links: [['Month Box/Month', 'Month', 'characters', '1月']],
});`;
const HEADING = String.raw`
const icon = await loadIcons(['Icon/Chevron Down', 'Icon/Chevron Up']), ringMain = await main('Focus Ring', 'Focus Ring');
const items = [false, true].flatMap((open, r) => ['Default', 'Hovered', 'Focused'].map((state, c) => ({ open, state, x: 16 + c * 152, y: 16 + r * 56, name: 'Open=' + cap(open) + ', State=' + state, layers: ['Label', 'Chevron', ...(state === 'Focused' ? ['Focus Ring'] : [])] })));
out.heading = await buildField({
  page: 'Date Picker', name: 'Calendar Heading', x: 600, y: 1440, isSet: true, description: T.headingNote, items, size: [32 + 3 * 152, 32 + 2 * 56],
  create: (i) => {
    const c = component('HORIZONTAL'); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED'; c.counterAxisAlignItems = 'CENTER'; c.resize(c.width, 32); c.primaryAxisSizingMode = 'AUTO';
    c.appendChild(text('Label', 'Font/Label/LG', T.heading, 'Color/Text/Default')); c.appendChild(icon('Small', i.open ? 'Icon/Chevron Up' : 'Icon/Chevron Down', 'Chevron', 'Color/Icon/Subtle'));
    if (i.state === 'Focused') focusRing(c, ringMain); return c;
  },
  update: (c, i) => {
    bind(c, { height: 'Dimension/Size/800', paddingLeft: 'Dimension/Space/200', paddingRight: 'Dimension/Space/200', itemSpacing: 'Dimension/Space/100', ...all('Dimension/Radius/200') }); put(c, 'cornerSmoothing', 0.6);
    color(c, 'fills', i.state === 'Hovered' ? 'Color/Background/Neutral/Subtle/Hovered' : undefined);
    const t = layer(c, 'Label'); put(t, 'textStyleId', styles['Font/Label/LG'].id); color(t, 'fills', 'Color/Text/Default'); tint(layer(c, 'Chevron'), 'Color/Icon/Subtle');
    if (i.state === 'Focused') { const r = layer(c, 'Focus Ring'); put(r, 'cornerRadius', 10); put(r, 'cornerSmoothing', 0.6); if (Math.abs(r.width - c.width - 4) > 0.01) write(r, 'size', () => r.resize(c.width + 4, c.height + 4)); }
  },
  links: [['Label', 'Label', 'characters', T.heading]],
});`;
const CALENDAR = String.raw`
const buttons = await main('Icon Button', 'Icon Button'), glyph = {}; for (const n of ['Icon/Chevron Left', 'Icon/Chevron Right']) glyph[n] = (await main('Icons', n)).id;
const day = await main('Date Picker', 'Calendar Day'), month = await main('Date Picker', 'Calendar Month'), heading = await main('Date Picker', 'Calendar Heading');
const M = SPEC.month, WEEKS = [1, 2, 3, 4, 5, 6].map((n) => 'Body/Weeks/Week ' + n), ROWS = [1, 2, 3, 4].map((n) => 'Months/Row ' + n);
const items = ['Days', 'Months'].flatMap((view, r) => Object.entries(SPEC.calendar).map(([name, s], c) => ({
  ...s, size: name, view, x: G.calendar.pad + c * G.calendar.colW, y: G.calendar.pad + r * 376, name: 'Size=' + name + ', View=' + view,
  layers: ['Header/Heading Area/Heading', 'Header/Previous', 'Header/Next', ...(view === 'Days' ? ['Body/Weekdays', ...WEEKS] : ROWS)],
})));
const wide = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
const spread = (parent, name) => { const f = wide(parent, auto(name, 'HORIZONTAL')); f.primaryAxisAlignItems = 'SPACE_BETWEEN'; return f; };
out.calendar = await buildField({
  page: 'Date Picker', name: 'Calendar', x: 1200, y: 1200, isSet: true, description: T.calendar, items, size: [G.calendar.pad * 2 + 280 + 311 + 96, G.calendar.pad * 2 + 376 + 228],
  create: (i) => {
    const c = component('VERTICAL'); c.resize(i.width, 100); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED';
    const h = wide(c, auto('Header', 'HORIZONTAL')); h.counterAxisAlignItems = 'CENTER';
    const a = auto('Heading Area', 'HORIZONTAL'); h.appendChild(a); a.layoutSizingHorizontal = 'FILL';
    exposed(a, props(variant(heading, 'Open=' + cap(i.view === 'Months') + ', State=Default').createInstance(), { Label: i.view === 'Days' ? T.heading : T.year }), 'Heading');
    for (const [name, g] of [['Previous', 'Icon/Chevron Left'], ['Next', 'Icon/Chevron Right']]) { const b = variant(buttons, 'Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default').createInstance(); b.name = name; props(b.children.find((n) => n.name === 'Icon'), { Glyph: glyph[g] }); h.appendChild(b); }
    if (i.view === 'Months') {
      const m = wide(c, auto('Months', 'VERTICAL'));
      for (let r = 0; r < 4; r++) { const row = wide(m, auto('Row ' + (r + 1), 'HORIZONTAL')); for (let k = 1; k <= 3; k++) { const n = r * 3 + k; wide(row, props(variant(month, 'Selected=' + cap(n === 1) + ', State=Default').createInstance(), { Month: n + '月' })).name = 'Month ' + n; } }
      return c;
    }
    const b = wide(c, auto('Body', 'VERTICAL')), w = spread(b, 'Weekdays');
    for (const name of T.weekdays) { const box = auto('Weekday', 'HORIZONTAL'); w.appendChild(box); box.primaryAxisSizingMode = 'FIXED'; box.primaryAxisAlignItems = 'CENTER'; box.resize(i.day, 16); box.counterAxisSizingMode = 'AUTO'; box.appendChild(text('Name', 'Font/Label/SM', name, 'Color/Text/Subtle')); }
    const weeks = wide(b, auto('Weeks', 'VERTICAL'));
    for (let r = 0; r < 6; r++) {
      const row = spread(weeks, 'Week ' + (r + 1));
      for (let k = 0; k < 7; k++) {
        const n = r * 7 + k - M.first + 1, there = n >= 1 && n <= M.days, d = variant(day, 'Size=' + i.size + ', Mark=None, Selected=' + cap(n === M.selected) + ', State=Default').createInstance();
        props(d, { 'Show Number': there, Today: n === M.today, ...(there ? { Number: String(n) } : {}) }); d.name = there ? 'Day' : 'Blank'; row.appendChild(d);
      }
    }
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/200' }); if (Math.abs(c.width - i.width) > 0.01) write(c, 'width', () => c.resize(i.width, c.height));
    bind(layer(c, 'Header'), { itemSpacing: 'Dimension/Space/100' });
    if (i.view === 'Months') { bind(layer(c, 'Months'), { itemSpacing: 'Dimension/Space/100' }); for (const p of ROWS) bind(layer(c, p), { itemSpacing: 'Dimension/Space/100' }); return; }
    bind(layer(c, 'Body'), { itemSpacing: 'Dimension/Space/300' }); bind(layer(c, 'Body/Weeks'), { itemSpacing: 'Dimension/Space/100' });
    for (const box of layer(c, 'Body/Weekdays').children) { const t = layer(box, 'Name'); put(t, 'textStyleId', styles['Font/Label/SM'].id); color(t, 'fills', 'Color/Text/Subtle'); }
  },
  links: [['Body/Weeks/Week 5', 'Show Week 5', 'visible', true], ['Body/Weeks/Week 6', 'Show Week 6', 'visible', true]],
});`;
const POPUP = String.raw`
const calendar = await main('Date Picker', 'Calendar'), shadow = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'Elevation/Shadow/Floating');
out.popup = await buildField({
  page: 'Date Picker', name: 'Date Picker Popup', x: 2000, y: 1200, isSet: false, description: T.popup, items: [{ name: 'Date Picker Popup', layers: ['Calendar'] }],
  create: () => { const c = component('VERTICAL'); c.counterAxisSizingMode = 'AUTO'; exposed(c, variant(calendar, 'Size=Medium, View=Days').createInstance(), 'Calendar'); return c; },
  update: (c) => {
    padAll(c, 'Dimension/Space/400', 'Dimension/Space/400'); bind(c, { ...all('Dimension/Radius/400'), ...edge('Border/Width/Default') }); put(c, 'cornerSmoothing', 0.6);
    color(c, 'fills', 'Elevation/Surface/Overlay'); color(c, 'strokes', 'Color/Border/Subtle'); put(c, 'strokeAlign', 'INSIDE'); put(c, 'strokesIncludedInLayout', false);
    if (c.effectStyleId !== shadow.id) write(c, 'effect', () => { c.effectStyleId = shadow.id; });
  },
  links: [],
});`;
const PICKER = String.raw`
const field = await main('Text Field', 'Text Field'), buttons = await main('Icon Button', 'Icon Button'), calendarIcon = (await main('Icons', 'Icon/Calendar')).id;
const rows = Object.entries(SPEC.picker).flatMap(([size, s]) => [false, true].map((filled) => ({ ...s, size, filled })));
const items = rows.flatMap((row, r) => SPEC.pickerStates.map((state, c) => ({
  ...row, state, x: G.picker.pad + c * G.picker.colW, y: G.picker.pad + r * G.picker.rowH,
  name: 'Size=' + row.size + ', Filled=' + cap(row.filled) + ', State=' + state, layers: ['Text Field/Field Label', 'Text Field/Field', 'Text Field/Support Text'],
})));
out.picker = await buildField({
  page: 'Date Picker', name: 'Date Picker', x: 0, y: 0, isSet: true, description: T.picker, items, size: [G.picker.pad * 2 + SPEC.pickerStates.length * G.picker.colW, G.picker.pad * 2 + rows.length * G.picker.rowH],
  create: (i) => {
    const c = component('VERTICAL'), f = variant(field, 'Size=' + i.size + ', Shape=Rounded, Filled=' + cap(i.filled) + ', State=' + (i.state === 'Open' ? 'Focused' : i.state)).createInstance();
    exposed(c, f, 'Text Field'); f.layoutSizingHorizontal = 'FILL';
    props(f, i.filled ? { Value: i.state === 'Invalid' ? T.wrong : T.value } : { Placeholder: T.placeholder }); props(layer(f, 'Field Label'), { Label: T.label }); props(layer(f, 'Support Text'), { Text: i.state === 'Invalid' ? (i.filled ? T.wrongError : T.error) : T.help });
    if (i.state === 'Read Only') return c;
    props(f, { 'Show After': true });
    const s = () => f.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === 'After');
    for (const old of [...s().children]) old.remove();
    const b = variant(buttons, 'Variant=Tertiary, Size=' + i.button + ', Shape=Rounded, Selected=False, State=' + (i.state === 'Disabled' ? 'Disabled' : i.state === 'Open' ? 'Hovered' : 'Default')).createInstance();
    props(b.children.find((n) => n.name === 'Icon'), { Glyph: calendarIcon }); b.name = 'Calendar Button'; s().appendChild(b);
    return c;
  },
  update: (c, i) => { bind(c, { width: 'Dimension/Size/6000' }); if (i.state !== 'Read Only') bind(layer(c, 'Text Field/Field'), { paddingRight: i.end });
    if (i.state === 'Disabled') color(layer(c, 'Text Field/Field/After/Calendar Button'), 'fills', undefined); // the field is already grey
  },
  links: [],
});`;
const STAGES = { day: DAY, month: MONTH, heading: HEADING, calendar: CALENDAR, popup: POPUP, picker: PICKER }, name = process.argv[2];
// each stage in a block of its own, so that `all` can run them in one call
const stage = (name === 'all' ? Object.values(STAGES) : [STAGES[name]]).map((s) => { if (!s) throw new Error('usage: <all|day|month|heading|calendar|popup|picker> [--check]'); return `{${s}\n}`; }).join('\n');
process.stdout.write(`${fieldLib()}${COMMON}${stage}\nreturn report();`.replace('__SPEC__', () => JSON.stringify(SPEC)));
