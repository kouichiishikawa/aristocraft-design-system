// Prints the `use_figma` script that lays out the Date Picker page with the component page template v3 (figma/lib/page.js).
//   node figma/date-picker-doc-stage.js → use_figma   (run date-picker-stage.js all first)
// The calendar and its parts have no page of their own, so their masters live in Parts.
// Re-run after editing; the previous frame is kept as "Date Picker (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { DATE_PICKER_GRID, PICKER_STATES } from './date-picker-grid.js';

const g = DATE_PICKER_GRID.picker;
const SPEC = {
  page: 'Date Picker', set: 'Date Picker', width: 208 + g.pad * 2 + PICKER_STATES.length * g.colW,
  header: {
    status: 'Ready', title: 'Date Picker', updated: '2026-12-31', storybook: 'https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/components-datepicker--default',
    summary: '日付を1日、打つかカレンダーから選ぶ欄。「今すぐ」「1時間後」はSelect、年と月だけならSelectを2つ使う。',
  },
  example: { description: '上から、開いた形（1日を選ぶ・選べない日・月の一覧）、印を足した形と5週の月と閉じた欄、スマホの下から出す形。日を押すと決まって閉じる。点は今日。LightとDarkは同じ構成。', rows: [] },
  components: {
    description: '全42 variant（Size 3 × Filled 2 × State 7）。欄はText Fieldの部品そのもの。Openはカレンダーが開いている間で、枠はFocusedと同じ2px。Read Onlyは開かないので、ボタンを出さない。',
    grid: { cols: PICKER_STATES, groups: ['Medium', 'Small', 'Large'], sub: ['Empty', 'Filled'].map((s) => [s, 96]), colW: g.colW, rowH: g.rowH, pad: g.pad, groupStride: 2 * g.rowH },
  },
};
const OFF = [3, 10, 11, 17, 24, 31], JAN = { heading: '2027年1月', first: 5, days: 31, today: 6 };
// field: { label, value, size, state, required, support }  ·  open: a month, or { months: the chosen one }
const DATA = {
  rows: [
    [[{ label: '公開日', value: '2027/01/15', state: 'Open', open: { ...JAN, selected: 15 } }], [{ label: '予約日', value: '2027/01/15', state: 'Open', required: true, open: { ...JAN, selected: 15, off: OFF, hovered: 20 } }], [{ label: '公開日', value: '2027/01/15', state: 'Open', open: { months: 1, heading: '2027年' } }]],
    [[{ label: '予約日', value: '2027/01/15', state: 'Open', open: { ...JAN, selected: 15, off: OFF, marks: true } }], [{ label: '公開日', value: '2027/02/09', state: 'Open', open: { heading: '2027年2月', first: 1, days: 28, today: 9, selected: 9, focused: 17 } }],
      [{ label: '公開日', required: true, support: '例: 2027/01/15' }, { label: '公開日', value: '2027/01/15' }, { label: '公開日', required: true, state: 'Invalid', support: '公開日を入力してください。' }, { label: '公開日', value: '2027/02/30', state: 'Invalid', support: '2月30日はありません。日付を確認してください。' }, { label: '公開日', value: '2027/01/15', state: 'Read Only' }]],
  ],
  phones: [{ ...JAN, selected: 15, off: OFF }, { months: 1, heading: '2027年' }],
  parts: [['Calendar · Medium / Large × Days / Months', 'Calendar'], ['Date Picker Popup', 'Date Picker Popup']], sets: [['Calendar Day · Default / Hovered / Focused / Unavailable', 'Calendar Day'], ['Calendar Month', 'Calendar Month'], ['Calendar Heading', 'Calendar Heading']],
};
const DOC = String.raw`
async function pickerSections(out, D) {
  const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const n of ['Font/Label/XS', 'Font/Label/SM', 'Font/Label/MD', 'Font/Label/LG', 'Font/Body/SM', 'Font/Body/MD', 'Font/Heading/MD']) await figma.loadFontAsync(styles[n].fontName);
  for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
  const names = ['Date Picker', 'Date Picker Popup', 'Calendar', 'Calendar Day', 'Calendar Month', 'Calendar Heading'], sets = await __resolveSets(new Set([...names, 'Drawer'])), doc = await __docIndex();
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === 'Date Picker'));
  const child = (n, path) => path.split('/').reduce((x, name) => x.children.find((c) => c.name === name), n);
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const field = (f) => {
    const i = __variantInstance(sets['Date Picker'], 'Size=Medium, Filled=' + (f.value ? 'True' : 'False') + ', State=' + (f.state ?? 'Default')), t = child(i, 'Text Field');
    __setProps(child(t, 'Field Label'), { Label: f.label, Required: !!f.required });
    if (f.value) __setProps(t, { Value: f.value });
    if (f.support) __setProps(child(t, 'Support Text'), { Text: f.support }); else __setProps(t, { 'Show Support Text': false });
    return i;
  };
  const show = (cal, m, size) => { // puts a month on an instance of Calendar
    if (m.months) __setProps(cal, { View: 'Months' });
    __setProps(child(cal, 'Header/Heading Area/Heading'), { Label: m.heading });
    if (m.months) return;
    child(cal, 'Body/Weeks').children.forEach((week, r) => week.children.forEach((day, k) => {
      const n = r * 7 + k - m.first + 1, there = n >= 1 && n <= m.days, off = m.off?.includes(n);
      __setProps(day, { Mark: m.marks && there ? 'Text' : 'None', Selected: n === m.selected ? 'True' : 'False', State: off ? 'Unavailable' : n === m.hovered ? 'Hovered' : n === m.focused ? 'Focused' : 'Default' });
      __setProps(day, { 'Show Number': there, Today: n === m.today, ...(there ? { Number: String(n) } : {}), ...(there && m.marks ? { 'Mark Text': off ? '×' : n % 4 === 0 ? '△' : '○' } : {}) });
    }));
  };
  const phone = (m) => {
    const f = __al('Phone', 'VERTICAL', 'Dimension/Space/400'); f.resize(375, 640); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.clipsContent = true;
    f.fills = [__paint('Elevation/Surface/Default')]; f.strokes = [__paint('Color/Border/Subtle')]; f.strokeAlign = 'INSIDE'; __pad(f, 'Dimension/Space/400'); __radius(f, 'Dimension/Radius/400');
    const h = figma.createText(); h.name = 'Page Title'; h.textStyleId = styles['Font/Heading/MD'].id; h.characters = '予約'; h.fills = [__paint('Color/Text/Default')]; f.appendChild(h);
    fill(f, field({ label: '予約日', value: '2027/01/15', state: 'Open', required: true }));
    const over = __al('Blanket', 'HORIZONTAL'); f.appendChild(over); over.layoutPositioning = 'ABSOLUTE'; over.x = 0; over.y = 0; over.resize(375, 640); over.primaryAxisSizingMode = 'FIXED'; over.counterAxisSizingMode = 'FIXED';
    over.fills = [__paint('Color/Background/Blanket')]; over.counterAxisAlignItems = 'MAX'; __pad(over, 'Dimension/Space/200');
    const d = __variantInstance(sets.Drawer, 'Side=Bottom, Layout=Narrow'); fill(over, d);
    const slot = () => d.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === 'Content');
    for (const old of [...slot().children]) old.remove();
    const cal = __variantInstance(sets.Calendar, 'Size=Large, View=Days'); fill(slot(), cal); show(cal, m);
    __setProps(d, { Title: '予約日を選ぶ', 'Show Actions': false }); // after the slot: a hidden layer of an instance cannot be read
    return f;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    for (const row of D.rows) {
      const r = fill(canvas, __al('Row', 'HORIZONTAL', 'Dimension/Space/400'));
      for (const column of row) {
        const c = fill(r, __al('Column', 'VERTICAL', 'Dimension/Space/600'));
        for (const f of column) { const box = fill(c, __al(f.open ? 'Open' : 'Closed', 'VERTICAL', 'Dimension/Space/100')); fill(box, field(f)); if (f.open) { const p = sets['Date Picker Popup'].createInstance(); box.appendChild(p); show(child(p, 'Calendar'), f.open); } }
      }
    }
    const r = __al('Phones', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); for (const m of D.phones) r.appendChild(phone(m));
  }
  const sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
  sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: 'カレンダーを組み立てる部品。Calendarは面を持たないので、パソコンではDate Picker Popup、スマホではDrawerの中に置く。日の数字・今日・選べない日は、それぞれの日のプロパティで変える。' }));
  for (const list of [D.parts, D.sets]) {
    const row = __al('Items', 'HORIZONTAL', 'Dimension/Space/1000'); sec.appendChild(row);
    for (const [caption, name] of list) { const c = __al(name, 'VERTICAL', 'Dimension/Space/300'); row.appendChild(c); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: caption })); c.appendChild(sets[name]); }
  }
  out.parts = sec.id; return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nreturn pickerSections(await buildComponentPage(${JSON.stringify(SPEC)}), ${JSON.stringify(DATA)});`);
