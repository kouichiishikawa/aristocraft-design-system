// Re-running the script of Table must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const FIRST = [stage('badge-stage.js'), stage('field-parts-stage.js'), stage('checkbox-stage.js', 'control')];
const STAGES = ['head', 'cell', 'row', 'bar', 'record', 'empty', 'table'], SCRIPTS = STAGES.map((s) => stage('table-stage.js', s)), CHECKS = STAGES.map((s) => stage('table-stage.js', s, '--check'));
const VARIANTS = { 'Table Header Cell': 16, 'Table Cell': 11, 'Table Row': 4, 'Table Selection Bar': 0, 'Table Stacked Header': 0, 'Table Field': 2, 'Table Record': 2, 'Table Empty': 0, Table: 2 }, NAMES = Object.keys(VARIANTS);

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of a text property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (f) => NAMES.map((name) => { const [owner] = owners(f, name); return own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]); });
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const layer = (variant, name) => own(variant).find((n) => n.name === name);
const variantOf = (f, set, name) => owners(f, set)[0].children.find((c) => c.name === name);
const runAll = async (f, scripts = SCRIPTS) => { const out = []; for (const s of scripts) out.push(...(await f.run(s)).changes); return out; };

async function built() {
  const f = createFakeFigma(), styles = await f.figma.getLocalTextStylesAsync(), label = styles.find((x) => x.name === 'Font/Label/MD');
  f.figma.getLocalTextStylesAsync = async () => [...styles, { ...label, id: `${label.id} Underlined`, name: `${label.name} Underlined` }]; // only the real file has it (link-stage.js)
  await f.seed(['Info', 'Circle Alert', 'Clock', 'Circle Check', 'Triangle Alert', 'Circle X', 'Check', 'Minus', 'X', 'Plus', 'Star', 'Heart', 'Trash 2', 'Pencil', 'Search', 'Arrow Right', 'Arrow Up', 'Arrow Down', 'Chevron Down', 'Chevron Right', 'Chevrons Up Down', 'Ellipsis', 'Layers'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium', 'Large']);
  await f.page('Badge');
  for (const script of FIRST) await f.run(script);
  // Stand-ins for the two buttons: only the variants and the icons that the script asks for.
  const icon = owners(f, 'Icon')[0].children.find((c) => c.name === 'Size=Small');
  for (const [set, looks, head, name, props] of [['Button', ['Default', 'Tertiary'], 'Size=Small, Shape=Rounded', 'Icon After', { Label: ['TEXT', 'Button'], 'Icon After': ['BOOLEAN', false] }], ['Icon Button', ['Tertiary'], 'Size=Small, Shape=Rounded', 'Icon', {}]]) {
    const owner = await f.seedSet(set, looks.map((l) => `Variant=${l}, ${head}, Selected=False, State=Default`), props);
    for (const c of owner.children) c.appendChild(Object.assign(icon.createInstance(), { name }));
  }
  await f.seedSet('Divider', ['Orientation=Horizontal', 'Orientation=Vertical']);
  await f.page('Table');
  await runAll(f);
  return f;
}
/** The components on a page, with texts of their own. */
async function used(f) {
  const page = await f.page('Usage');
  const placed = [['Table Header Cell', 'Align=End, Sort=Descending, State=Default', { Label: '売上' }], ['Table Cell', 'Type=Title, Align=Start, State=Default', { Value: '冬の旅' }], ['Table Cell', 'Type=Text, Align=End, State=Default', { Value: '980' }], ['Table Record', 'Selected=False', { Title: '冬の旅' }]].map(([set, variant, texts]) => {
    const inst = variantOf(f, set, variant).createInstance(); page.appendChild(inst);
    inst.setProperties(Object.fromEntries(Object.entries(texts).map(([k, x]) => [f.propKey(owners(f, set)[0], k), x])));
    return [set, inst, Object.keys(texts)[0]];
  });
  return () => placed.map(([set, inst, prop]) => inst.componentProperties[f.propKey(owners(f, set)[0], prop)].value);
}
const TEXTS = ['売上', '冬の旅', '980', '冬の旅'];

test('created once, and a second run changes nothing', async () => {
  const f = await built(), before = look(f), count = nodes(f);
  assert.deepEqual(NAMES.map((n) => owners(f, n).length), NAMES.map(() => 1));
  assert.deepEqual(NAMES.map((n) => [n, owners(f, n)[0].type === 'COMPONENT_SET' ? owners(f, n)[0].children.length : 0]), Object.entries(VARIANTS));
  assert.deepEqual(await runAll(f, CHECKS), []);
  assert.deepEqual(await runAll(f), []);
  assert.deepEqual([look(f), nodes(f)], [before, count]);
});

test('the colors and sizes are those of the approved page', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  // --check compares with the same script, so a value the script forgets would pass it.
  const paint = (n, what = 'fills') => n[what].map((p) => names.get(p.boundVariables.color.id)).join(), bound = (n, ...keys) => keys.map((k) => names.get(n.boundVariables[k]?.id));
  for (const c of owners(f, 'Table Header Cell')[0].children) {
    const strong = /(Asc|Desc)ending|Hovered/.test(c.name);
    assert.deepEqual([paint(layer(c, 'Label')), layer(c, 'Label').style, ...bound(c, 'paddingLeft', 'paddingRight')], [`Color/Text/${strong ? 'Default' : 'Subtle'}`, 'S:Font/Label/MD', 'Dimension/Space/300', 'Dimension/Space/300'], c.name);
    assert.equal(!!layer(c, 'Sort Icon'), !c.name.includes('Sort=Off'), c.name);
  }
  assert.deepEqual(owners(f, 'Table Cell')[0].children.filter((c) => layer(c, 'Value')).map((c) => layer(c, 'Value').style.replace('S:Font/', '')).sort(), ['Body/SM', 'Body/SM', 'Label/MD', 'Label/MD', 'Label/MD', 'Label/MD', 'Label/MD Underlined']);
  for (const set of ['Table Row', 'Table Record']) for (const c of owners(f, set)[0].children) assert.equal(paint(c), c.name.includes('Selected=True') ? 'Color/Background/Neutral/Subtlest' : '', c.name);
  for (const c of owners(f, 'Table')[0].children) assert.deepEqual([paint(c), paint(c, 'strokes'), ...bound(c, 'topLeftRadius', 'strokeTopWeight')], ['', 'Color/Border/Subtle', 'Dimension/Radius/600', 'Border/Width/Default'], c.name);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when all are ${place}`, async () => {
  const f = await built(), texts = await used(f), before = look(f), all = NAMES.map((n) => owners(f, n)[0]);
  await f.figma.setCurrentPageAsync(all[0].parent);
  for (const owner of all) { move(f, owner); owner.description = 'Older'; }
  variantOf(f, 'Table Header Cell', 'Align=Start, Sort=Off, State=Default').setBoundVariable('paddingLeft', null); variantOf(f, 'Table', 'Layout=Rows').strokes = [];
  const count = nodes(f);
  await runAll(f);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => [o.id, o.name])), all.map((o, i) => [[o.id, NAMES[i]]]));
  assert.ok(all.every((o) => o.description !== 'Older'));
  assert.deepEqual(look(f), before);
  assert.deepEqual(texts(), TEXTS);
});

for (const [what, edit] of Object.entries({
  'the style of a title': (f) => { layer(variantOf(f, 'Table Cell', 'Type=Title, Align=Start, State=Default'), 'Value').style = 'S:Font/Body/SM'; },
  'the color of a header': (f) => { layer(variantOf(f, 'Table Header Cell', 'Align=End, Sort=Descending, State=Default'), 'Label').fills = []; },
  'the link of a value': (f) => { layer(variantOf(f, 'Table Cell', 'Type=Text, Align=End, State=Default'), 'Value').componentPropertyReferences = {}; },
})) test(`the texts of the instances stay when ${what} was edited`, async () => {
  const f = await built(), texts = await used(f), before = look(f);
  edit(f);
  const wrong = look(f);
  assert.ok((await runAll(f, CHECKS)).length > 0);
  assert.deepEqual(look(f), wrong, '--check writes nothing');
  await runAll(f);
  assert.deepEqual(look(f), before);
  assert.deepEqual(texts(), TEXTS);
});

test('rows and cells added by hand to the slots stay', async () => {
  const f = await built(), row = variantOf(f, 'Table Row', 'Type=Body, Selected=False'), slots = [layer(variantOf(f, 'Table', 'Layout=Rows'), 'Rows'), layer(row, 'Cells')];
  slots[0].appendChild(row.createInstance()); slots[1].appendChild(variantOf(f, 'Table Cell', 'Type=Text, Align=Start, State=Default').createInstance());
  await runAll(f);
  assert.deepEqual(slots.map((s) => s.children.length), [5, 4]);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), before = look(f);
  await f.seedSet('Table Cell (old)', ['A=1'], {});
  owners(f, 'Table Cell')[0].name = 'Table Cell (old)';
  await assert.rejects(f.run(SCRIPTS[1]), /more than one candidate/);
  assert.deepEqual(look(f), before);
});
