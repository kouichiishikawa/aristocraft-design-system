// Re-running the scripts of Select must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const FIRST = [stage('field-parts-stage.js'), stage('checkbox-stage.js', 'control')];
const CASES = [
  { name: 'Select Item', stage: 'item', count: 48, props: ['Description', 'Label', 'Show Description', 'Show Icon'] },
  { name: 'Select Group Label', stage: 'label', count: 3, props: ['Label'] },
  { name: 'Select Popup', stage: 'popup', count: 3, props: ['Show Scroll Down', 'Show Scroll Up', 'Slot'] }, // Figma itself names the slot after its layer, Items
  { name: 'Select', stage: 'select', count: 84, props: ['Placeholder', 'Show Icon', 'Show Label', 'Show Support Text', 'Value'] },
].map((k) => ({ ...k, script: stage('select-stage.js', k.stage), check: stage('select-stage.js', k.stage, '--check') }));

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built() {
  const f = createFakeFigma();
  await f.seed(['Info', 'Circle Alert', 'Check', 'Minus', 'X', 'Layers', 'Chevron Down', 'Chevron Up'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium']);
  for (const script of FIRST) await f.run(script);
  await f.page('Select');
  for (const k of CASES) await f.run(k.script);
  return f;
}

test('created once, and what was created matches the approved page', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, owner.children.length], [0, k.count], k.name);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
  // --check compares with the same script, so a color the script forgets would pass it.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const name = (paints) => paints.map((x) => names.get(x.boundVariables.color.id)).join();
  const item = (variant) => {
    const c = owners(f, 'Select Item')[0].children.find((n) => n.name === variant);
    return [name(c.fills), name(c.findOne((n) => n.name === 'Label').fills), !!c.findOne((n) => n.name === 'Check')];
  };
  assert.deepEqual(item('Size=Medium, Multiple=False, Selected=True, State=Default'), ['', 'Text/Default', true]); // only the check
  assert.deepEqual(item('Size=Medium, Multiple=False, Selected=False, State=Highlighted'), ['Background/Neutral/Subtle/Hovered', 'Text/Default', false]);
  assert.deepEqual(item('Size=Small, Multiple=True, Selected=True, State=Disabled'), ['', 'Text/Disabled', false]);
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), page = await f.page('Usage');
  const placed = CASES.map((k) => {
    const [owner] = owners(f, k.name), main = owner.type === 'COMPONENT' ? owner : owner.children.at(-1), inst = main.createInstance();
    page.appendChild(inst);
    const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => d.type !== 'SLOT').map(([key, d]) => [key, d.type === 'TEXT' ? 'Edited' : !d.defaultValue]);
    inst.setProperties(Object.fromEntries(edits));
    return { owner, inst, edits, main, before: look(owner) };
  });
  for (const { owner } of placed) { move(f, owner); if (owner.type === 'COMPONENT_SET') owner.children[0].setBoundVariable('width', null); owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  CASES.forEach((k, i) => {
    const { owner, inst, edits, main, before } = placed[i];
    assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[owner.id, k.name]]);
    assert.notEqual(owner.description, 'Older');
    assert.deepEqual(look(owner), before, k.name);
    assert.equal(inst.main, main);
    assert.deepEqual(edits.map(([key]) => [key, inst.componentProperties[key].value]), edits, k.name);
  });
  for (const k of CASES) assert.deepEqual((await f.run(k.check)).changes, [], k.name);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), k = CASES[0], [owner] = owners(f, k.name), before = look(owner);
  f.figma.createComponent().name = `${k.name} (old)`;
  owner.description = 'Older';
  await assert.rejects(f.run(k.script), /more than one candidate/);
  assert.deepEqual([look(owner), owner.description], [before, 'Older']);
});

test('a set made before Focused gets the missing variants, and the instances stay as they are', async () => {
  const f = await built(), k = CASES[0], [owner] = owners(f, k.name), page = await f.page('Usage');
  const rest = owner.children.filter((c) => !c.name.endsWith('State=Focused')), before = rest.map((c) => c.id), inst = rest.at(-1).createInstance();
  page.appendChild(inst);
  const label = Object.keys(owner.componentPropertyDefinitions).find((x) => x.startsWith('Label'));
  inst.setProperties({ [label]: 'Edited' });
  for (const c of owner.children.filter((x) => x.name.endsWith('State=Focused'))) c.remove();
  await assert.rejects(f.run(k.check), /variant missing/); // --check writes nothing
  assert.equal(owner.children.length, 36);
  await f.run(k.script);
  assert.deepEqual([owner.children.length, owner.children.slice(0, 36).map((c) => c.id)], [48, before]);
  assert.equal(inst.componentProperties[label].value, 'Edited');
  assert.deepEqual((await f.run(k.check)).changes, []);
  rest[0].remove(); owner.children.find((c) => c.name.endsWith('State=Focused')).remove(); // something else is missing too: stop, add nothing
  await assert.rejects(f.run(k.script), /variant missing/);
  assert.equal(owner.children.length, 46);
});
