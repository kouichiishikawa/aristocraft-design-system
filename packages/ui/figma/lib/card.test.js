// Re-running the script of Card must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const run = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../card-stage.js', import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = run(), CHECK = run('--check');
const PLAIN = 'S:Font/Heading/SM', UNDERLINED = 'S:Font/Heading/SM Underlined';

const owners = (f) => f.figma.root.findAll((n) => n.type === 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === 'Card');
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of the Title property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.effectStyleId, n.characters, refs(n), n !== owner && [n.x, n.y, n.width, n.height]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const title = (variant) => own(variant).find((n) => n.type === 'TEXT' && n.name === 'Title');
const variant = (owner, state) => owner.children.find((c) => c.name.endsWith(`State=${state}`));

async function built() {
  const f = createFakeFigma(), { createRectangle, createAutoLayout } = f.figma, textStyles = await f.figma.getLocalTextStylesAsync();
  f.figma.getLocalTextStylesAsync = async () => [...textStyles, { ...textStyles.find((s) => s.id === PLAIN), id: UNDERLINED, name: 'Font/Heading/SM Underlined' }]; // only in the file, not a token
  f.figma.getLocalEffectStylesAsync = async () => ['Rest', 'Lifted', 'Text'].map((n) => ({ id: `S:Elevation/Shadow/${n}`, name: `Elevation/Shadow/${n}` }));
  f.figma.createRectangle = () => Object.assign(createRectangle(), { effects: [] });
  f.figma.createAutoLayout = (...args) => Object.assign(createAutoLayout(...args), { lockAspectRatio() {} });
  await f.seed(['Icon/Info'], ['Small']);
  await f.seedSet('Tag', ['Color=Neutral, Size=Small, State=Default'], { Label: ['TEXT', 'タグ'] });
  await f.run(SCRIPT);
  return f;
}
/** Two cards on a page: one with its own title, one with the title of the component. */
async function used(f) {
  const page = await f.page('Usage'), [set] = owners(f), [named, plain] = [set.children[0], set.children[1]].map((c) => c.createInstance());
  page.appendChild(named); page.appendChild(plain);
  named.setProperties({ [f.propKey(set, 'Title')]: '夜の散歩' });
  return () => [named, plain].map((inst) => inst.componentProperties[f.propKey(owners(f)[0], 'Title')].value);
}

test('created once with an underline only on Hovered, and a second run changes nothing', async () => {
  const f = await built(), [owner, ...more] = owners(f), before = look(owner);
  assert.deepEqual([more.length, owner.children.length], [0, 16]);
  for (const c of owner.children) assert.equal(title(c).style, c.name.endsWith('State=Hovered') ? UNDERLINED : PLAIN, c.name);
  assert.deepEqual((await f.run(CHECK)).count, 0);
  assert.deepEqual((await f.run(SCRIPT)).count, 0);
  assert.deepEqual(look(owner), before);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when it is ${place}`, async () => {
  const f = await built(), texts = await used(f), [owner] = owners(f), before = look(owner);
  move(f, owner); owner.children[0].boundVariables = {}; owner.description = 'Older';
  const count = nodes(f);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(owners(f).map((n) => n.name), ['Card']);
  assert.deepEqual(look(owner), before);
  assert.deepEqual(texts(), ['夜の散歩', '題名']);
});

for (const [what, edit] of Object.entries({
  'the style of a title': (owner) => { title(variant(owner, 'Default')).style = 'S:Font/Heading/MD'; },
  'the style of a hovered title': (owner) => { title(variant(owner, 'Hovered')).style = PLAIN; },
  'the color of a title': (owner) => { title(variant(owner, 'Focused')).fills = []; },
  'the link of a title': (owner) => { title(variant(owner, 'Hovered')).componentPropertyReferences = {}; },
})) test(`each state keeps its Text Style, and the titles stay, when ${what} was edited`, async () => {
  const f = await built(), texts = await used(f), [owner] = owners(f), before = look(owner);
  edit(owner);
  const wrong = look(owner);
  assert.ok((await f.run(CHECK)).count > 0);
  assert.deepEqual(look(owner), wrong, '--check writes nothing');
  await f.run(SCRIPT);
  assert.deepEqual(look(owner), before);
  assert.deepEqual(texts(), ['夜の散歩', '題名']);
  assert.equal((await f.run(CHECK)).count, 0);
});

test('a variant added by hand keeps its title linked', async () => {
  const f = await built(), [owner] = owners(f), extra = f.figma.createComponent(), t = f.figma.createText();
  extra.name = 'Variant=Plain, Orientation=Horizontal, State=Hovered'; t.name = 'Title'; extra.appendChild(t); owner.appendChild(extra);
  t.componentPropertyReferences = { characters: f.propKey(owner, 'Title') };
  title(variant(owner, 'Default')).style = 'S:Font/Heading/MD';
  await f.run(SCRIPT);
  assert.equal(t.refs.characters, f.propKey(owner, 'Title'));
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f);
  title(variant(owner, 'Default')).style = 'S:Font/Heading/MD';
  const before = look(owner), other = f.figma.combineAsVariants([f.figma.createComponent()], f.figma.currentPage);
  other.name = 'Card (old)';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual(look(owner), before);
});
