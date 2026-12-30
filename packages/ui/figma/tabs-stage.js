// Prints the `use_figma` script that builds or updates the components of the "Tabs" page.
//   node figma/tabs-stage.js tab → use_figma, then tabs → use_figma
//   (run icons-stage.js, focus-ring-stage.js and badge-stage.js first; add --check to see the differences without writing)
// Tab  — size 3 × (4 states + the 2 that a selected one has) = 18. It does not change on hover and cannot be disabled.
// Tabs — size 3 × width 2 = 6. Six Tabs in a row, of which two are hidden. Design: docs/components/tabs.md
import { fieldLib } from './lib/field.js';
import { TAB_STATES, TABS_GRID } from './tabs-grid.js';

// default first: Figma takes the top-left variant as the default. Height, side padding and gap are those of Button
const SIZES = {
  Medium: { height: 'Dimension/Size/1000', px: 40, icon: 'Small', text: 'Font/Label/MD', pad: 'Dimension/Space/400', gap: 'Dimension/Space/150' },
  Small: { height: 'Dimension/Size/800', px: 32, icon: 'Small', text: 'Font/Label/MD', pad: 'Dimension/Space/300', gap: 'Dimension/Space/100' },
  Large: { height: 'Dimension/Size/1200', px: 48, icon: 'Medium', text: 'Font/Label/LG', pad: 'Dimension/Space/500', gap: 'Dimension/Space/200' },
};
const DESCRIPTION = {
  tab: 'Tabsの1つの見出し。単体では使わない。選んだ見出しは、両端が丸い薄い灰色の面で示す。選んだ見出しはホバーで変わらず、使えなくすることもできないので、その組み合わせは無い。アイコン（Show Icon）は、全部の見出しに付けるか、どれにも付けない。件数（Show Count）はBadge。使えない見出しでは、件数の文字も薄くする。',
  tabs: '同じ場所の中身を切り替える見出しの並び。名前は1〜2語の名詞にし、6個までを目安にする。Size Small 32 · Medium 40 · Large 48。WidthはHug（中身に合わせる）とFill（置いた場所の幅いっぱい。見出しは同じ幅）。見出しの数は Show Tab 3〜6 で変え、選ぶ見出しは中のTabのSelectedで1つだけTrueにする。灰色の面の左端を、上の題や下の中身の左端とそろえて置く。中身は部品に入らないので、下に置く。同じ中身の見せ方を選ぶときはSegmented Controlを使い、同じ画面で並べない。実装: <Tabs>',
};

const COMMON = String.raw`
figma.skipInvisibleInstanceChildren = false; // a hidden icon or count must be readable
const SIZES = __SIZES__, STATE = __STATES__, GRID = __GRID__, DESCRIPTION = __DESCRIPTION__;
await figma.loadFontAsync(styles['Font/Label/LG'].fontName);
`;

const TAB = String.raw`
const icon = await loadIcons(['Icon/File Text']), ring = await main('Focus Ring', 'Focus Ring'), badge = await main('Badge', 'Badge');
const G = GRID.tab, LABEL = '概要', FULL = 'Dimension/Radius/Full';
const rows = Object.keys(SIZES).flatMap((size) => ['False', 'True'].map((selected) => ({ size, selected, ...SIZES[size] })));
const items = rows.flatMap((row, r) => STATE.map((state, c) => ({ ...row, state, x: G.pad + c * G.colW, y: G.pad + r * G.rowH, name: 'Size=' + row.size + ', Selected=' + row.selected + ', State=' + state, layers: ['Icon', 'Label', 'Count', ...(state === 'Focused' ? ['Focus Ring'] : [])] })))
  .filter((i) => i.selected === 'False' || ['Default', 'Focused'].includes(i.state));
const ink = (i) => (i.state === 'Disabled' ? 'Disabled' : i.selected === 'True' || i.state === 'Hovered' ? 'Default' : 'Subtle');
// Figma bug (see lib/label-set.js): a Text Style write on one linked label is copied to all of them. So when a label needs a write,
// the property is deleted, the labels are written, and buildField links them all to a new one. Deleting drops the texts that the
// instances set, also those inside Tabs and the instances of it: they are read here and put back at the end.
const set = await findLabelSet({ name: 'Tab', variant: true }), labelKey = set && key(set.componentPropertyDefinitions, 'Label'), saved = [];
const pairs = (name) => name.split(',').map((x) => x.trim()).sort().join(), inked = (t, i) => t.fills.length === 1 && t.fills[0].visible !== false && t.fills[0].boundVariables?.color?.id === v('Color/Text/' + ink(i)).id;
const wrong = (i) => { const c = set.children.find((x) => pairs(x.name) === pairs(i.name)), t = c && layer(c, 'Label'); return t && (t.textStyleId !== styles[i.text].id || !inked(t, i) || t.componentPropertyReferences?.characters !== labelKey); };
const linked = (c) => c.children.find((n) => n.componentPropertyReferences?.characters === labelKey), before = labelKey ? set.children.filter(linked).map((c) => [c, linked(c)]) : [];
let relabel = !!labelKey && items.some(wrong);
if (relabel) {
  const old = set.componentPropertyDefinitions[labelKey].defaultValue;
  for (const c of set.children) for (const inst of await c.getInstancesAsync()) { const x = inst.componentProperties[labelKey]?.value; if (x !== undefined) saved.push({ inst, value: x === old ? LABEL : x }); }
  saved.sort((a, b) => a.inst.id.split(';').length - b.inst.id.split(';').length); // the outer ones first: what sits inside them follows
}
out.tab = await buildField({
  page: 'Tabs', name: 'Tab', x: 0, y: 600, isSet: true, description: DESCRIPTION.tab, items, size: [G.pad * 2 + STATE.length * G.colW, G.pad * 2 + rows.length * G.rowH],
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(i.px, i.px); c.primaryAxisSizingMode = 'AUTO'; c.counterAxisSizingMode = 'FIXED'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    exposed(c, icon(i.icon, 'Icon/File Text', 'Icon', 'Color/Icon/' + ink(i)), 'Icon');
    c.appendChild(text('Label', i.text, LABEL, 'Color/Text/' + ink(i)));
    exposed(c, props(variant(badge, 'Status=Neutral, Emphasis=Subtle, Size=Small').createInstance(), { Label: '3' }), 'Count');
    if (i.state === 'Focused') { // 2px outside the face on every side
      const r = ring.createInstance(); r.name = 'Focus Ring'; c.appendChild(r);
      r.layoutPositioning = 'ABSOLUTE'; r.x = -2; r.y = -2; r.resize(c.width + 4, i.px + 4); r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    }
    return c;
  },
  update: (c, i) => {
    if (relabel) { relabel = false; write(set, 'Label is linked again', () => set.deleteComponentProperty(labelKey)); } // here, because buildField has checked everything by now
    const round = (n) => { bind(n, { topLeftRadius: FULL, topRightRadius: FULL, bottomLeftRadius: FULL, bottomRightRadius: FULL }); put(n, 'cornerSmoothing', 0); };
    bind(c, { height: i.height, paddingTop: 'Dimension/Space/100', paddingBottom: 'Dimension/Space/100', paddingLeft: i.pad, paddingRight: i.pad, itemSpacing: i.gap }); round(c);
    color(c, 'fills', i.selected === 'True' ? 'Color/Background/Neutral/Selected' : undefined);
    for (const s of layer(c, 'Icon').findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION')) color(s, 'fills', 'Color/Icon/' + ink(i));
    if (i.state === 'Disabled') color(layer(c, 'Count').findOne((n) => n.type === 'TEXT'), 'fills', 'Color/Text/Disabled'); // the others keep the color of Badge
    const t = layer(c, 'Label'); put(t, 'textStyleId', styles[i.text].id); color(t, 'fills', 'Color/Text/' + ink(i));
    if (i.state === 'Focused') round(layer(c, 'Focus Ring'));
  },
  links: [['Icon', 'Show Icon', 'visible', false], ['Count', 'Show Count', 'visible', false], ['Label', 'Label', 'characters', LABEL]],
});
if (labelKey && !CHECK && !set.componentPropertyDefinitions[labelKey]) {
  const now = key(set.componentPropertyDefinitions, 'Label');
  for (const [c, t] of before) if (out.extra.includes(c.name)) t.componentPropertyReferences = { ...t.componentPropertyReferences, characters: now }; // variants added by hand
  for (const { inst, value } of saved) if (inst.componentProperties[now].value !== value) inst.setProperties({ [now]: value });
}
return report();`;

const TABS = String.raw`
const tab = await main('Tabs', 'Tab'), G = GRID.tabs, LABEL = ['概要', 'ファイル', 'メンバー', '設定', '履歴', '通知'], NAMES = LABEL.map((_, n) => 'Tab ' + (n + 1));
const items = Object.keys(SIZES).flatMap((size, r) => ['Hug', 'Fill'].map((width, c) => ({ size, width, ...SIZES[size], name: 'Size=' + size + ', Width=' + width, x: G.pad + c * G.colW, y: G.pad + r * G.rowH + (48 - SIZES[size].px) / 2, layers: NAMES })));
out.tabs = await buildField({
  page: 'Tabs', name: 'Tabs', x: 0, y: 0, isSet: true, description: DESCRIPTION.tabs, items, size: [G.pad * 2 + 2 * G.colW, G.pad * 2 + 3 * G.rowH],
  create: (i) => {
    const c = component('HORIZONTAL'); c.resize(G.fill, i.px); c.counterAxisSizingMode = 'AUTO'; c.counterAxisAlignItems = 'CENTER';
    NAMES.forEach((name, n) => { const x = exposed(c, props(variant(tab, 'Size=' + i.size + ', Selected=' + (n === 0 ? 'True' : 'False') + ', State=Default').createInstance(), { Label: LABEL[n] }), name); if (i.width === 'Fill') x.layoutSizingHorizontal = 'FILL'; });
    c.primaryAxisSizingMode = i.width === 'Fill' ? 'FIXED' : 'AUTO';
    return c;
  },
  update: (c, i) => {
    bind(c, { itemSpacing: 'Dimension/Space/100' }); color(c, 'fills', undefined);
    if (i.width === 'Fill' && Math.abs(c.width - G.fill) > 0.5) write(c, 'width', () => { c.resize(G.fill, c.height); c.counterAxisSizingMode = 'AUTO'; }); // resize fixes both axes
  },
  links: [3, 4, 5, 6].map((n) => ['Tab ' + n, 'Show Tab ' + n, 'visible', n < 5]),
});
return report();`;

export const tabsScript = (part, check) => {
  const body = { tab: TAB, tabs: TABS }[part];
  if (!body) throw new Error('usage: node figma/tabs-stage.js tab|tabs [--check]');
  const fill = { SIZES, STATES: TAB_STATES, GRID: TABS_GRID, DESCRIPTION };
  return `${fieldLib(check)}${COMMON}${body}`.replace(/__(SIZES|STATES|GRID|DESCRIPTION)__/g, (_, k) => JSON.stringify(fill[k]));
};
if (process.argv[1]?.endsWith('tabs-stage.js')) process.stdout.write(tabsScript(process.argv[2]));
