// Re-running Spinner, Icon and Button must keep the original sets and put the default of the code first (AGENTS.md, Code Review
// Rules): Figma takes the variant at the top left as the default.  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const CASES = [
  { name: 'Icon', page: 'Icons', script: stage('icons-stage.js', 'wrapper'), count: 6, first: 'Size=Large' },
  { name: 'Spinner', page: 'Spinner', script: stage('spinner-stage.js'), count: 6, first: 'Size=Large' },
  { name: 'Button', page: 'Button', script: stage('button-stage.js'), first: 'Variant=Default, Size=Medium, Shape=Rounded, Selected=False, State=Default' },
];
const owners = (f, name) => f.figma.root.findAll((n) => n.type === 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const topLeft = (set) => [...set.children].sort((a, b) => a.y - b.y || a.x - b.x)[0].name;
const places = (set) => set.children.map((c) => [c.id, c.name, c.x, c.y]);

async function built() {
  const f = createFakeFigma();
  await f.page('Icons');
  for (const n of ['Arrow Right', 'Plus', 'Loader Circle', 'Star']) f.figma.createComponent().name = `Icon/${n}`;
  await f.page('Focus Ring'); f.figma.createComponent().name = 'Focus Ring';
  for (const k of CASES) await f.run(k.script);
  return f;
}

test('the default of the code is at the top left', async () => {
  const f = await built();
  for (const k of CASES) {
    const [set, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, topLeft(set)], [0, k.first]);
    if (k.count) assert.equal(set.children.length, k.count);
  }
});

for (const [place, move] of Object.entries({
  'where it was': () => {},
  'inside the document frame': (f, set) => { const frame = f.figma.createFrame(); set.parent.appendChild(frame); frame.appendChild(set); },
  'renamed "(old)"': (f, set) => { set.name += ' (old)'; },
})) test(`the original is updated when it is ${place}`, async () => {
  const f = await built(), usage = await f.page('Usage');
  for (const k of CASES) {
    const [set] = owners(f, k.name), before = places(set), used = set.children[0].createInstance(), label = f.propKey(set, 'Label');
    usage.appendChild(used);
    if (label) used.setProperties({ [label]: 'Saving' });
    move(f, set);
    set.children.forEach((c, i) => { c.x = 2000 - i * 100; c.y = 24; }); // the order before the change of the default
    const count = f.figma.all.filter((n) => n.type === 'COMPONENT').length;
    await f.run(k.script);
    assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[set.id, k.name]]);
    assert.deepEqual(places(set), before);
    assert.equal(topLeft(set), k.first);
    assert.equal(f.figma.all.filter((n) => n.type === 'COMPONENT').length, count, 'no component was created');
    assert.equal(used.main.parent, set);
    if (label) assert.equal(used.componentProperties[f.propKey(set, 'Label')].value, 'Saving');
  }
});

test('button-stage.js --pill-insets gives only the pills slots, keeps ids and overrides, and a second run changes nothing', async () => {
  const f = await built(), [set] = owners(f, 'Button'), script = stage('button-stage.js', '--pill-insets');
  const tree = () => set.children.map((c) => [c.id, c.name, c.boundVariables, c.children.map((n) => [n.name, n.visible, n.refs, n.type === 'FRAME' && [n.boundVariables, n.primaryAxisAlignItems, n.children.map((k) => [k.id, k.name, k.visible])]])]);
  const want = structuredClone(tree()), count = f.figma.all.length, slots = (c) => c.children.filter((n) => n.type === 'FRAME');
  assert.ok(set.children.every((c) => slots(c).length === (c.name.includes('Shape=Pill') ? 2 : 0)));
  assert.deepEqual(await f.run(script), { variants: 105, slots: 0, rebound: 0, id: set.id });
  assert.deepEqual([tree(), f.figma.all.length], [want, count]);
  // The set as it was before the slots.
  for (const c of set.children) for (const slot of slots(c)) {
    const [icon] = slot.children, refs = slot.refs ?? {}, shown = slot.visible;
    c.insertChild(c.children.indexOf(slot), icon); icon.visible = shown; icon.componentPropertyReferences = refs; slot.remove();
    for (const k of ['paddingLeft', 'paddingRight']) c.setBoundVariable(k, { id: 'VariableID:Dimension/Space/100' });
  }
  const used = set.children.find((c) => c.name === 'Variant=Primary, Size=Medium, Shape=Pill, Selected=False, State=Default').createInstance();
  (await f.page('Usage')).appendChild(used);
  used.setProperties({ [f.propKey(set, 'Label')]: 'Saving', [f.propKey(set, 'Icon After')]: true });
  assert.deepEqual(await f.run(script), { variants: 105, slots: 210, rebound: 210, id: set.id });
  assert.deepEqual(tree(), want);
  assert.deepEqual(used.children.map((n) => [n.name, n.visible, n.characters]), [['Icon Before Slot', false, undefined], ['Label', true, 'Saving'], ['Icon After Slot', true, undefined]]);
});

test('a missing variant is added to the original Spinner', async () => {
  const f = await built(), k = CASES[1], [set] = owners(f, k.name), kept = set.children.slice(1).map((c) => c.id);
  set.children[0].remove();
  await f.run(k.script);
  assert.deepEqual([owners(f, k.name).length, set.children.length, topLeft(set)], [1, 6, k.first]);
  assert.deepEqual(set.children.slice(0, 5).map((c) => c.id), kept);
});

test('two sets renamed "(old)" stop the script', async () => {
  const f = await built(), [set] = owners(f, 'Spinner');
  set.name = 'Spinner (old)';
  const c = f.figma.createComponent(); c.name = 'Size=Large';
  f.figma.combineAsVariants([c], set.parent).name = 'Spinner (old)';
  await assert.rejects(f.run(CASES[1].script), /more than one candidate/);
});
