// Re-running the script of Tabs must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const BADGE = stage('badge-stage.js');
const CASES = [['Tab', 'tab', 18, ['Label', 'Show Count', 'Show Icon']], ['Tabs', 'tabs', 6, [3, 4, 5, 6].map((n) => `Show Tab ${n}`)]]
  .map(([name, part, count, props]) => ({ name, count, props, script: stage('tabs-stage.js', part), check: stage('tabs-stage.js', part, '--check') }));
const [TAB, TABS] = CASES;

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of the Label property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const labelOf = (f, inst) => inst.componentProperties[f.propKey(owners(f, TAB.name)[0], 'Label')]?.value;
const texts = (f, inst) => inst.children.map((n) => labelOf(f, n));
const variantOf = (owner, name) => owner.children.find((c) => c.name === name);
const label = (owner, size) => variantOf(owner, `Size=${size}, Selected=False, State=Default`).children.find((n) => n.name === 'Label');

async function built() {
  const f = createFakeFigma();
  await f.seed(['File Text', 'Clock', 'Circle Check', 'Triangle Alert', 'Circle Alert', 'Info'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium']);
  await f.page('Badge');
  await f.run(BADGE);
  await f.page('Tabs');
  // The script sets skipInvisibleInstanceChildren to false, and the real one then also returns the text of a hidden count.
  Object.defineProperty(Object.getPrototypeOf(owners(f, 'Badge')[0].children[0].createInstance()), 'children', { get() { return this.layers(); } });
  for (const k of CASES) await f.run(k.script);
  // The real one also returns the instances inside instances (see segmented-control.test.js).
  Object.getPrototypeOf(owners(f, TAB.name)[0]).getInstancesAsync = async function () { return f.figma.all.filter((n) => n.type === 'INSTANCE' && n.main === this && !n.removed); };
  return f;
}
/** A row on a page, with the text of its third tab changed. */
async function used(f) {
  const page = await f.page('Usage'), inst = owners(f, TABS.name)[0].children[0].createInstance();
  page.appendChild(inst);
  inst.children[2].setProperties({ [f.propKey(owners(f, TAB.name)[0], 'Label')]: '参加者' });
  return inst;
}
const ROW = ['概要', 'ファイル', '参加者', '設定', '履歴', '通知'];

test('created once, and a second run changes nothing', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name), before = look(owner);
    assert.deepEqual([more.length, owner.children.length], [0, k.count]);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).filter((x) => !['Size', 'Selected', 'State', 'Width'].includes(x)).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, []);
    assert.deepEqual((await f.run(k.script)).changes, []);
    assert.deepEqual(look(owner), before);
  }
  assert.deepEqual(['Small', 'Medium', 'Large'].map((s) => label(owners(f, TAB.name)[0], s).style), ['S:Font/Label/MD', 'S:Font/Label/MD', 'S:Font/Label/LG']);
});

test('the colors are those of the approved page', async () => {
  const f = await built(), [owner] = owners(f, TAB.name);
  // --check compares with the same script, so a color the script forgets would pass it.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const name = (paints) => paints.map((x) => names.get(x.boundVariables.color.id)).join();
  const colors = (selected, state) => {
    const c = variantOf(owner, `Size=Medium, Selected=${selected}, State=${state}`);
    return [name(c.fills), name(c.children.find((n) => n.name === 'Label').fills)];
  };
  assert.deepEqual(colors('True', 'Default'), ['Background/Neutral/Selected', 'Text/Default']);
  assert.deepEqual(colors('False', 'Default'), ['', 'Text/Subtle']);
  assert.deepEqual(colors('False', 'Hovered'), ['', 'Text/Default']);
  assert.deepEqual(colors('False', 'Disabled'), ['', 'Text/Disabled']);
  const count = variantOf(owner, 'Size=Medium, Selected=False, State=Disabled').children.find((n) => n.name === 'Count').findOne((n) => n.type === 'TEXT');
  assert.equal(name(count.fills), 'Text/Disabled');
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), inst = await used(f), before = CASES.map((k) => look(owners(f, k.name)[0]));
  for (const k of CASES) { const [owner] = owners(f, k.name); move(f, owner); owner.children[0].fills = [{}, {}]; owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(CASES.map((k) => look(owners(f, k.name)[0])), before);
  assert.deepEqual(CASES.map((k) => owners(f, k.name).map((n) => n.name)), CASES.map((k) => [k.name]));
  assert.deepEqual(texts(f, inst), ROW);
});

for (const [what, edit] of Object.entries({
  'the style of a label': (f, owner) => { label(owner, 'Medium').style = 'S:Font/Body/MD'; },
  'the color of a label': (f, owner) => { label(owner, 'Large').fills = []; },
  'the link of a label': (f, owner) => { label(owner, 'Small').componentPropertyReferences = {}; },
})) test(`each size keeps its Text Style, and the texts stay, when ${what} was edited`, async () => {
  const f = await built(), inst = await used(f), [owner] = owners(f, TAB.name), before = look(owner), main = owners(f, TABS.name)[0].children[0];
  edit(f, owner);
  const wrong = look(owner);
  assert.ok((await f.run(TAB.check)).count > 0);
  assert.deepEqual(look(owner), wrong, '--check writes nothing');
  await f.run(TAB.script);
  assert.deepEqual(look(owner), before);
  assert.deepEqual([texts(f, inst), texts(f, main)], [ROW, ROW.with(2, 'メンバー')]);
  assert.deepEqual((await f.run(TAB.check)).changes, []);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f, TAB.name);
  label(owner, 'Medium').style = 'S:Font/Body/MD';
  const before = look(owner);
  f.figma.createComponent().name = `${TAB.name} (old)`;
  await assert.rejects(f.run(TAB.script), /more than one candidate/);
  assert.deepEqual(look(owner), before);
});
