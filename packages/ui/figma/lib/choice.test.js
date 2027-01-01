// Re-running the scripts of Checkbox and Radio must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const PARTS = stage('field-parts-stage.js');
const CASES = ['Checkbox', 'Radio'].flatMap((kind) => ['control', 'option', 'group'].map((name) => {
  const file = `${kind.toLowerCase()}-stage.js`, star = kind === 'Checkbox' && name === 'option';
  return {
    name: kind + { control: ' Control', option: '', group: ' Group' }[name],
    count: name === 'group' ? 8 : kind === 'Checkbox' ? 42 : 28,
    props: { control: [], option: ['Label', ...(star ? ['Required'] : []), 'Show Support Text'], group: ['Options', 'Show Support Text'] }[name],
    script: stage(file, name), check: stage(file, name, '--check'),
  };
}));

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built() {
  const f = createFakeFigma();
  await f.seed(['Icon/Info', 'Icon/Circle Alert', 'Icon/Check', 'Icon/Minus', 'Icon/X'], ['Extra Small', 'Small', 'Medium']);
  await f.run(PARTS);
  for (const k of CASES) await f.run(k.script);
  return f;
}

test('created once, and what was created matches the spec', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, owner.children.length], [0, k.count], k.name);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
  // --check compares with the same script, so a color the script forgets would pass it. These come from the approved page.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const colors = (kind, variant) => {
    const c = owners(f, `${kind} Control`)[0].children.find((n) => n.name === variant), name = (p) => p.map((x) => names.get(x.boundVariables.color.id)).join();
    return [name(c.fills), name(c.strokes), ...c.children.filter((n) => n.name === 'Error Ring').map((n) => name(n.strokes))];
  };
  for (const kind of ['Checkbox', 'Radio']) {
    assert.deepEqual(colors(kind, 'Size=Medium, Checked=Off, State=Default'), ['', 'Border/Default']);
    assert.deepEqual(colors(kind, 'Size=Small, Checked=Off, State=Invalid'), ['', 'Border/Status/Error']);
    assert.deepEqual(colors(kind, 'Size=Medium, Checked=On, State=Default'), ['Background/Brand/Bold', '']);
    assert.deepEqual(colors(kind, 'Size=Small, Checked=On, State=Invalid'), ['Background/Brand/Bold', '', 'Border/Status/Error']);
    assert.deepEqual(colors(kind, 'Size=Medium, Checked=On, State=Read Only'), ['Background/Neutral/Subtlest', '']);
    assert.deepEqual(colors(kind, 'Size=Medium, Checked=Off, State=Read Only'), ['Background/Neutral/Subtlest', 'Border/Default']);
    // The ring has the corner of what it goes around: smoothed around a box, a plain arc around a circle.
    const rings = owners(f, `${kind} Control`)[0].children.flatMap((c) => c.children.filter((n) => n.name === 'Focus Ring'));
    assert.ok(rings.length > 0);
    assert.ok(rings.every((r) => (r.cornerSmoothing ?? 0) === (kind === 'Checkbox' ? 0.6 : 0)), kind);
  }
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), page = await f.page('Usage');
  const placed = CASES.map((k) => {
    const [owner] = owners(f, k.name), inst = owner.children.at(-1).createInstance();
    page.appendChild(inst);
    const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => d.type !== 'SLOT').map(([key, d]) => [key, d.type === 'TEXT' ? 'Edited' : !d.defaultValue]);
    inst.setProperties(Object.fromEntries(edits));
    return { owner, inst, edits, main: inst.main, before: look(owner) };
  });
  for (const { owner } of placed) { move(f, owner); owner.children[0].strokes = []; owner.description = 'Older'; }
  // The frames of the first place are new; nothing else may be.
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
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), k = CASES[0], [owner] = owners(f, k.name), before = look(owner);
  f.figma.createComponent().name = `${k.name} (old)`;
  owner.description = 'Older';
  await assert.rejects(f.run(k.script), /more than one candidate/);
  assert.deepEqual([look(owner), owner.description], [before, 'Older']);
});

// Each script on its own: the ones that make the parts did not run first, so the parts still have their "(old)" names.
const components = (f) => f.figma.root.findAll((n) => /^COMPONENT/.test(n.type) && n.parent.type !== 'COMPONENT_SET');
for (const k of CASES) test(`${k.name} is updated on its own when every component it uses is renamed "(old)"`, async () => {
  const f = await built(), [owner] = owners(f, k.name), before = look(owner), count = nodes(f);
  for (const n of components(f)) n.name += ' (old)';
  owner.children[0].setBoundVariable('width', null); owner.description = 'Older';
  await f.run(k.script);
  assert.deepEqual([owners(f, k.name).map((n) => n.id), look(owner), nodes(f)], [[owner.id], before, count]);
});

// The labels of both sizes share one property, and a Text Style write on a linked text is copied to all of them (lib/label-set.js).
for (const k of CASES.filter((c) => c.props.includes('Label'))) for (const [what, edit] of Object.entries({
  'the style of a label': (t) => { t.style = 'S:Font/Body/LG'; },
  'the color of a label': (t) => { t.fills = []; },
  'the link of a label': (t) => { t.componentPropertyReferences = {}; },
})) test(`${k.name}: each size keeps its Text Style, and the texts stay, when ${what} was edited`, async () => {
  const f = await built(), [owner] = owners(f, k.name), [group] = owners(f, `${k.name} Group`), page = await f.page('Usage');
  // The real one also returns the instances inside instances (see segmented-control.test.js).
  Object.getPrototypeOf(owner).getInstancesAsync = async function () { return f.figma.all.filter((n) => n.type === 'INSTANCE' && n.main === this && !n.removed); };
  const label = (c) => c.findOne((n) => n.name === 'Label'), valueOf = (i) => i.componentProperties[f.propKey(owner, 'Label')].value, options = (g) => g.children.find((n) => n.name === 'Options').children.map(valueOf);
  const [alone, plain, placed] = [owner.children[0], owner.children.at(-1), group.children[0]].map((c) => { const i = c.createInstance(); page.appendChild(i); return i; });
  alone.setProperties({ [f.propKey(owner, 'Label')]: '変えた文字' });
  placed.children.find((n) => n.name === 'Options').children[1].setProperties({ [f.propKey(owner, 'Label')]: '使う側で変えた文字' });
  // The key of the Label property changes, so links are compared by name.
  const shape = () => look(owner).map((row) => row.map((x) => (x?.characters ? { ...x, characters: x.characters.split('#')[0] } : x))), texts = () => [valueOf(alone), valueOf(plain), options(placed), options(group.children[0])];
  const before = [shape(), texts()];
  assert.equal(before[1][2][1], '使う側で変えた文字');
  edit(label(owner.children[0]));
  await f.run(k.script);
  assert.deepEqual([shape(), texts()], before);
  const styles = (size) => [...new Set(owner.children.filter((c) => c.name.startsWith(`Size=${size}`)).map((c) => label(c).style))];
  assert.deepEqual([styles('Medium'), styles('Small')], [['S:Font/Body/MD'], ['S:Font/Body/SM']]);
  assert.deepEqual((await f.run(k.check)).changes, []);
});

// The pages: the "(old)" parts are found, and a guess stops the script before the page is made.
for (const kind of ['Checkbox', 'Radio']) {
  const DOC = stage(`${kind.toLowerCase()}-doc-stage.js`), names = [kind, `${kind} Group`, `${kind} Control`];
  const ready = async () => { const f = await built(); await f.seedDoc(); return f; };
  for (const suffix of ['', ' (old)']) test(`the page of ${kind} is laid out with the same components when their names end in "${suffix}"`, async () => {
    const f = await ready(), sets = names.map((n) => owners(f, n)[0]);
    for (const n of components(f).filter((x) => !x.name.startsWith('_Doc/'))) n.name += suffix;
    const { doc } = await f.run(DOC), frame = await f.figma.getNodeByIdAsync(doc);
    assert.deepEqual(own(frame).filter((n) => n.type === 'COMPONENT_SET').map((n) => n.id).sort(), sets.map((n) => n.id).sort());
    for (const [i, n] of names.entries()) assert.deepEqual(owners(f, n).map((x) => x.id), [sets[i].id]);
  });
  test(`the page of ${kind}: two retired groups stop the script before anything is written`, async () => {
    const f = await ready(), [group] = owners(f, `${kind} Group`), twin = f.figma.createComponent();
    group.name += ' (old)'; twin.name = `${kind} Group (old) (old)`; group.parent.appendChild(twin);
    const count = nodes(f);
    await assert.rejects(f.run(DOC), /more than one candidate/);
    assert.equal(nodes(f), count);
  });
}
