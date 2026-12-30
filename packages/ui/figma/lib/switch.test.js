// Re-running the script of Switch must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const run = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const PARTS = run('field-parts-stage.js');
const CASES = [['Switch Control', 'control', []], ['Switch', 'switch', ['Label', 'Show Support Text']]]
  .map(([name, part, props]) => ({ name, props, script: run('switch-stage.js', part), check: run('switch-stage.js', part, '--check') }));
const [CONTROL, SWITCH] = CASES;

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of the Label property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y, n.width, n.height]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const labelOf = (f, inst) => inst.componentProperties[f.propKey(owners(f, SWITCH.name)[0], 'Label')]?.value;
const label = (owner, size) => owner.children.find((c) => c.name.startsWith(`Size=${size}`)).children.find((n) => n.name === 'Text').children.find((n) => n.name === 'Label');

async function built() {
  const f = createFakeFigma();
  f.figma.getLocalEffectStylesAsync = async () => [{ id: 'S:Elevation/Shadow/Rest', name: 'Elevation/Shadow/Rest' }];
  await f.seed(['Icon/Info', 'Icon/Circle Alert'], ['Extra Small', 'Small', 'Medium']);
  await f.run(PARTS);
  for (const k of CASES) await f.run(k.script);
  return f;
}
/** Two settings on a page: one with its own text, one with the text of the component. */
async function used(f) {
  const page = await f.page('Usage'), [set] = owners(f, SWITCH.name), [named, plain] = [set.children[0], set.children[1]].map((c) => c.createInstance());
  page.appendChild(named); page.appendChild(plain);
  named.setProperties({ [f.propKey(set, 'Label')]: '動きを減らす' });
  return () => [named, plain].map((inst) => labelOf(f, inst));
}

test('created once, and a second run changes nothing', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name), before = look(owner);
    assert.deepEqual([more.length, owner.children.length], [0, 24]);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, []);
    assert.deepEqual((await f.run(k.script)).changes, []);
    assert.deepEqual(look(owner), before);
  }
});

test('what was created matches the approved page', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const name = (p) => p.map((x) => names.get(x.boundVariables.color.id)).join();
  const colors = (variant) => { const c = owners(f, CONTROL.name)[0].children.find((n) => n.name === variant); return [name(c.fills), name(c.strokes), name(c.children[0].fills)]; };
  assert.deepEqual(colors('Size=Medium, Checked=Off, State=Default'), ['Background/Neutral/Default/Hovered', '', 'Icon/Static/White']);
  assert.deepEqual(colors('Size=Small, Checked=Off, State=Hovered'), ['Background/Neutral/Default/Pressed', '', 'Icon/Static/White']);
  assert.deepEqual(colors('Size=Medium, Checked=On, State=Default'), ['Background/Brand/Bold', '', 'Icon/Static/White']);
  assert.deepEqual(colors('Size=Medium, Checked=Off, State=Read Only'), ['Background/Neutral/Subtlest', 'Border/Default', 'Icon/Subtlest']);
  assert.deepEqual(colors('Size=Medium, Checked=On, State=Read Only'), ['Background/Neutral/Subtlest', '', 'Icon/Default']);
  assert.deepEqual(['Medium', 'Small'].map((s) => label(owners(f, SWITCH.name)[0], s).style), ['S:Font/Body/MD', 'S:Font/Body/SM']);
});

test('a ring that is too high is put back, 2px outside the track', async () => {
  const f = await built(), [owner] = owners(f, CONTROL.name), rings = () => own(owner).filter((n) => n.name === 'Focus Ring' || n.type === 'INSTANCE').map((n) => [n.y, n.height]);
  assert.deepEqual(rings(), [[-2, 32], [-2, 32], [-2, 28], [-2, 28]]);
  const ring = owner.children.find((c) => c.name.includes('Focused')).children.find((n) => n.name === 'Focus Ring');
  ring.resize(ring.width, 36); // as the first run on the real page left it (2026-12-30)
  assert.ok((await f.run(CONTROL.check)).count > 0);
  await f.run(CONTROL.script);
  assert.deepEqual(rings(), [[-2, 32], [-2, 32], [-2, 28], [-2, 28]]);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), texts = await used(f), before = CASES.map((k) => look(owners(f, k.name)[0]));
  for (const k of CASES) { const [owner] = owners(f, k.name); move(f, owner); owner.children[0].boundVariables = {}; owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(CASES.map((k) => look(owners(f, k.name)[0])), before);
  assert.deepEqual(CASES.map((k) => owners(f, k.name).map((n) => n.name)), CASES.map((k) => [k.name]));
  assert.deepEqual(texts(), ['動きを減らす', '音を出す']);
});

for (const [what, edit] of Object.entries({
  'the style of a label': (owner) => { label(owner, 'Medium').style = 'S:Font/Label/MD'; },
  'the color of a label': (owner) => { label(owner, 'Small').fills = []; },
  'the link of a label': (owner) => { label(owner, 'Small').componentPropertyReferences = {}; },
})) test(`each size keeps its Text Style, and the texts stay, when ${what} was edited`, async () => {
  const f = await built(), texts = await used(f), [owner] = owners(f, SWITCH.name), before = look(owner);
  edit(owner);
  const wrong = look(owner);
  assert.ok((await f.run(SWITCH.check)).count > 0);
  assert.deepEqual(look(owner), wrong, '--check writes nothing');
  await f.run(SWITCH.script);
  assert.deepEqual(look(owner), before);
  assert.deepEqual(texts(), ['動きを減らす', '音を出す']);
  assert.deepEqual((await f.run(SWITCH.check)).changes, []);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f, SWITCH.name);
  label(owner, 'Medium').style = 'S:Font/Label/MD';
  const before = look(owner);
  f.figma.createComponent().name = `${SWITCH.name} (old)`;
  await assert.rejects(f.run(SWITCH.script), /more than one candidate/);
  assert.deepEqual(look(owner), before);
});
