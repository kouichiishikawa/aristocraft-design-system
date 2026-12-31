// Prints the `use_figma` script that lays out the Date Range Picker, Appointment Picker and Date Time Picker pages
// with the component page template v3 (figma/lib/page.js).
//   node figma/date-range-doc-stage.js [range,appointment,datetime] → use_figma   (run date-range-stage.js first)
// Parts without a page of their own live in Parts. Re-run after editing; the previous frame is kept as "… (old)", and the components move to the new one.
import { PAGE_LIB } from './lib/page.js';
import { DATE_RANGE_DOC } from './date-range-doc-data.js';

const pages = (process.argv[2] ?? 'range,appointment,datetime').split(',').map((k) => { if (!DATE_RANGE_DOC[k]) throw new Error('unknown page: ' + k); return DATE_RANGE_DOC[k]; });
const DOC = String.raw`
const styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
for (const n of ['Font/Label/XS', 'Font/Label/SM', 'Font/Label/MD', 'Font/Label/LG', 'Font/Body/SM', 'Font/Body/MD', 'Font/Heading/MD']) await figma.loadFontAsync(styles[n].fontName);
for (const style of ['Regular', 'Medium', 'Bold']) await figma.loadFontAsync({ family: 'Noto Sans JP', style }); // see lib/field.js
async function dateSections(out, page, D) {
  const names = [page, ...D.parts.flat().map((p) => p[1]), ...D.use], sets = await __resolveSets(new Set(names)), doc = await __docIndex();
  await figma.setCurrentPageAsync(figma.root.children.find((p) => p.name === page));
  const child = (n, path) => path.split('/').reduce((x, name) => x.children.find((c) => c.name === name), n);
  const fill = (parent, n) => { parent.appendChild(n); n.layoutSizingHorizontal = 'FILL'; return n; };
  const slotOf = (n, name) => n.findAllWithCriteria({ types: ['SLOT'] }).find((s) => s.name === name);
  const text = (name, style, chars, color) => { const t = figma.createText(); t.name = name; t.textStyleId = styles[style].id; t.characters = chars; t.fills = [__paint(color)]; return t; };
  const field = (f) => {
    const two = page === 'Date Time Picker', open = f.state === 'Open';
    const i = __variantInstance(sets[page], 'Size=Medium, Filled=' + (f.value ? 'True' : 'False') + ', State=' + (two && open ? 'Default' : f.state ?? 'Default'));
    if (two && open) __setProps(child(i, 'Fields/' + f.part), { State: 'Open' });
    __setProps(child(i, 'Field Label'), { Label: f.label, Required: !!f.required });
    if (f.value) { if (page === 'Date Range Picker') f.value.forEach((v, k) => { child(i, 'Field/Dates/' + ['Start', 'End'][k]).characters = v; }); else if (!two) __setProps(i, { Value: f.value }); }
    if (f.support) __setProps(child(i, 'Support Text'), { Text: f.support }); else __setProps(i, { 'Show Support Text': false });
    return i;
  };
  const month = (cal, m) => { // puts a month on an instance of Calendar or Calendar Range
    __setProps(child(cal, 'Header/Heading Area/Heading'), { Label: m.heading });
    child(cal, 'Body/Weeks').children.forEach((week, r) => week.children.forEach((box, k) => {
      const n = r * 7 + k - m.first + 1, there = n >= 1 && n <= m.days, off = m.off?.includes(n), R = m.range, end = R && (R[1] ?? R[2]);
      const at = !R || !there || !end && n !== R[0] ? 'None' : n === R[0] && n !== end ? 'Start' : n === end ? 'End' : n > R[0] && n < end ? (k === 0 ? 'Week Start' : k === 6 ? 'Week End' : 'Middle') : 'None';
      const alone = R && n === R[0] && !end; // the first of the two days: no band yet
      let day = box;
      if (R) { __setProps(box, { Range: alone ? 'None' : at, Preview: at !== 'None' && !alone && R[2] ? 'True' : 'False' }); day = child(box, 'Day'); }
      const chosen = R ? n === R[0] || n === R[1] : n === m.selected;
      __setProps(day, { Mark: 'None', Selected: chosen ? 'True' : 'False', State: off ? 'Unavailable' : n === (R ? R[2] : m.hovered) ? 'Hovered' : 'Default' });
      __setProps(day, { 'Show Number': there, Today: n === m.today, ...(there ? { Number: String(n) } : {}) });
    }));
  };
  const slots = (n, s) => { if (s.status) __setProps(n, { Status: s.status }); if (s.title) __setProps(n, { Title: s.title }); if (s.times) s.times.forEach(([time, on], k) => __setProps(child(n, 'Times/Row ' + (k < 3 ? 1 : 2)).children[k % 3], { Time: time, Selected: on === 'on' ? 'True' : 'False', State: on === 'off' ? 'Unavailable' : 'Default' })); };
  const body = (n, m) => { if (page === 'Appointment Picker') { month(child(n, 'Calendar'), m); slots(child(n, 'Time Slots'), m.slots); } else month(n, m); };
  const popup = (m) => {
    if (m.menu) { const p = sets['Select Popup'].createInstance(); p.resize(127, p.height); slotOf(p, 'Items').children.forEach((item, k) => { __setProps(item, { Label: m.menu[k], Selected: k === 1 ? 'True' : 'False' }); }); return p; }
    if (page === 'Date Time Picker') { const p = sets['Date Picker Popup'].createInstance(); month(child(p, 'Calendar'), m); return p; }
    const p = sets[page === 'Date Range Picker' ? 'Date Range Popup' : 'Appointment Popup'].createInstance();
    if (m.presets) __setProps(p, { 'Show Presets': true });
    body(child(p, page === 'Date Range Picker' ? 'Body/Calendar' : 'Body/Appointment Calendar'), m);
    __setProps(child(p, 'Footer'), { Ready: m.wait ? 'False' : 'True', Summary: m.summary });
    if (m.empty) __setProps(child(p, 'Footer/Clear'), { State: 'Disabled' });
    return p;
  };
  const phone = (m) => {
    const f = __al('Phone', 'VERTICAL', 'Dimension/Space/400'); f.resize(375, D.phoneH); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.clipsContent = true;
    f.fills = [__paint('Elevation/Surface/Default')]; f.strokes = [__paint('Color/Border/Subtle')]; f.strokeAlign = 'INSIDE'; __pad(f, 'Dimension/Space/400'); __radius(f, 'Dimension/Radius/400');
    f.appendChild(text('Page Title', 'Font/Heading/MD', '予約', 'Color/Text/Default')); fill(f, field(m.field));
    const over = __al('Blanket', 'HORIZONTAL'); f.appendChild(over); over.layoutPositioning = 'ABSOLUTE'; over.x = 0; over.y = 0; over.resize(375, D.phoneH); over.primaryAxisSizingMode = 'FIXED'; over.counterAxisSizingMode = 'FIXED';
    over.fills = [__paint('Color/Background/Blanket')]; over.counterAxisAlignItems = 'MAX'; __pad(over, 'Dimension/Space/200');
    const d = __variantInstance(sets.Drawer, 'Side=Bottom, Layout=Narrow'); fill(over, d); __setProps(d, { Title: m.title });
    for (const old of [...slotOf(d, 'Content').children]) old.remove();
    const cal = __variantInstance(sets[page === 'Date Range Picker' ? 'Calendar Range' : 'Appointment Calendar'], 'Size=Large'); fill(slotOf(d, 'Content'), cal); body(cal, m);
    fill(slotOf(d, 'Content'), text('Summary', 'Font/Label/MD', m.summary, 'Color/Text/Subtle'));
    const [clear, confirm] = slotOf(d, 'Actions').children; __setProps(clear, { Label: '消す' }); __setProps(confirm, { Label: '決定', State: m.wait ? 'Disabled' : 'Default' });
    return f;
  };
  for (const canvas of (await figma.getNodeByIdAsync(out.example)).findAll((n) => n.type === 'FRAME' && n.name === 'Canvas')) {
    for (const row of D.rows) {
      const r = fill(canvas, __al('Row', 'HORIZONTAL', 'Dimension/Space/400'));
      for (const column of row) {
        const c = fill(r, __al('Column', 'VERTICAL', 'Dimension/Space/600'));
        for (const f of column) {
          if (f.inline) { const n = __variantInstance(sets['Appointment Calendar'], 'Size=Medium'); c.appendChild(n); body(n, f.inline); continue; }
          const box = fill(c, __al(f.open ? 'Open' : 'Closed', 'VERTICAL', 'Dimension/Space/100')); fill(box, field(f));
          if (f.open) { const p = popup(f.open); if (f.open.menu) box.counterAxisAlignItems = 'MAX'; box.appendChild(p); }
        }
      }
    }
    if (D.phones.length) { const r = __al('Phones', 'HORIZONTAL', 'Dimension/Space/600'); canvas.appendChild(r); for (const m of D.phones) r.appendChild(phone(m)); }
  }
  if (D.parts.length) {
    const sec = __al('Parts', 'VERTICAL', 'Dimension/Space/800'); (await figma.getNodeByIdAsync(out.doc)).appendChild(sec);
    sec.appendChild(__instance(doc, '_Doc/Section Head', null, { Heading: 'Parts', Description: D.partsText }));
    for (const list of D.parts) {
      const row = __al('Items', 'HORIZONTAL', 'Dimension/Space/1000'); sec.appendChild(row);
      for (const [caption, name] of list) { const c = __al(name, 'VERTICAL', 'Dimension/Space/300'); row.appendChild(c); c.appendChild(__instance(doc, '_Doc/Caption', null, { Text: caption })); c.appendChild(sets[name]); }
    }
    out.parts = sec.id;
  }
  return out;
}`;
process.stdout.write(`${PAGE_LIB}\n${DOC}\nconst made = [];\nfor (const [spec, data] of ${JSON.stringify(pages)}) made.push(await dateSections(await buildComponentPage(spec), spec.page, data));\nreturn made;`);
