// Re-running the scripts of Avatar must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { edge, markAt } from '../avatar-spec.js';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const MARKS = ['Initials', 'Show Count', 'Show Icon', 'Show Icon Badge', 'Show Image', 'Show Initials', 'Show Status', 'Stacked', 'Wide Count'];
const CASES = [
  { name: 'Avatar Photo', args: ['avatar-stage.js', 'photo'], count: 5, props: [] },
  { name: 'Avatar Status', args: ['avatar-stage.js', 'status'], count: 16, props: [] },
  { name: 'Avatar Icon Badge', args: ['avatar-stage.js', 'badge'], count: 4, props: [] },
  { name: 'Avatar', args: ['avatar-stage.js', 'avatar'], count: 156, props: MARKS },
  { name: 'Avatar Group', args: ['avatar-group-stage.js'], count: 4, props: ['Avatars', 'Show Overflow'] },
].map((k) => ({ ...k, script: stage(...k.args), check: stage(...k.args, '--check') }));

const owners = (f, name) => f.figma.root.findAll((n) => n.type === 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built() {
  const f = createFakeFigma();
  await f.seed(['User', 'Check'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium', 'Large', 'Extra Large', 'Extra Extra Large']);
  await f.page('Badge');
  const count = f.figma.createComponent(); count.name = 'Badge Count'; count.addComponentProperty('Label', 'TEXT', '120');
  await f.page('Avatar'); await f.page('Avatar Group');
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
  // --check compares with the same script, so a number the script gets wrong would pass it. These are from the approved page.
  const at = (variant, layer) => { const n = owners(f, 'Avatar')[0].children.find((c) => c.name === variant).children.find((c) => c.name === layer); return [n.x, n.y].map((x) => Math.round(x * 100) / 100); };
  assert.deepEqual(at('Color=Neutral, Size=Medium, Shape=Circle', 'Status'), [28.14, 28.14]);
  assert.deepEqual(at('Color=Neutral, Size=Medium, Shape=Circle', 'Count'), [24.14, -4.14]);
  assert.deepEqual(at('Color=Violet, Size=Extra Small, Shape=Rounded', 'Status'), [18.83, 18.83]);
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  const status = (variant, layer) => owners(f, 'Avatar Status')[0].children.find((c) => c.name === variant).findOne((n) => n.name === layer);
  assert.equal(names.get(status('Size=Medium, Status=Away', 'Dot').boundVariables.width.id), 'Dimension/Size/300');
  assert.equal(names.get(status('Size=Medium, Status=Away', 'Moon').fills[0].boundVariables.color.id), 'Color/Border/Status/Warning');
});

test('a mark is centered on the edge at 45 degrees', () => {
  assert.equal(edge(40, 20), 20 + 20 * Math.SQRT1_2);
  assert.equal(edge(40, 0), 40); // a sharp corner is itself the point
  assert.ok(Math.abs(markAt('Extra Small', 'Rounded') - 22.83) < 0.01);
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
    const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => d.type !== 'SLOT').map(([key, d]) => [key, d.type === 'TEXT' ? '陽' : !d.defaultValue]);
    inst.setProperties(Object.fromEntries(edits));
    return { owner, inst, edits, main, before: look(owner) };
  });
  for (const { owner } of placed) { move(f, owner); owner.children[0].setBoundVariable('width', null); owner.description = 'Older'; }
  placed[4].owner.children[0].setBoundVariable('itemSpacing', null);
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
  const f = await built(), k = CASES[3], [owner] = owners(f, k.name), before = look(owner);
  f.figma.createComponent().name = `${k.name} (old)`;
  owner.description = 'Older';
  await assert.rejects(f.run(k.script), /more than one candidate/);
  assert.deepEqual([look(owner), owner.description], [before, 'Older']);
});
