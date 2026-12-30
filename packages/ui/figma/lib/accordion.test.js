// Re-running the script of Accordion must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const run = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../accordion-stage.js', import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = run('all'), CHECK = run('all', '--check');
const NAMES = ['Accordion Item', 'Accordion'];

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of a text property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (f) => NAMES.map((name) => { const [owner] = owners(f, name); return own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]); });
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const layer = (variant, name) => own(variant).find((n) => n.name === name);
const variantOf = (f, name) => owners(f, 'Accordion Item')[0].children.find((c) => c.name === name);

async function built() {
  const f = createFakeFigma();
  await f.seed(['Info', 'Chevron Down', 'Chevron Up'].map((n) => `Icon/${n}`), ['Medium']);
  await f.seedSet('Divider', ['Orientation=Horizontal']);
  await f.page('Accordion');
  await f.run(SCRIPT);
  return f;
}
/** Two items on a page: one with its own texts, one with those of the component. */
async function used(f) {
  const page = await f.page('Usage'), main = variantOf(f, 'Open=False, State=Default'), [named, plain] = [main.createInstance(), main.createInstance()];
  page.appendChild(named); page.appendChild(plain);
  const [set] = owners(f, 'Accordion Item');
  named.setProperties({ [f.propKey(set, 'Title')]: '言語', [f.propKey(set, 'Description')]: '画面の言葉', [f.propKey(set, 'Value')]: '日本語' });
  return () => [named, plain].map((inst) => ['Title', 'Description', 'Value'].map((n) => inst.componentProperties[f.propKey(owners(f, 'Accordion Item')[0], n)].value));
}
const TEXTS = [['言語', '画面の言葉', '日本語'], ['題名', '説明の2行目', 'オン']];

test('created once, and a second run changes nothing', async () => {
  const f = await built(), before = look(f), count = nodes(f);
  assert.deepEqual(NAMES.map((n) => owners(f, n).length), [1, 1]);
  assert.equal(owners(f, 'Accordion Item')[0].children.length, 10);
  assert.deepEqual(owners(f, 'Accordion')[0].children[0].children.map((n) => n.main.name), ['False', 'True', 'False'].map((open) => `Open=${open}, State=Default`));
  assert.deepEqual((await f.run(CHECK)).changes, []);
  assert.deepEqual((await f.run(SCRIPT)).changes, []);
  assert.deepEqual([look(f), nodes(f)], [before, count]);
});

test('the colors and sizes are those of the approved page', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  // --check compares with the same script, so a value the script forgets would pass it.
  const paint = (n, what = 'fills') => n[what].map((p) => names.get(p.boundVariables.color.id)).join(), bound = (n, ...keys) => keys.map((k) => names.get(n.boundVariables[k]?.id));
  for (const c of owners(f, 'Accordion Item')[0].children) {
    const state = c.name.split('State=')[1], off = state === 'Disabled';
    assert.deepEqual(['Title', 'Description', 'Value', 'Chevron'].map((n) => paint(layer(c, n))), [
      ...(off ? ['Disabled', 'Disabled', 'Disabled'] : ['Default', 'Subtle', 'Subtle']).map((x) => `Color/Text/${x}`),
      ['Hovered', 'Pressed'].includes(state) ? `Color/Background/Neutral/Subtle/${state}` : '',
    ], c.name);
    assert.deepEqual(bound(layer(c, 'Header'), 'paddingTop', 'paddingLeft', 'itemSpacing'), ['Dimension/Space/400', 'Dimension/Space/500', 'Dimension/Space/300'], c.name);
    assert.equal(!!layer(c, 'Focus Ring'), state === 'Focused', c.name);
  }
  const [box] = owners(f, 'Accordion');
  assert.deepEqual([paint(box), paint(box, 'strokes'), ...bound(box, 'topLeftRadius', 'strokeTopWeight')], ['', 'Color/Border/Subtle', 'Dimension/Radius/600', 'Border/Width/Default']);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when both are ${place}`, async () => {
  const f = await built(), texts = await used(f), before = look(f), all = NAMES.map((n) => owners(f, n)[0]);
  for (const owner of all) { move(f, owner); owner.description = 'Older'; }
  layer(all[0].children[0], 'Header').setBoundVariable('paddingTop', null); all[1].strokes = [];
  const count = nodes(f);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => [o.id, o.name])), all.map((o, i) => [[o.id, NAMES[i]]]));
  assert.deepEqual(look(f), before);
  assert.deepEqual(texts(), TEXTS);
});

for (const [what, edit] of Object.entries({
  'the style of a text': (f) => { layer(variantOf(f, 'Open=True, State=Default'), 'Title').style = 'S:Font/Label/MD'; },
  'the color of a text': (f) => { layer(variantOf(f, 'Open=True, State=Disabled'), 'Value').fills = []; },
  'the link of a text': (f) => { layer(variantOf(f, 'Open=False, State=Hovered'), 'Description').componentPropertyReferences = {}; },
})) test(`the texts of the instances stay when ${what} was edited`, async () => {
  const f = await built(), texts = await used(f), before = look(f);
  edit(f);
  const wrong = look(f);
  assert.ok((await f.run(CHECK)).count > 0);
  assert.deepEqual(look(f), wrong, '--check writes nothing');
  await f.run(SCRIPT);
  assert.deepEqual(look(f), before);
  assert.deepEqual(texts(), TEXTS);
});

test('items added by hand to the box stay', async () => {
  const f = await built(), slot = owners(f, 'Accordion')[0].children[0];
  slot.appendChild(variantOf(f, 'Open=False, State=Default').createInstance());
  await f.run(SCRIPT);
  assert.equal(slot.children.length, 4);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), before = look(f);
  await f.seedSet('Accordion Item (old)', ['A=1'], {});
  owners(f, 'Accordion Item')[0].name = 'Accordion Item (old)';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual(look(f), before);
});
