// Re-running the scripts of Dialog and Drawer must update the existing components in place, and keep what someone put in the
// slots (AGENTS.md, Code Review Rules). Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const CASES = [{ name: 'Dialog', count: 8 }, { name: 'Drawer', count: 6 }].map((k) => {
  const file = k.name.toLowerCase();
  return { ...k, script: stage(`${file}-stage.js`), check: stage(`${file}-stage.js`, '--check'), doc: stage(`${file}-doc-stage.js`) };
});

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.refs, n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const slot = (inst, name) => inst.findAllWithCriteria({ types: ['SLOT'] }).find((n) => n.name === name);

async function built() {
  const f = createFakeFigma();
  f.figma.getLocalEffectStylesAsync = async () => [{ id: 'S:Elevation/Shadow/Overlay', name: 'Elevation/Shadow/Overlay' }];
  await f.seed(['Icon/X', 'Icon/Menu'], ['Small']); await f.seedDoc();
  await f.seedSet('Button', ['Default', 'Primary', 'Danger'].map((v) => `Variant=${v}, Size=Medium, Shape=Rounded, Selected=False, State=Default`), { Label: ['TEXT', 'Button'] });
  const close = await f.seedSet('Icon Button', ['Variant=Tertiary, Size=Medium, Shape=Rounded, Selected=False, State=Default']);
  const icon = f.figma.root.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon').children[0].createInstance(); icon.name = 'Icon'; close.children[0].appendChild(icon);
  await f.seedSet('Checkbox', ['On', 'Off'].map((c) => `Size=Medium, Checked=${c}, State=Default`), { Label: ['TEXT', 'Label'] });
  const field = await f.seedSet('Text Field', ['True', 'False'].map((x) => `Size=Medium, Shape=Rounded, Filled=${x}, State=Default`), { 'Show Label': ['BOOLEAN', true], 'Show Support Text': ['BOOLEAN', true], Placeholder: ['TEXT', ''] });
  await f.page('Parts');
  const label = f.figma.createComponent(); label.name = 'Field Label'; label.addComponentProperty('Label', 'TEXT', 'Label');
  for (const c of field.children) c.appendChild(label.createInstance());
  for (const k of CASES) await f.run(k.script);
  return f;
}

test('created once, and what was created matches the approved page', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, owner.children.length], [0, k.count], k.name);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), ['Actions', 'Content', 'Show Actions', 'Show Bottom Line', 'Show Title', 'Show Top Line', 'Title']);
    assert.deepEqual((await f.run(k.check)).changes, [], k.name);
  }
  // --check compares with the same script, so a value the script forgets would pass it. These are from the approved page.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name])), bound = (n, key) => names.get(n.boundVariables[key].id);
  const part = (name, start) => owners(f, name)[0].children.find((c) => c.name.startsWith(start)), layer = (c, name) => c.children.find((n) => n.name === name), header = (c) => layer(c, 'Header');
  const corners = (c) => ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'].map((key) => bound(c, key).split('/').at(-1));
  assert.deepEqual([['Dialog', 'Variant=Default'], ['Drawer', 'Side=Bottom'], ['Drawer', 'Side=Right']].map((a) => [bound(header(part(...a)), 'paddingLeft'), ...corners(part(...a))]), [
    ['Dimension/Space/500', '600', '600', '600', '600'], ['Dimension/Space/600', '600', '600', '600', '600'], ['Dimension/Space/600', '600', '600', '600', '600']]);
  assert.deepEqual([['Dialog', 'Variant=Default'], ['Dialog', 'Variant=Confirmation'], ['Drawer', 'Side=Bottom']].map((a) => { const c = part(...a); return [bound(c, 'paddingBottom'), bound(header(c), 'paddingTop'), bound(header(c), 'paddingBottom'), bound(layer(c, 'Body'), 'paddingTop'), bound(layer(c, 'Footer'), 'paddingTop'), bound(header(c), 'paddingRight'), bound(layer(header(c), 'Title Area'), 'paddingTop')]; }), [
    ['500', '200', '100', '100', '500', '200', '150'], ['500', '200', '100', '100', '500', '500', '150'], ['600', '300', '100', '100', '600', '300', '150']].map((row) => row.map((n) => `Dimension/Space/${n}`)));
  assert.deepEqual(['Default', 'Confirmation'].map((v) => header(part('Dialog', `Variant=${v}`)).children.some((n) => n.name === 'Close')), [true, false], 'only the confirmation has no close button');
});

const PLACES = {
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
};
for (const [place, move] of Object.entries(PLACES)) test(`updated in place, with the contents of the slots kept, when they are ${place}`, async () => {
  const f = await built(), page = await f.page('Usage');
  const placed = CASES.map((k) => {
    const [owner] = owners(f, k.name), main = owner.children[0], inst = main.createInstance(); page.appendChild(inst);
    for (const old of [...slot(inst, 'Content').children]) old.remove();
    const mine = f.figma.createText(); mine.characters = '自分で入れた文'; slot(inst, 'Content').appendChild(mine);
    inst.setProperties({ [f.propKey(owner, 'Title')]: '共有する', [f.propKey(owner, 'Show Actions')]: false });
    return { owner, main, inst, mine, before: look(owner) };
  });
  for (const { owner, main } of placed) { move(f, owner); main.fills = []; owner.description = 'Older'; }
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  CASES.forEach((k, n) => {
    const { owner, main, inst, mine, before } = placed[n];
    assert.deepEqual(owners(f, k.name).map((x) => [x.id, x.name]), [[owner.id, k.name]]);
    assert.notEqual(owner.description, 'Older');
    assert.deepEqual(look(owner), before, k.name);
    assert.equal(inst.main, main);
    assert.deepEqual(slot(inst, 'Content').children.map((x) => x.id), [mine.id], 'the content of the slot');
    assert.deepEqual(['Title', 'Show Actions'].map((p) => inst.componentProperties[f.propKey(owner, p)].value), ['共有する', false]);
  });
});

test('two candidates stop the script before anything is written', async () => {
  for (const k of CASES) {
    const f = await built(), [owner] = owners(f, k.name), before = look(owner);
    f.figma.combineAsVariants([f.figma.createComponent()], f.figma.currentPage).name = `${k.name} (old)`;
    owner.description = 'Older';
    await assert.rejects(f.run(k.script), /more than one candidate/);
    assert.deepEqual([look(owner), owner.description], [before, 'Older']);
  }
});

for (const [place, move] of [['as they were made', () => {}], ...Object.entries(PLACES)]) test(`the pages are laid out again with the same components when they are ${place}`, async () => {
  const f = await built();
  for (const k of CASES) await f.run(k.doc);
  const before = CASES.map((k) => owners(f, k.name)[0]), looks = before.map(look);
  for (const owner of before) move(f, owner);
  for (const [n, k] of CASES.entries()) {
    const { doc, made } = await f.run(k.doc), frame = await f.figma.getNodeByIdAsync(doc);
    assert.ok(own(frame).includes(before[n]), 'the component moved into the new frame');
    assert.deepEqual(owners(f, k.name).map((x) => x.id), [before[n].id], 'one component of each name');
    assert.ok(made.length && made.every(([, type]) => type === 'INSTANCE'));
  }
  assert.deepEqual(before.map(look), looks, 'the examples did not change the components');
});
