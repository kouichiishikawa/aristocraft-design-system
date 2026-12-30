// Re-running the scripts of Menu must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const FIRST = [stage('divider-stage.js')];
const CASES = [
  { name: 'Menu Item', stage: 'item', count: 60, props: ['Checked', 'Description', 'Label', 'Shortcut', 'Show Description', 'Show Icon', 'Show Shortcut'] },
  { name: 'Menu Group Label', stage: 'label', count: 3, props: ['Label'] },
  { name: 'Menu Divider', stage: 'divider', count: 3, props: [] },
  { name: 'Menu', stage: 'menu', count: 3, props: ['Items'] },
].map((k) => ({ ...k, script: stage('menu-stage.js', k.stage), check: stage('menu-stage.js', k.stage, '--check') }));

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built(scripts = CASES.map((k) => k.script)) {
  const f = createFakeFigma();
  await f.seed(['Copy', 'Check', 'Chevron Right'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium']);
  await f.page('Divider');
  for (const script of FIRST) await f.run(script);
  await f.page('Menu');
  for (const script of scripts) await f.run(script);
  return f;
}

test('created once, and what was created matches the approved page', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, owner.children.length], [0, k.count], k.name);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).filter((x) => !['Size', 'Type', 'State'].includes(x)).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
  // --check compares with the same script, so a color the script forgets would pass it.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const name = (paints) => paints.map((x) => names.get(x.boundVariables.color.id)).join();
  const item = (type, state) => {
    const c = owners(f, 'Menu Item')[0].children.find((n) => n.name === `Size=Medium, Type=${type}, State=${state}`);
    return [name(c.fills), name(c.strokes), name(c.findOne((n) => n.name === 'Label').fills)];
  };
  const GROUND = 'Background/Neutral/Subtle/Hovered';
  assert.deepEqual(item('Danger', 'Default'), ['', '', 'Text/Status/Error']);
  assert.deepEqual(item('Danger', 'Highlighted'), [GROUND, '', 'Text/Status/Error/Bold']);
  assert.deepEqual(item('Default', 'Focused'), [GROUND, 'Border/Focused', 'Text/Default']);
  assert.deepEqual(item('Check', 'Disabled Focused'), [GROUND, 'Border/Focused', 'Text/Disabled']);
});

test('`all` makes the same as the four stages one by one', async () => {
  const f = await built([stage('menu-stage.js', 'all')]);
  for (const k of CASES) {
    assert.equal(owners(f, k.name)[0].children.length, k.count);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), page = await f.page('Usage');
  const placed = CASES.map((k) => {
    const [owner] = owners(f, k.name), main = owner.children.at(-1), inst = main.createInstance();
    page.appendChild(inst);
    const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => ['TEXT', 'BOOLEAN'].includes(d.type)).map(([key, d]) => [key, d.type === 'TEXT' ? 'Edited' : !d.defaultValue]);
    inst.setProperties(Object.fromEntries(edits));
    return { owner, inst, edits, main, before: look(owner) };
  });
  for (const { owner } of placed) { move(f, owner); owner.children[0].setBoundVariable('width', null); owner.description = 'Older'; }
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
