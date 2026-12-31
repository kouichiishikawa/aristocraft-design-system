// Re-running the scripts of Date Range Picker, Appointment Picker and Date Time Picker must update the existing components in
// place (AGENTS.md, Code Review Rules). Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const print = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = print('date-range-stage.js', 'all'), CHECK = print('date-range-stage.js', 'all', '--check'), DOC = print('date-range-doc-stage.js');
const BEFORE = [['Text Field', print('field-parts-stage.js') , print('text-field-stage.js')], ['Date Picker', print('date-picker-stage.js', 'all')]];
const COUNTS = {
  'Calendar Range Day': 22, 'Calendar Range': 2, 'Picker Footer': 2, 'Date Range Popup': 1, 'Date Range Picker': 42,
  'Time Slot': 7, 'Time Slots': 4, 'Appointment Calendar': 2, 'Appointment Popup': 1, 'Appointment Picker': 42, 'Date Time Picker': 24,
};
const NAMES = Object.keys(COUNTS);

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort(); // the key of a text property may change
const look = (f) => NAMES.map((name) => { const [owner] = owners(f, name); return own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]); });
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const at = (n, path) => path.split('/').reduce((x, name) => x?.children.find((c) => c.name === name), n);
const variantOf = (f, set, name) => owners(f, set)[0].children.find((c) => c.name === name);
const shape = 'Shape=Rounded, Selected=False';

async function built() {
  const f = createFakeFigma();
  await f.seed(['Search', 'Info', 'X', 'Circle Alert', 'Calendar', 'Chevron Left', 'Chevron Right', 'Chevron Down', 'Chevron Up', 'Layers'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium', 'Large']);
  await f.seedSet('Button', [['Default', 'Medium', 'Default'], ['Default', 'Small', 'Default'], ['Default', 'Small', 'Disabled'], ['Primary', 'Small', 'Default'], ['Primary', 'Small', 'Disabled']].map(([v, s, t]) => `Variant=${v}, Size=${s}, ${shape}, State=${t}`), { Label: ['TEXT', ''] });
  await f.seedSet('Spinner', ['Size=Small']);
  const buttons = await f.seedSet('Icon Button', ['Small', 'Medium'].flatMap((size) => ['Default', 'Hovered', 'Disabled'].map((state) => `Variant=Tertiary, Size=${size}, ${shape}, State=${state}`)));
  const [icon] = owners(f, 'Icon');
  for (const c of buttons.children) c.appendChild(Object.assign(icon.children[0].createInstance(), { name: 'Icon' }));
  f.figma.getLocalEffectStylesAsync = async () => [{ id: 'S:Floating', name: 'Elevation/Shadow/Floating' }];
  await f.seedSet('Select', ['Medium', 'Small', 'Large'].flatMap((size) => ['False', 'True'].flatMap((filled) => ['Default', 'Hovered', 'Focused', 'Open', 'Invalid', 'Disabled', 'Read Only'].map((state) => `Size=${size}, Shape=Rounded, Filled=${filled}, State=${state}`))),
    { Value: ['TEXT', ''], Placeholder: ['TEXT', ''], 'Show Label': ['BOOLEAN', true], 'Show Support Text': ['BOOLEAN', true] });
  for (const [page, ...scripts] of BEFORE) { await f.page(page); for (const script of scripts) await f.run(script); }
  await f.run(SCRIPT);
  return f;
}
/** What the pages need besides: the drawer and the list of a Select, both with slots. */
async function withDocs(f) {
  await f.seedDoc();
  const slots = async (page, component, ...names) => { await f.page(page); const c = f.figma.createComponent(); c.name = component; return [c, ...names.map((name) => Object.assign(c.createSlot(), { name }))]; };
  const [sheet, , actions] = await slots('Drawer', 'Side=Bottom, Layout=Narrow', 'Content', 'Actions');
  for (let i = 0; i < 2; i++) actions.appendChild(owners(f, 'Button')[0].children[3].createInstance());
  const drawer = f.figma.combineAsVariants([sheet], f.figma.currentPage); drawer.name = 'Drawer'; drawer.addComponentProperty('Title', 'TEXT', '');
  const item = await f.seedSet('Select Item', ['Selected=False', 'Selected=True'], { Label: ['TEXT', ''] });
  const [, items] = await slots('Select Popup', 'Select Popup', 'Items');
  for (let i = 0; i < 4; i++) items.appendChild(item.children[0].createInstance());
  await f.page('——— Internal ———');
}

test('created once, and a second run changes nothing', async () => {
  const f = await built(), before = look(f), count = nodes(f);
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => (o.type === 'COMPONENT' ? 1 : o.children.length))), Object.values(COUNTS).map((n) => [n]));
  assert.deepEqual((await f.run(CHECK)).changes, []);
  assert.deepEqual((await f.run(SCRIPT)).changes, []);
  assert.deepEqual([look(f), nodes(f)], [before, count]);
});

test('the pages move the components, and each script can run again', async () => {
  const f = await built(), before = look(f);
  await withDocs(f);
  for (let i = 0; i < 2; i++) {
    await f.run(DOC);
    assert.deepEqual(NAMES.map((n) => owners(f, n).length), NAMES.map(() => 1));
    assert.deepEqual((await f.run(SCRIPT)).changes, []);
  }
  assert.deepEqual(look(f).map((nodes) => nodes[0][0]), before.map((nodes) => nodes[0][0]));
});

test('the band: the 13th to the 21st, round at the edges of the week, grey or only a line', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  const paint = (n, what) => n[what].map((p) => names.get(p.boundVariables.color.id)).join(), radius = (n, k) => names.get(n.boundVariables[k]?.id).split('/').at(-1);
  const days = at(variantOf(f, 'Calendar Range', 'Size=Medium'), 'Body/Weeks').children.flatMap((week) => week.children);
  const ranges = days.map((d) => /Range=([^,]+)/.exec(d.main.name)[1]);
  assert.deepEqual(ranges.flatMap((r, i) => (r === 'None' ? [] : [[i - 4, r]])), [[13, 'Start'], [14, 'Middle'], [15, 'Middle'], [16, 'Week End'], [17, 'Week Start'], [18, 'Middle'], [19, 'Middle'], [20, 'Middle'], [21, 'End']]);
  for (const c of owners(f, 'Calendar Range Day')[0].children) {
    const band = at(c, 'Band'), isPreview = c.name.includes('Preview=True'), side = c.name.includes('Large') ? 44 : 40;
    if (c.name.includes('Range=None')) { assert.equal(band, undefined); continue; }
    const half = /Range=(Start|End),/.test(c.name);
    assert.deepEqual([band.width, band.height, band.x], [half ? side / 2 : side, side, c.name.includes('Range=Start') ? side / 2 : 0], c.name);
    assert.deepEqual([paint(band, 'fills'), paint(band, 'strokes')], isPreview ? ['', 'Color/Border/Default'] : ['Color/Background/Neutral/Selected', ''], c.name);
    assert.deepEqual([radius(band, 'topLeftRadius'), radius(band, 'topRightRadius')], [c.name.includes('Week Start') ? 'Full' : 'None', c.name.includes('Week End') ? 'Full' : 'None'], c.name);
  }
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when all are ${place}, with the texts of the instances`, async () => {
  const f = await built(), before = look(f), all = NAMES.map((n) => owners(f, n)[0]);
  const page = await f.page('Usage'), [footer, slot] = [variantOf(f, 'Picker Footer', 'Ready=True').createInstance(), variantOf(f, 'Time Slot', 'Selected=False, State=Default').createInstance()];
  page.appendChild(footer); page.appendChild(slot);
  const [summary, time] = [f.propKey(owners(f, 'Picker Footer')[0], 'Summary'), f.propKey(owners(f, 'Time Slot')[0], 'Time')];
  footer.setProperties({ [summary]: '1月5日〜8日' }); slot.setProperties({ [time]: '9:15' });
  for (const owner of all) { move(f, owner); owner.description = 'Older'; }
  at(variantOf(f, 'Picker Footer', 'Ready=True'), 'Summary/Value').fills = []; all[3].strokes = [];
  const count = nodes(f);
  assert.ok((await f.run(CHECK)).count > 0);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => [o.id, o.name])), all.map((o, i) => [[o.id, NAMES[i]]]));
  assert.deepEqual(look(f), before);
  assert.deepEqual([footer.componentProperties[summary].value, slot.componentProperties[time].value], ['1月5日〜8日', '9:15']);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), before = look(f);
  await f.seedSet('Calendar Range Day (old)', ['A=1'], {});
  owners(f, 'Calendar Range Day')[0].name = 'Calendar Range Day (old)';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual(look(f), before);
});
