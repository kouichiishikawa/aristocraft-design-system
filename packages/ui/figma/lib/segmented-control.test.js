// Re-running the script of Segmented Control must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../segmented-control-stage.js', import.meta.url)), ...args], { encoding: 'utf8' });
const CASES = [['Segmented Control Item', 'item', 84, ['Label', 'Show Icon']], ['Segmented Control', 'control', 36, ['Show Item 3', 'Show Item 4']]]
  .map(([name, part, count, props]) => ({ name, count, props, script: stage(part), check: stage(part, '--check') }));
const [ITEM, CONTROL] = CASES;

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of the Label property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const labelOf = (f, inst) => inst.componentProperties[f.propKey(owners(f, ITEM.name)[0], 'Label')]?.value;
const texts = (f, inst) => inst.children.map((n) => labelOf(f, n));
const label = (owner, size) => owner.children.find((c) => c.name.startsWith(`Size=${size}`) && c.name.includes('Content=Label')).children.find((n) => n.name === 'Label');

async function built() {
  const f = createFakeFigma();
  f.figma.getLocalEffectStylesAsync = async () => [{ id: 'S:Elevation/Shadow/Rest', name: 'Elevation/Shadow/Rest' }];
  await f.seed(['Sun', 'Moon', 'Monitor', 'List'].map((n) => `Icon/${n}`), ['Small', 'Medium']);
  for (const k of CASES) await f.run(k.script);
  // The real one also returns the instances inside instances (measured in the file, 2026-12-28: 280 of 280, 136 of them inside).
  Object.getPrototypeOf(owners(f, ITEM.name)[0]).getInstancesAsync = async function () { return f.figma.all.filter((n) => n.type === 'INSTANCE' && n.main === this && !n.removed); };
  return f;
}
/** A control on a page, with the text of its second item changed. */
async function used(f) {
  const page = await f.page('Usage'), inst = owners(f, CONTROL.name)[0].children[1].createInstance(), alone = owners(f, ITEM.name)[0].children[0].createInstance();
  page.appendChild(inst); page.appendChild(alone);
  inst.children[1].setProperties({ [f.propKey(owners(f, ITEM.name)[0], 'Label')]: 'ライト' }); // the default of the set, but not of this item
  inst.children[2].setProperties({ [f.propKey(owners(f, ITEM.name)[0], 'Label')]: '名前順' });
  return { inst, alone };
}

test('created once, and a second run changes nothing', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name), before = look(owner);
    assert.deepEqual([more.length, owner.children.length], [0, k.count]);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, []);
    assert.deepEqual((await f.run(k.script)).changes, []);
    assert.deepEqual(look(owner), before);
  }
  assert.deepEqual(['Small', 'Medium', 'Large'].map((s) => label(owners(f, ITEM.name)[0], s).style), ['S:Font/Label/MD', 'S:Font/Label/MD', 'S:Font/Label/LG']);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), { inst } = await used(f), before = CASES.map((k) => look(owners(f, k.name)[0]));
  for (const k of CASES) { const [owner] = owners(f, k.name); move(f, owner); owner.children[0].fills = [{}, {}]; owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(CASES.map((k) => look(owners(f, k.name)[0])), before);
  assert.deepEqual(CASES.map((k) => owners(f, k.name).map((n) => n.name)), CASES.map((k) => [k.name]));
  assert.deepEqual(texts(f, inst), ['ライト', 'ライト', '名前順', '項目4']);
});

for (const [what, edit] of Object.entries({
  'the style of a label': (f, owner) => { label(owner, 'Medium').style = 'S:Font/Body/MD'; },
  'the color of a label': (f, owner) => { label(owner, 'Large').fills = []; },
  'the link of a label': (f, owner) => { label(owner, 'Small').componentPropertyReferences = {}; },
})) test(`each size keeps its Text Style, and the texts stay, when ${what} was edited`, async () => {
  const f = await built(), { inst, alone } = await used(f), [owner] = owners(f, ITEM.name), before = look(owner), main = owners(f, CONTROL.name)[0].children[0];
  edit(f, owner);
  const wrong = look(owner);
  assert.ok((await f.run(ITEM.check)).count > 0);
  assert.deepEqual(look(owner), wrong, '--check writes nothing');
  await f.run(ITEM.script);
  assert.deepEqual(look(owner), before);
  assert.deepEqual([texts(f, inst), texts(f, main), labelOf(f, alone)], [['ライト', 'ライト', '名前順', '項目4'], ['ライト', 'ダーク', '自動', '項目4'], 'ライト']);
  assert.deepEqual((await f.run(ITEM.check)).changes, []);
});

test('a variant added by hand keeps its link and its style', async () => {
  const f = await built(), [owner] = owners(f, ITEM.name), extra = f.figma.createComponent(), t = f.figma.createText();
  extra.name = owner.children[0].name.replace('State=Default', 'State=Custom'); t.name = 'Label'; t.style = 'S:Font/Body/SM';
  extra.appendChild(t); owner.appendChild(extra); t.refs = { characters: f.propKey(owner, 'Label') };
  label(owner, 'Medium').style = 'S:Font/Body/MD';
  await f.run(ITEM.script);
  assert.deepEqual([t.refs.characters, t.style], [f.propKey(owner, 'Label'), 'S:Font/Body/SM']);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f, ITEM.name);
  label(owner, 'Medium').style = 'S:Font/Body/MD';
  const before = look(owner);
  f.figma.createComponent().name = `${ITEM.name} (old)`;
  await assert.rejects(f.run(ITEM.script), /more than one candidate/);
  assert.deepEqual(look(owner), before);
});
