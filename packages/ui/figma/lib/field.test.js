// Re-running a generator must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs the real output of the field scripts against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const FILES = ['field-parts-stage.js', 'text-field-stage.js', 'text-area-stage.js'];
const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPTS = FILES.map((f) => stage(f)), CHECKS = FILES.map((f) => stage(f, '--check'));
const CASES = [
  { name: 'Field Label', script: 0, count: 1, props: ['Label', 'Required'] },
  { name: 'Support Text', script: 0, count: 2, variant: 'State=Invalid', props: ['Count', 'Show Count', 'Text'] },
  { name: 'Text Field', script: 1, count: 72, variant: 'Size=Large, Shape=Pill, Filled=True, State=Invalid', props: ['After', 'Before', 'Clear Button', 'Placeholder', 'Show After', 'Show Before', 'Show Label', 'Show Support Text', 'Value'] },
  { name: 'Text Area', script: 2, count: 24, variant: 'Shape=Pill, Filled=True, State=Focused', props: ['Bottom', 'Min 3 Rows', 'Placeholder', 'Show Bottom', 'Show Label', 'Show Support Text', 'Show Top', 'Top', 'Value'] },
];

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const ids = (owner) => [...Object.keys(owner.componentPropertyDefinitions), ...own(owner).map((n) => n.id)];
/** How it looks, without the name and place of the component itself. */
const look = (owner) => own(owner).map((n) => [n === owner || n.name, n.type, n.boundVariables, n.fills, n.strokes, n.cornerSmoothing, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const at = (n, path) => path.split('/').reduce((x, name) => x.children.find((c) => c.name === name), n);

async function built() {
  const f = createFakeFigma(), rest = 'Selected=False, State=Default';
  await f.seed(['Icon/Search', 'Icon/Info', 'Icon/X', 'Icon/Circle Alert', 'Icon/Plus'], ['Small', 'Medium']);
  await f.seedSet('Tag', ['Color=Neutral, Size=Medium, State=Default'], { Label: ['TEXT', 'Tag'], Remove: ['BOOLEAN', false] });
  await f.seedSet('Button', ['Rounded', 'Pill'].map((s) => `Variant=Primary, Size=Small, Shape=${s}, ${rest}`), { Label: ['TEXT', 'Button'] });
  const buttons = await f.seedSet('Icon Button', ['Rounded', 'Circle'].map((s) => `Variant=Tertiary, Size=Small, Shape=${s}, ${rest}`));
  const icon = f.figma.root.findOne((n) => n.name === 'Icon').children[0];
  for (const c of buttons.children) { const i = icon.createInstance(); i.name = 'Icon'; c.appendChild(i); }
  const out = [];
  for (const s of SCRIPTS) out.push(await f.run(s));
  return { f, out };
}

test('created when nothing exists, and what was created matches the spec', async () => {
  const { f, out } = await built();
  assert.deepEqual(out.map((o) => o.created), [true, true, true]);
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.equal(more.length, 0);
    assert.equal(k.variant ? owner.children.length : 1, k.count);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
  }
  for (const s of CHECKS) assert.deepEqual((await f.run(s)).changes, []);
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const k of CASES) for (const [place, move] of Object.entries(PLACES)) test(`${k.name}: updated in place when it is ${place}`, async () => {
  const { f } = await built(), [owner] = owners(f, k.name), main = k.variant ? owner.children.find((c) => c.name === k.variant) : owner;
  const page = await f.page('Usage'), inst = main.createInstance(), defs = Object.entries(owner.componentPropertyDefinitions);
  const edits = defs.filter(([, d]) => d.type !== 'SLOT').map(([key, d]) => [key, d.type === 'TEXT' ? 'Edited' : !d.defaultValue]);
  page.appendChild(inst); inst.setProperties(Object.fromEntries(edits));
  const before = [ids(owner), look(owner)];
  move(f, owner);
  const parent = owner.parent, nodes = f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
  // Somebody changed the box and a default: both come back.
  if (k.variant?.includes('Shape')) { at(main, 'Field').setBoundVariable('topLeftRadius', { id: 'VariableID:Dimension/Radius/200' }); at(main, 'Field').strokes = []; }
  owner.editComponentProperty(defs.find(([, d]) => d.type === 'TEXT')[0], { defaultValue: 'Older' });
  await f.run(SCRIPTS[k.script]);
  assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[owner.id, k.name]]);
  assert.deepEqual([ids(owner), look(owner)], before);
  assert.equal(owner.parent, parent);
  assert.equal(inst.main, main);
  assert.deepEqual(edits.map(([key]) => [key, inst.componentProperties[key].value]), edits);
  assert.equal(f.figma.all.filter((n) => n.type !== 'INSTANCE').length, nodes, 'no node was created');
});

const BROKEN = {
  'two candidates': [/more than one candidate/, (f) => { f.figma.createComponent().name = 'Text Field (old)'; }],
  'a missing variant': [/variant missing/, (f, owner) => owner.children.at(-1).remove()],
  'a renamed layer': [/layer missing or renamed/, (f, owner) => { at(owner.children[5], 'Field').name = 'Box'; }],
  'two equal variants': [/two variants/, (f, owner) => { owner.children[0].name = owner.children[1].name; }],
  'other variant properties': [/variant properties differ/, (f, owner) => { owner.children[0].name += ', Tone=Loud'; }],
};
for (const [what, [message, spoil]] of Object.entries(BROKEN)) test(`${what} stops the script before anything is written`, async () => {
  const { f } = await built(), [owner] = owners(f, 'Text Field');
  spoil(f, owner); owner.description = 'Older';
  const before = [ids(owner), look(owner)];
  await assert.rejects(f.run(SCRIPTS[1]), message);
  assert.deepEqual([ids(owner), look(owner), owner.description], [...before, 'Older']);
});

test('--check lists the differences and writes nothing', async () => {
  const { f } = await built(), [owner] = owners(f, 'Text Field');
  at(owner.children[1], 'Field').fills = []; owner.description = 'Older';
  const before = [ids(owner), look(owner)], out = await f.run(CHECKS[1]);
  assert.deepEqual(out.changes.map((x) => x.split(': ').slice(-1)[0].split(' ')[0]), ['fills', 'description']);
  assert.ok(out.changes[0].startsWith(`${owner.children[1].name} / Field: `));
  assert.deepEqual([ids(owner), look(owner), owner.description], [...before, 'Older']);
});

test('an extra variant made by hand is kept', async () => {
  const { f } = await built(), [owner] = owners(f, 'Text Area'), extra = f.figma.createComponent();
  extra.name = 'Shape=Square, Filled=True, State=Default'; owner.appendChild(extra);
  const out = await f.run(SCRIPTS[2]);
  assert.deepEqual([out.extra, extra.parent, out.count], [[extra.name], owner, 0]);
});

// The page of Text Field also holds Field Label and Support Text, so it has to find them by their "(old)" names too.
const DOC = stage('text-field-doc-stage.js');
const PAGE_PARTS = ['Text Field', 'Field Label', 'Support Text'];
for (const suffix of ['', ' (old)']) test(`the page is laid out with the same components when their names end in "${suffix}"`, async () => {
  const { f } = await built(), owned = PAGE_PARTS.map((n) => owners(f, n)[0]);
  for (const n of f.figma.root.findAll((x) => /^COMPONENT/.test(x.type) && x.parent.type !== 'COMPONENT_SET')) n.name += suffix;
  await f.seedDoc();
  const { doc } = await f.run(DOC), frame = await f.figma.getNodeByIdAsync(doc);
  assert.deepEqual(own(frame).filter((n) => /^COMPONENT/.test(n.type) && n.parent.type !== 'COMPONENT_SET').map((n) => n.id).sort(), owned.map((n) => n.id).sort());
  for (const [i, n] of PAGE_PARTS.entries()) assert.deepEqual(owners(f, n).map((x) => x.id), [owned[i].id]);
});

test('two retired parts of one name stop the page before anything is written', async () => {
  const { f } = await built(), [part] = owners(f, 'Support Text'), twin = f.figma.createComponent(), nodes = () => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
  await f.seedDoc(); part.name += ' (old)'; twin.name = 'Support Text (old) (old)'; part.parent.appendChild(twin);
  const count = nodes();
  await assert.rejects(f.run(DOC), /Support Text: more than one candidate/);
  assert.equal(nodes(), count);
});
