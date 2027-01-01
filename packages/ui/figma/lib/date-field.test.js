// Re-running the scripts of Date Field must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const print = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = print('date-field-stage.js'), CHECK = print('date-field-stage.js', '--check'), DOC = print('date-field-doc-stage.js');

const owners = (f) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === 'Date Field');
const at = (n, path) => path.split('/').reduce((x, name) => x.children.find((c) => c.name === name), n);
const variantOf = (set, name) => set.children.find((c) => c.name === name);
const value = (i, name) => i.componentProperties[Object.keys(i.componentProperties).find((k) => k.startsWith(name))].value;

async function setup() {
  const f = createFakeFigma();
  await f.seed(['Search', 'Info', 'X', 'Circle Alert', 'File Text'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium', 'Large']);
  await f.seedSet('Button', ['A=1'], { Label: ['TEXT', ''] });
  await f.seedSet('Icon Button', ['A=1']);
  await f.page('Text Field');
  for (const script of ['field-parts-stage.js', 'text-field-stage.js']) await f.run(print(script));
  await f.page('——— Internal ———');
  return { f, first: await f.run(SCRIPT) };
}

test('the first run makes 48 variants on a page of their own, and another run changes nothing', async () => {
  const { f, first } = await setup();
  assert.equal(first.set.count, 48);
  const pages = f.figma.root.children.map((p) => p.name);
  assert.ok(pages.indexOf('Date Field') < pages.indexOf('——— Internal ———'));
  assert.deepEqual((await f.run(SCRIPT)).changes, []);
  assert.deepEqual((await f.run(CHECK)).changes, []);
  assert.equal(owners(f).length, 1);
});

test('only the box to correct is red', async () => {
  const { f } = await setup();
  const [set] = owners(f);
  const red = (name) => [1, 2, 3].map((k) => at(variantOf(set, name), `Fields/Part ${k}/Text Field`).mainComponent?.name ?? '').map((name) => /State=Invalid/.test(name));
  assert.deepEqual(red('Names=Inside, Size=Medium, Filled=True, State=Invalid'), [false, false, true]);
  assert.deepEqual(red('Names=Above, Size=Medium, Filled=True, State=Invalid'), [false, true, false]);
  assert.deepEqual(red('Names=Inside, Size=Medium, Filled=False, State=Invalid'), [true, true, true]);
});

test('a changed text is found by --check and put back', async () => {
  const { f } = await setup();
  const [set] = owners(f);
  const box = at(variantOf(set, 'Names=Above, Size=Large, Filled=True, State=Default'), 'Fields/Part 3/Text Field');
  const key = Object.keys(box.componentProperties).find((k) => k.startsWith('Value'));
  box.setProperties({ [key]: '2000' });
  assert.equal((await f.run(CHECK)).changes.length, 1);
  assert.equal(value(box, 'Value'), '2000', '--check changes nothing');
  await f.run(SCRIPT);
  assert.equal(value(box, 'Value'), '1990');
});

test('the page can be made again: one component, also after it has moved and been renamed', async () => {
  const { f, first } = await setup();
  await f.seedDoc();
  await f.run(DOC);
  const [set] = owners(f);
  set.name = 'Date Field (old)';
  assert.deepEqual((await f.run(SCRIPT)).changes.length, 1);
  assert.equal(set.name, 'Date Field');
  const again = await f.run(DOC);
  assert.equal(again.retired.length, 1);
  assert.deepEqual(owners(f).map((n) => n.id), [first.set.id]);
});
