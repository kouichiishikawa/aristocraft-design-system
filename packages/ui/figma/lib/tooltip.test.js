// Re-running the scripts of Tooltip and Divider must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const CASES = [{ name: 'Tooltip', count: 1 }, { name: 'Divider', count: 2 }].map((k) => {
  const file = k.name.toLowerCase();
  return { ...k, script: stage(`${file}-stage.js`), check: stage(`${file}-stage.js`, '--check'), doc: stage(`${file}-doc-stage.js`) };
});

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;

async function built() {
  const f = createFakeFigma();
  for (const k of CASES) { await f.page(k.name); await f.run(k.script); }
  return f;
}

test('created once, and what was created matches the approved page', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, owner.type === 'COMPONENT_SET' ? owner.children.length : 1], [0, k.count], k.name);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
  // --check compares with the same script, so a value the script forgets would pass it. These are from the approved page.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  const fill = (n) => names.get(n.fills[0].boundVariables.color.id), bound = (n, key) => names.get(n.boundVariables[key].id);
  const [tip] = owners(f, 'Tooltip'), [label] = tip.children, [set] = owners(f, 'Divider');
  assert.deepEqual([fill(tip), fill(label)], ['Color/Background/Neutral/Boldest', 'Color/Text/Inverse']);
  assert.deepEqual(['paddingLeft', 'paddingTop', 'topLeftRadius', 'maxWidth'].map((key) => bound(tip, key)), ['Dimension/Space/200', 'Dimension/Space/100', 'Dimension/Radius/200', 'Dimension/Size/6000']);
  assert.deepEqual(set.children.map((c) => [c.name, fill(c), bound(c, c.name.endsWith('Horizontal') ? 'height' : 'width')]), ['Horizontal', 'Vertical'].map((o) => [`Orientation=${o}`, 'Color/Border/Subtle', 'Border/Width/Default']));
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), page = await f.page('Usage');
  const placed = CASES.map((k) => {
    const [owner] = owners(f, k.name), main = owner.type === 'COMPONENT_SET' ? owner.children.at(-1) : owner, inst = main.createInstance();
    page.appendChild(inst);
    const edits = Object.entries(owner.componentPropertyDefinitions).filter(([, d]) => d.type === 'TEXT').map(([key]) => [key, '共有する']);
    inst.setProperties(Object.fromEntries(edits));
    return { owner, main, inst, edits, before: look(owner) };
  });
  assert.equal(placed[0].edits.length, 1);
  for (const { owner, main } of placed) { move(f, owner); main.fills = []; owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  CASES.forEach((k, i) => {
    const { owner, main, inst, edits, before } = placed[i];
    assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[owner.id, k.name]]);
    assert.notEqual(owner.description, 'Older');
    assert.deepEqual(look(owner), before, k.name);
    assert.equal(inst.main, main);
    assert.deepEqual(edits.map(([key]) => [key, inst.componentProperties[key].value]), edits, k.name);
  });
});

test('two candidates stop the script before anything is written', async () => {
  for (const k of CASES) {
    const f = await built(), [owner] = owners(f, k.name), before = look(owner);
    f.figma.createComponent().name = `${k.name} (old)`;
    owner.description = 'Older';
    await assert.rejects(f.run(k.script), /more than one candidate/);
    assert.deepEqual([look(owner), owner.description], [before, 'Older']);
  }
});

for (const [place, move] of [['as they were made', () => {}], ...Object.entries(PLACES)]) test(`the pages are laid out again with the same components when they are ${place}`, async () => {
  const f = createFakeFigma(), glyphs = [...new Set(CASES.flatMap((k) => k.doc.match(/Icon\/[A-Z][\w ]*/g)))];
  await f.seed(glyphs, ['Small']); await f.seedDoc();
  const states = ['Default', 'Hovered', 'Focused'].map((s) => `Selected=False, State=${s}`);
  await f.seedSet('Button', states.map((s) => `Variant=Secondary, Size=Medium, Shape=Rounded, ${s}`), { Label: ['TEXT', 'Button'] });
  const buttons = await f.seedSet('Icon Button', ['Variant=Tertiary, Size=Medium, Shape=Rounded', 'Variant=Default, Size=Medium, Shape=Circle'].flatMap((look) => states.map((s) => `${look}, ${s}`)));
  const icon = f.figma.root.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon');
  for (const c of buttons.children) { const i = icon.children[0].createInstance(); i.name = 'Icon'; c.appendChild(i); }
  for (const k of CASES) { await f.page(k.name); await f.run(k.script); await f.run(k.doc); }
  const before = CASES.map((k) => owners(f, k.name)[0]), looks = before.map(look);
  for (const owner of before) move(f, owner);
  for (const [i, k] of CASES.entries()) {
    const { doc } = await f.run(k.doc), frame = await f.figma.getNodeByIdAsync(doc);
    assert.equal(frame.name, k.name);
    assert.ok(own(frame).includes(before[i]), 'the component moved into the new frame');
    assert.deepEqual(owners(f, k.name).map((n) => n.id), [before[i].id], 'one component of each name');
  }
  assert.deepEqual(before.map(look), looks, 'the examples did not change the components');
});
