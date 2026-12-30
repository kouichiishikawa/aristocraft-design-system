// Re-running the script of Banner must update the existing component in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const run = (...args) => execFileSync(process.execPath, [fileURLToPath(new URL('../banner-stage.js', import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = run(), CHECK = run('--check');
const ICONS = ['Info', 'Circle Check', 'Triangle Alert', 'Circle Alert', 'X'];

const owners = (f) => f.figma.root.findAll((n) => n.type === 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === 'Banner');
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of a text property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const layer = (variant, name) => own(variant).find((n) => n.type === 'TEXT' && n.name === name);

async function built() {
  const f = createFakeFigma();
  await f.seed(ICONS.map((n) => `Icon/${n}`), ['Medium']);
  await f.seedSet('Button', ['Variant=Default, Size=Small, Shape=Rounded, Selected=False, State=Default'], { Label: ['TEXT', 'ボタン'] });
  const close = await f.seedSet('Icon Button', ['Variant=Tertiary, Size=Small, Shape=Rounded, Selected=False, State=Default']);
  const icon = f.figma.root.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Icon').children[0].createInstance(); icon.name = 'Icon'; close.children[0].appendChild(icon);
  await f.run(SCRIPT);
  return f;
}
/** Two banners on a page: one with its own texts, one with those of the component. */
async function used(f) {
  const page = await f.page('Usage'), [set] = owners(f), titled = set.children.find((c) => c.name.includes('Titled=True'));
  const [named, plain] = [titled.createInstance(), titled.createInstance()];
  page.appendChild(named); page.appendChild(plain);
  named.setProperties({ [f.propKey(set, 'Title')]: '公開できませんでした', [f.propKey(set, 'Message')]: '通信を確認してください。' });
  return () => [named, plain].map((inst) => ['Title', 'Message'].map((n) => inst.componentProperties[f.propKey(owners(f)[0], n)].value));
}
const TEXTS = [['公開できませんでした', '通信を確認してください。'], ['題名', 'お知らせを1〜2文で書きます。']];

test('created once, and a second run changes nothing', async () => {
  const f = await built(), [owner, ...more] = owners(f), before = look(owner);
  assert.deepEqual([more.length, owner.children.length], [0, 20]);
  assert.deepEqual((await f.run(CHECK)).changes, []);
  assert.deepEqual((await f.run(SCRIPT)).changes, []);
  assert.deepEqual(look(owner), before);
});

test('the colors are those of the approved page', async () => {
  const f = await built(), [owner] = owners(f);
  // --check compares with the same script, so a color the script forgets would pass it.
  const names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name.replace('Color/', '')]));
  const name = (n) => n.fills.map((x) => names.get(x.boundVariables.color.id)).join();
  const faces = Object.fromEntries(owner.children.filter((c) => /Titled=True, Layout=Wide/.test(c.name)).map((c) => [c.name.match(/Status=(\w+)/)[1], [name(c), name(layer(c, 'Title')), name(layer(c, 'Message'))]]));
  const text = ['Text/Default', 'Text/Subtle'];
  assert.deepEqual(faces, {
    ...Object.fromEntries(['Info', 'Success', 'Warning', 'Error'].map((s) => [s, [`Background/Status/${s}/Subtlest`, ...text]])),
    Neutral: ['Background/Neutral/Subtlest', ...text],
  });
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when it is ${place}`, async () => {
  const f = await built(), texts = await used(f), [owner] = owners(f), before = look(owner);
  move(f, owner); owner.children[0].fills = [{}, {}]; owner.description = 'Older';
  const count = nodes(f);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(owners(f).map((n) => n.name), ['Banner']);
  assert.deepEqual(look(owner), before);
  assert.deepEqual(texts(), TEXTS);
});

for (const [what, edit] of Object.entries({
  'the style of a text': (owner) => { layer(owner.children[1], 'Message').style = 'S:Font/Label/MD'; },
  'the link of a text': (owner) => { layer(owner.children[1], 'Message').componentPropertyReferences = {}; },
  'the link of a title': (owner) => { layer(owner.children.find((c) => c.name.includes('Titled=True')), 'Title').componentPropertyReferences = {}; },
})) test(`the texts of the instances stay when ${what} was edited`, async () => {
  const f = await built(), texts = await used(f), [owner] = owners(f), before = look(owner);
  edit(owner);
  const wrong = look(owner);
  assert.ok((await f.run(CHECK)).count > 0);
  assert.deepEqual(look(owner), wrong, '--check writes nothing');
  await f.run(SCRIPT);
  assert.deepEqual(look(owner), before);
  assert.deepEqual(texts(), TEXTS);
});

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), [owner] = owners(f), before = look(owner);
  const other = await f.seedSet('Banner (old)', ['A=1'], {});
  owner.name = 'Banner (old)';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual(look(owner), before);
});
