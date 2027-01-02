// Re-running a generator must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs the real output of tag-stage.js and badge-stage.js against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const TAG = stage('tag-stage.js'), BADGE = stage('badge-stage.js'), RADIUS = stage('badge-stage.js', '--radius');
const GLYPHS = ['Icon/Tag', 'Icon/X', 'Icon/Clock', 'Icon/Circle Check', 'Icon/Triangle Alert', 'Icon/Circle Alert', 'Icon/Info'];

const CASES = [
  { name: 'Tag', script: TAG, page: 'Tag', count: 78, variant: 'Color=Blue, Size=Small, State=Hovered', props: ['Label', 'Icon Before', 'Remove'] },
  { name: 'Badge', script: BADGE, page: 'Badge', count: 20, variant: 'Status=Error, Emphasis=Bold, Size=Small', props: ['Label', 'Icon Before'] },
  { name: 'Badge Count', script: BADGE, page: 'Badge', count: 1, variant: null, props: ['Label'] },
];

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const variants = (owner) => (owner.type === 'COMPONENT_SET' ? owner.children : [owner]);
/** Everything that must survive a re-run: ids of the component, variants, layers and properties. */
const deep = (n) => n.children.flatMap((k) => [k, ...(k.type === 'FRAME' ? k.children : [])]); // with the layers inside the slots
const ids = (owner) => [owner.id, ...Object.keys(owner.componentPropertyDefinitions), ...variants(owner).flatMap((c) => [c.id, ...deep(c).map((n) => n.id)])];
/** How it looks, without ids. */
const look = (owner) => variants(owner).map((c) => [c.name.replace(/ \(old\)$/, ''), c.x, c.y, c.boundVariables, c.fills, c.cornerSmoothing, deep(c).map((n) => [n.name, n.type, n.visible, n.style, n.characters, n.fills, Object.keys(n.refs ?? {})])]);

const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length; // instances also stand for mirrored layers

async function built(script) {
  const f = createFakeFigma();
  await f.seed(GLYPHS, ['Extra Small', 'Small', 'Medium']);
  const out = await f.run(script);
  return { f, out };
}
async function used(f, owner, k) {
  const page = await f.page('Usage'), main = k.variant ? owner.children.find((c) => c.name === k.variant) : owner;
  const inst = main.createInstance(), untouched = main.createInstance(); page.appendChild(inst); page.appendChild(untouched);
  const set = (name, value) => inst.setProperties({ [f.propKey(owner, name)]: value });
  set('Label', 'Edited');
  if (k.props.includes('Icon Before')) {
    set('Icon Before', true);
    const icon = deep(inst).find((n) => n.name === 'Icon Before'), key = Object.keys(icon.componentProperties)[0];
    icon.setProperties({ [key]: f.figma.root.findOne((n) => n.name === 'Icon/Info').id });
  }
  return { inst, untouched, main };
}
const seen = (inst) => deep(inst).map((n) => [n.name, n.visible, n.characters, n.type === 'INSTANCE' && Object.values(n.componentProperties).map((p) => p.value)]);

for (const k of CASES) {
  test(`${k.name}: created when nothing exists`, async () => {
    const { f, out } = await built(k.script);
    const [owner, ...more] = owners(f, k.name), result = out.find((o) => o.id === owner.id);
    assert.equal(more.length, 0);
    assert.equal(variants(owner).length, k.count);
    assert.deepEqual([result.existing, result.added, result.relabeled], [false, k.count, false]);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]), k.props);
    assert.equal(owner.parent.name, k.page);
  });

  const PLACES = {
    'on the page': () => {},
    'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
    'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
    'renamed "(old)" inside a retired frame': (f, owner) => { const frame = f.figma.createFrame(); frame.name = `${k.page} (old)`; owner.parent.appendChild(frame); frame.appendChild(owner); owner.name += ' (old)'; },
    'on another page': async (f, owner) => (await f.page('Archive')).appendChild(owner),
  };
  for (const [place, move] of Object.entries(PLACES)) test(`${k.name}: updated in place when it is ${place}`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), { inst, untouched, main } = await used(f, owner, k);
    await move(f, owner);
    const before = { ids: ids(owner), look: look(owner), seen: seen(inst), plain: seen(untouched), parent: owner.parent, nodes: nodes(f) };
    const out = await f.run(k.script);
    assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[owner.id, k.name]]);
    assert.deepEqual(ids(owner), before.ids);
    assert.deepEqual(look(owner), before.look);
    assert.equal(owner.parent, before.parent);
    assert.equal(inst.main, main);
    assert.deepEqual(seen(inst), before.seen);
    assert.deepEqual(seen(untouched), before.plain);
    assert.equal(nodes(f), before.nodes, 'no node was created');
    assert.deepEqual(out.map((o) => [o.existing, o.added, o.relabeled]), out.map(() => [true, 0, false]));
  });

  test(`${k.name}: two candidates stop the script before anything is written`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), copy = f.figma.createComponent();
    copy.name = `${k.name} (old)`;
    const before = [ids(owner), look(owner)], pages = f.figma.root.children.length;
    await assert.rejects(f.run(k.script), /more than one candidate/);
    assert.deepEqual([ids(owner), look(owner)], before);
    assert.equal(copy.name, `${k.name} (old)`);
    assert.equal(f.figma.root.children.length, pages);
  });

  test(`${k.name}: an edited component gets the values of the spec back, and keeps ids and overrides`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), { inst } = await used(f, owner, k), want = look(owner), before = [ids(owner), seen(inst)];
    for (const c of variants(owner)) { c.setBoundVariable('topLeftRadius', { id: 'VariableID:Dimension/Radius/200' }); c.fills = []; }
    await f.run(k.script);
    assert.deepEqual(look(owner), want);
    assert.deepEqual([ids(owner), seen(inst)], before);
  });

  test(`${k.name}: a new default text reaches the instances that did not change it`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), { inst, untouched } = await used(f, owner, k), before = ids(owner);
    owner.editComponentProperty(f.propKey(owner, 'Label'), { defaultValue: 'Older' });
    await f.run(k.script);
    const label = (i) => i.children.find((n) => n.name === 'Label').characters;
    assert.deepEqual([label(inst), label(untouched)], ['Edited', k.name === 'Badge Count' ? '3' : k.name]);
    assert.deepEqual(ids(owner), before);
  });
}

for (const k of CASES.filter((c) => c.variant)) {
  test(`${k.name}: a missing variant is added, and one outside the spec is kept under the grid`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), { inst, main } = await used(f, owner, k), want = look(owner);
    const gone = owner.children.at(-1), extra = owner.children[1], shown = seen(inst);
    extra.name = extra.name.replace(/=[^,]*/, '=Custom');
    gone.remove();
    const kept = owner.children.map((c) => c.id), height = owner.height;
    const out = (await f.run(k.script)).find((o) => o.id === owner.id);
    assert.deepEqual([out.added, out.extra, out.relabeled], [2, [extra.name], true]);
    assert.deepEqual(owner.children.slice(0, kept.length).map((c) => c.id), kept);
    assert.equal(owner.children.length, k.count + 1);
    const sorted = (list) => list.map((x) => JSON.stringify(x)).sort();
    assert.deepEqual(sorted(look(owner).filter(([name]) => name !== extra.name)), sorted(want));
    assert.ok(extra.y > Math.max(...owner.children.filter((c) => c !== extra).map((c) => c.y)) && owner.height > height);
    assert.equal(inst.main, main);
    assert.deepEqual(seen(inst), shown);
    assert.equal(extra.children.find((n) => n.name === 'Label').refs.characters, f.propKey(owner, 'Label'));
  });

  test(`${k.name}: variants are matched whatever the order of their properties`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), before = [ids(owner), look(owner)];
    for (const c of owner.children) c.name = c.name.split(', ').reverse().join(', ');
    owner.kids.reverse();
    await f.run(k.script);
    owner.kids.reverse();
    assert.deepEqual([ids(owner), look(owner)], before);
  });

  test(`${k.name}: other variant properties, or two equal variants, stop the script`, async () => {
    const { f } = await built(k.script);
    const [owner] = owners(f, k.name), [a, b] = owner.children, name = a.name;
    a.name = `${name}, Tone=Loud`;
    await assert.rejects(f.run(k.script), /variant properties differ/);
    a.name = b.name;
    await assert.rejects(f.run(k.script), /two variants/);
  });
}

test('Tag: a set from before the slots gets them, and keeps ids and overrides', async () => {
  const { f } = await built(TAG);
  const [owner] = owners(f, 'Tag'), want = look(owner), layers = () => owner.children.map((c) => deep(c).filter((n) => n.type !== 'FRAME').map((n) => n.id));
  for (const c of owner.children) for (const slot of c.children.filter((n) => n.type === 'FRAME')) {
    const [icon] = slot.children, refs = slot.componentPropertyReferences;
    c.insertChild(c.children.indexOf(slot), icon); icon.componentPropertyReferences = refs; slot.remove();
    c.setBoundVariable('paddingLeft', { id: 'VariableID:Dimension/Space/200' });
  }
  const k = CASES[0], { inst, untouched } = await used(f, owner, k), before = layers(), flat = (i) => seen(i).filter(([, , , x]) => x);
  const shown = flat(inst), plain = flat(untouched);
  await f.run(TAG);
  assert.deepEqual(layers(), before);
  assert.deepEqual(look(owner), want);
  assert.deepEqual(want[0][6].map(([name]) => name), ['Icon Before Slot', 'Icon Before', 'Label', 'Remove Slot', 'Remove']);
  const both = (i) => deep(i).filter((n) => n.type === 'FRAME').map((n) => n.visible);
  assert.deepEqual([both(inst), both(untouched)], [[true, false], [false, false]]);
  // The glyph that the instance chose stays. What is shown is now up to the slot.
  assert.deepEqual(flat(inst).map(([n, , , x]) => [n, x]), shown.map(([n, , , x]) => [n, x]));
  assert.deepEqual(flat(untouched).map(([n, , , x]) => [n, x]), plain.map(([n, , , x]) => [n, x]));
});

test('Tag: each size keeps its Text Style when a label has to be written', async () => {
  const { f } = await built(TAG);
  const [owner] = owners(f, 'Tag'), k = CASES[0], { inst } = await used(f, owner, k), want = look(owner), before = seen(inst);
  owner.children[0].children.find((n) => n.name === 'Label').style = 'S:Font/Body/MD';
  const [out] = await f.run(TAG);
  assert.deepEqual([out.relabeled, look(owner), seen(inst)], [true, want, before]);
});

test('Badge: when one of the two components is ambiguous, the other is not written either', async () => {
  const { f } = await built(BADGE);
  const [set] = owners(f, 'Badge'), copy = f.figma.createComponent();
  copy.name = 'Badge Count';
  set.name = 'Badge (old)';
  await assert.rejects(f.run(BADGE), /Badge Count: more than one candidate/);
  assert.equal(set.name, 'Badge (old)');
});

test('badge-stage.js --radius finds a set renamed "(old)" and changes only its corners', async () => {
  const { f } = await built(BADGE);
  const [set] = owners(f, 'Badge'), [count] = owners(f, 'Badge Count'), want = [look(set), look(count)], before = ids(set);
  for (const c of set.children) c.setBoundVariable('topLeftRadius', { id: 'VariableID:Dimension/Radius/200' });
  set.name = 'Badge (old)';
  const out = await f.run(RADIUS);
  assert.deepEqual(out, { rebound: 20, id: set.id, name: 'Badge (old)' });
  assert.deepEqual([look(set), look(count)], want);
  assert.deepEqual(ids(set), before);
  f.figma.createComponent().name = 'Badge';
  await assert.rejects(f.run(RADIUS), /more than one candidate/);
});

// Each script on its own: the ones that make the parts did not run first, so the parts still have their "(old)" names.
for (const [what, script, names] of [['Tag', TAG, ['Tag']], ['Badge', BADGE, ['Badge', 'Badge Count']]]) {
  const components = (f) => f.figma.root.findAll((n) => /^COMPONENT/.test(n.type) && n.parent.type !== 'COMPONENT_SET');
  test(`${what}: updated on its own when every component it uses is renamed "(old)"`, async () => {
    const { f } = await built(script), list = names.map((n) => owners(f, n)[0]), before = list.map((o) => [ids(o), look(o)]), count = nodes(f);
    for (const n of components(f)) n.name += ' (old)';
    for (const o of list) for (const c of variants(o)) c.fills = [];
    await f.run(script);
    assert.deepEqual(list.map((o) => [ids(o), look(o)]), before);
    assert.deepEqual([names.map((n) => owners(f, n).map((o) => o.name)), nodes(f)], [names.map((n) => [n]), count]);
  });
  for (const part of ['Icon', ...(what === 'Tag' ? ['Icon/X', 'Focus Ring'] : ['Icon/Info'])]) test(`${what}: two retired components called ${part} stop the script before anything is written`, async () => {
    const { f } = await built(script), [owner] = owners(f, what), [used] = owners(f, part), twin = used.type === 'COMPONENT_SET' ? f.figma.combineAsVariants([f.figma.createComponent()], used.parent) : f.figma.createComponent();
    used.name += ' (old)'; twin.name = `${part} (old) (old)`; used.parent.appendChild(twin);
    owner.name += ' (old)'; for (const c of owner.children) c.fills = [];
    const before = look(owner), count = nodes(f);
    await assert.rejects(f.run(script), (e) => e.message.startsWith(`${part}: more than one candidate`));
    assert.deepEqual([look(owner), nodes(f), owner.name], [before, count, `${what} (old)`]);
  });
}
