// Re-running the script of Toast must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = stage('toast-stage.js'), CHECK = stage('toast-stage.js', '--check');

const owners = (f) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === 'Toast');
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built() {
  const f = createFakeFigma();
  await f.seed(['Icon/Circle Check', 'Icon/Circle Alert', 'Icon/X'], ['Small', 'Medium']);
  await f.seedSet('Spinner', ['Size=Medium']);
  await f.seedSet('Button', ['Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default'], { Label: ['TEXT', 'Button'] });
  const close = await f.seedSet('Icon Button', ['Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default']);
  const icon = f.figma.root.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon').children[0].createInstance(); icon.name = 'Icon'; close.children[0].appendChild(icon);
  await f.page('Toast');
  await f.run(SCRIPT);
  return f;
}

test('created once, and what was created matches the approved page', async () => {
  const f = await built(), [owner, ...more] = owners(f);
  assert.deepEqual([more.length, owner.children.length], [0, 8]);
  assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), ['Description', 'Message', 'Show Action', 'Title']);
  assert.deepEqual((await f.run(CHECK)).changes, []);
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  const layers = (name) => own(owner.children.find((n) => n.name === name)).map((n) => n.name).slice(1);
  assert.deepEqual(layers('Type=Default, Described=False'), ['Words', 'Message', 'End', 'Action', 'Close']);
  assert.deepEqual(layers('Type=Loading, Described=True'), ['Icon Area', 'Icon', 'Words', 'Title Area', 'Title', 'Description']);
  // --check compares with the same script, so a value the script forgets would pass it. These are from the approved page.
  const bound = (c, ...keys) => keys.map((k) => names.get(c.boundVariables[k]?.id));
  for (const c of owner.children) assert.deepEqual(bound(c, 'minHeight', 'topLeftRadius', 'paddingTop', 'paddingLeft', 'paddingRight', 'itemSpacing'), ['Dimension/Size/1200', 'Dimension/Radius/400', 'Dimension/Space/200', 'Dimension/Space/400', c.name.startsWith('Type=Loading') ? 'Dimension/Space/400' : 'Dimension/Space/200', 'Dimension/Space/300'], c.name);
  for (const c of owner.children) assert.deepEqual([c.fills, c.strokes].map(([p]) => names.get(p.boundVariables.color.id)), ['Elevation/Surface/Overlay', 'Color/Border/Subtle'], c.name);
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place when it is ${place}`, async () => {
  const f = await built(), page = await f.page('Usage'), [owner] = owners(f), main = owner.children.at(-1), inst = main.createInstance();
  page.appendChild(inst);
  const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => ['TEXT', 'BOOLEAN'].includes(d.type)).map(([key, d]) => [key, d.type === 'TEXT' ? 'Edited' : !d.defaultValue]);
  inst.setProperties(Object.fromEntries(edits));
  const before = look(owner);
  move(f, owner); owner.children[0].setBoundVariable('minHeight', null); owner.description = 'Older';
  const count = nodes(f);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(owners(f).map((n) => [n.id, n.name]), [[owner.id, 'Toast']]);
  assert.notEqual(owner.description, 'Older');
  assert.deepEqual(look(owner), before);
  assert.equal(inst.main, main);
  assert.deepEqual(edits.map(([key]) => [key, inst.componentProperties[key].value]), edits);
  assert.deepEqual((await f.run(CHECK)).changes, []);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f), before = look(owner);
  f.figma.createComponent().name = 'Toast (old)';
  owner.description = 'Older';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual([look(owner), owner.description], [before, 'Older']);
});
