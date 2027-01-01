// Re-running the scripts of Focus Ring, Icon Button and Link must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs their real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const stage = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const CASES = [
  { name: 'Focus Ring', file: 'focus-ring-stage.js', count: 1, props: [] },
  { name: 'Icon Button', file: 'icon-button-stage.js', count: 138, props: [] },
  { name: 'Link', file: 'link-stage.js', count: 13, props: ['External', 'Label'] },
].map((k) => ({ ...k, script: stage(k.file) }));
const [RING, ICON_BUTTON, LINK] = CASES;
const SPINNER = stage('spinner-stage.js'), BUTTON = stage('button-stage.js');

const owners = (f, name) => f.figma.root.findAll((n) => /^COMPONENT/.test(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const variants = (owner) => (owner.type === 'COMPONENT_SET' ? owner.children : [owner]);
const variant = (owner, name) => owner.children.find((c) => c.name === name);
const child = (n, name) => n.findOne((x) => x.name === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? n.layers() : n.children).flatMap(own)];
// The key of the Label property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const values = (n) => (n.type === 'INSTANCE' ? Object.entries(n.componentProperties).map(([k, p]) => [k.split('#')[0], p.value]) : []);
const look = (owner) => own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, n.visible, n.cornerRadius, n.cornerSmoothing, n.width, n.height, values(n), refs(n), n !== owner && [n.x, n.y]]);
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const paint = (name) => ({ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, boundVariables: { color: { type: 'VARIABLE_ALIAS', id: `VariableID:${name}` } } });

async function built() {
  const f = createFakeFigma(), styles = await f.figma.getLocalTextStylesAsync();
  f.figma.getLocalTextStylesAsync = async () => [...styles, { id: 'S:Underlined', name: 'Font/Label/LG Underlined', fontName: {} }]; // made by hand in the file
  await f.page('Icons');
  for (const n of ['Arrow Right', 'Arrow Up Right', 'Star', 'Sun']) f.figma.createComponent().name = `Icon/${n}`;
  const icons = ['Small', 'Medium'].map((size) => { const c = f.figma.createComponent(), g = f.figma.createVector(); c.name = `Size=${size}`; g.name = 'Glyph'; g.fills = [paint('Color/Icon/Default')]; c.appendChild(g); return c; });
  const set = f.figma.combineAsVariants(icons, f.figma.currentPage); set.name = 'Icon';
  set.addComponentProperty('Glyph', 'INSTANCE_SWAP', child(f.figma.currentPage, 'Icon/Arrow Right').id);
  await f.page('——— Internal ———');
  for (const script of [RING.script, SPINNER, BUTTON, ICON_BUTTON.script, LINK.script]) await f.run(script);
  return f;
}
/** One instance of each on a page, with what people change there: the corner, the glyph, the text, the boolean. */
async function used(f) {
  const page = await f.page('Usage'), place = (main) => { const i = main.createInstance(); page.appendChild(i); return i; };
  const ring = place(owners(f, 'Focus Ring')[0]), button = place(variant(owners(f, 'Icon Button')[0], 'Variant=Default, Size=Medium, Shape=Rounded, Selected=False, State=Focused')), linkSet = owners(f, 'Link')[0];
  const links = ['Default', 'Standalone'].map((v) => place(variant(linkSet, `Variant=${v}, State=Default`))), plain = place(variant(linkSet, 'Variant=Subtle, State=Hovered'));
  ring.cornerRadius = 10; button.cornerRadius = 20; child(button, 'Focus Ring').cornerRadius = 22;
  const icon = child(button, 'Icon'); icon.setProperties({ [f.propKey(owners(f, 'Icon')[0], 'Glyph')]: child(f.figma.root, 'Icon/Sun').id });
  for (const i of links) i.setProperties({ [f.propKey(linkSet, 'Label')]: '制作の過程を読む', [f.propKey(linkSet, 'External')]: true });
  const all = [ring, button, ...links, plain], mains = all.map((i) => i.main);
  return () => {
    assert.deepEqual(all.map((i) => i.main === mains[all.indexOf(i)]), all.map(() => true), 'still linked to the same variant');
    return [ring.cornerRadius, button.cornerRadius, child(button, 'Focus Ring').cornerRadius, values(child(button, 'Icon')), [...links, plain].map((i) => [child(i, 'Label').characters, child(i, 'External')?.visible ?? false])];
  };
}

test('created once, and what was created matches the approved pages', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  const bound = (n, k) => names.get(n.boundVariables[k].id), ink = (n, k = 'fills') => names.get(n[k][0].boundVariables.color.id);
  for (const k of CASES) {
    const [owner, ...more] = owners(f, k.name);
    assert.deepEqual([more.length, variants(owner).length, owner.parent.name], [0, k.count, k.name]);
    assert.deepEqual(Object.keys(owner.componentPropertyDefinitions).map((x) => x.split('#')[0]).sort(), k.props);
  }
  // A second run compares with the same script, so a number the script gets wrong would pass it. These are from docs/components.
  const [ring] = owners(f, 'Focus Ring'), [button] = owners(f, 'Icon Button'), [link] = owners(f, 'Link');
  assert.deepEqual([ring.width, ring.height, ring.cornerRadius, ring.strokeAlign, ink(ring, 'strokes'), bound(ring, 'strokeTopWeight')], [40, 40, 0, 'OUTSIDE', 'Color/Border/Focused', 'Border/Width/Focused']);
  const rings = ['Small', 'Medium', 'Large'].flatMap((size) => ['Rounded', 'Circle'].map((shape) => child(variant(button, `Variant=Primary, Size=${size}, Shape=${shape}, Selected=False, State=Focused`), 'Focus Ring')));
  assert.deepEqual(rings.map((r) => [r.cornerRadius, r.cornerSmoothing, r.x, r.y, r.width]), [10, 9999, 14, 9999, 14, 9999].map((r) => [r, r === 9999 ? 0 : 0.6, -2, -2, 44]));
  const large = variant(button, 'Variant=Tertiary, Size=Large, Shape=Rounded, Selected=True, State=Hovered');
  assert.deepEqual([bound(large, 'width'), ink(large), ink(child(large, 'Glyph')), values(child(large, 'Icon')).at(-1)], ['Dimension/Size/1200', 'Color/Background/Selected/Pressed', 'Color/Text/Brand/Bold', ['Size', 'Medium']]);
  const label = (v, s) => child(variant(link, `Variant=${v}, State=${s}`), 'Label');
  assert.deepEqual([label('Default', 'Visited'), label('Subtle', 'Default'), label('Subtle', 'Pressed')].map((t) => [t.style, ink(t)]), [['S:Underlined', 'Color/Link/Visited'], ['S:Font/Label/LG', 'Color/Text/Subtle'], ['S:Underlined', 'Color/Text/Default']]);
});

test('a second run changes nothing', async () => {
  const f = await built(), before = CASES.map((k) => look(owners(f, k.name)[0])), count = nodes(f);
  for (const k of CASES) assert.deepEqual((await f.run(k.script)).changes, [], k.name);
  assert.deepEqual([CASES.map((k) => look(owners(f, k.name)[0])), nodes(f)], [before, count]);
});

const frameFor = (f, owner, name = 'Frame') => { const frame = f.figma.createFrame(); frame.name = name; owner.parent.appendChild(frame); frame.appendChild(owner); };
for (const [place, move] of Object.entries({
  'where they were': () => {},
  'inside the document frame': frameFor,
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
  'renamed "(old)" inside a retired frame': (f, owner) => { frameFor(f, owner, `${owner.name} (old)`); owner.name += ' (old)'; },
})) test(`updated in place when they are ${place}`, async () => {
  const f = await built(), seen = await used(f), shown = seen(), before = CASES.map((k) => look(owners(f, k.name)[0])), set = CASES.map((k) => owners(f, k.name)[0]), buttons = look(owners(f, 'Button')[0]);
  for (const owner of set) {
    move(f, owner); owner.description = 'Older';
    for (const c of variants(owner)) { c.fills = [{}, {}]; c.setBoundVariable('topLeftRadius', { id: 'VariableID:Dimension/Radius/400' }); }
  }
  delete set[0].boundVariables.topLeftRadius; // the ring has no variable for its corner
  set[0].strokes = []; set[0].resize(80, 80); set[0].cornerRadius = 4;
  child(set[1], 'Icon').setProperties({ Size: 'Medium' }); child(set[1].children[3], 'Focus Ring').cornerRadius = 0;
  for (const c of set[2].children) for (const s of child(c, 'External').layers()) s.fills = []; // hidden in every variant
  const count = nodes(f);
  for (const k of CASES) await f.run(k.script);
  assert.equal(nodes(f), count, 'no node was created');
  CASES.forEach((k, i) => {
    assert.deepEqual(owners(f, k.name).map((n) => [n.id, n.name]), [[set[i].id, k.name]]);
    assert.notEqual(set[i].description, 'Older');
    assert.deepEqual(look(set[i]), before[i], k.name);
  });
  assert.deepEqual(seen(), shown, 'what was changed in the instances is still there');
  assert.deepEqual(look(owners(f, 'Button')[0]), buttons, 'the rings inside Button keep their link and their corner');
});

for (const k of CASES.slice(1)) test(`${k.name} is updated on its own when every component it uses is renamed "(old)"`, async () => {
  const f = await built(), [owner] = owners(f, k.name), before = look(owner), count = nodes(f);
  for (const n of f.figma.root.findAll((x) => /^COMPONENT/.test(x.type) && x.parent.type !== 'COMPONENT_SET')) n.name += ' (old)';
  owner.children[0].fills = [{}, {}];
  await f.run(k.script);
  assert.deepEqual([owners(f, k.name).map((n) => n.id), look(owner), nodes(f)], [[owner.id], before, count]);
});

for (const [what, edit] of Object.entries({
  'the style of a label': (t) => { t.style = 'S:Font/Body/MD'; },
  'the colour of a label': (t) => { t.fills = []; },
  'the link of a label': (t) => { t.componentPropertyReferences = {}; },
})) test(`Link: each state keeps its Text Style, and the texts stay, when ${what} was edited`, async () => {
  const f = await built(), seen = await used(f), shown = seen(), [owner] = owners(f, 'Link'), before = look(owner);
  edit(child(variant(owner, 'Variant=Subtle, State=Default'), 'Label'));
  await f.run(LINK.script);
  assert.deepEqual([look(owner), seen()], [before, shown]);
  assert.deepEqual((await f.run(LINK.script)).changes, []);
});

test('--check finds the differences and writes nothing', async () => {
  const f = await built();
  for (const k of CASES) {
    const [owner] = owners(f, k.name); owner.name += ' (old)'; variants(owner)[0].fills = [{}, {}];
    if (k === LINK) child(owner, 'Label').style = 'S:Font/Body/MD';
    const before = look(owner), { changes } = await f.run(stage(k.file, '--check'));
    assert.ok(changes.length >= 2, k.name);
    assert.deepEqual([look(owner), owner.name], [before, `${k.name} (old)`]);
  }
  const empty = createFakeFigma(); await empty.page('——— Internal ———');
  await assert.rejects(empty.run(stage(RING.file, '--check')), /component missing/);
  assert.equal(empty.figma.root.children.length, 1);
});

// What needs a guess stops the script before the first write.
const GUESSES = {
  'two candidates': [(f, owner) => { const twin = f.figma.createComponent(); twin.name = `${owner.name} (old)`; }, /more than one candidate/],
  'two candidates, both renamed "(old)"': [(f, owner) => { owner.name += ' (old)'; const twin = f.figma.createComponent(); twin.name = owner.name; }, /more than one candidate/],
  'a missing variant': [(f, owner) => owner.children[1].remove(), /variant missing/, 'set'],
  'two equal variants': [(f, owner) => { owner.children[1].name = owner.children[0].name; }, /two variants/, 'set'],
  'other variant properties': [(f, owner) => { owner.children[1].name += ', Tone=Loud'; }, /variant properties differ/, 'set'],
  'a layer that is missing or renamed': [(f, owner) => { owner.children.at(-1).children[0].name = 'Renamed'; }, /layer missing or renamed/, 'set'],
  'a layer that was detached': [(f, owner) => { const n = owner.children.at(-1).children.at(-1), frame = f.figma.createFrame(); frame.name = n.name; n.parent.appendChild(frame); n.remove(); }, /the layer is not INSTANCE/, 'set'],
  'two layers of one name': [(f, owner) => { const c = owner.children.at(-1), twin = c.children[0].type === 'TEXT' ? f.figma.createText() : f.figma.createFrame(); twin.name = c.children[0].name; c.appendChild(twin); }, /two layers of one name/, 'set'],
  'two retired Focus Rings': [(f) => { const [ring] = owners(f, 'Focus Ring'), twin = f.figma.createComponent(); ring.name += ' (old)'; twin.name = 'Focus Ring (old) (old)'; ring.parent.appendChild(twin); }, /Focus Ring: more than one candidate/, 'set'],
};
for (const k of CASES) for (const [what, [edit, error, only]] of Object.entries(GUESSES)) if (!only || k !== RING) test(`${k.name}: ${what} stops the script before anything is written`, async () => {
  const f = await built(), [owner] = owners(f, k.name);
  variants(owner)[0].fills = [{}, {}]; owner.description = 'Older';
  if (k === LINK) child(owner, 'Label').style = 'S:Font/Body/MD'; // so the Label property would have to be made again
  edit(f, owner);
  const before = [look(owner), owner.name, Object.keys(owner.componentPropertyDefinitions), nodes(f)];
  await assert.rejects(f.run(k.script), error);
  assert.deepEqual([look(owner), owner.name, Object.keys(owner.componentPropertyDefinitions), nodes(f)], before);
  assert.equal(owner.description, 'Older');
});

test('Link: the fonts that the instances use are loaded before their texts are put back', async () => {
  const f = await built(), page = await f.page('Usage'), inst = owners(f, 'Link')[0].children[0].createInstance(), loaded = []; page.appendChild(inst);
  child(inst, 'Label').style = 'S:Font/Heading/XXXL';
  f.figma.loadFontAsync = async (font) => { loaded.push(font.style); if (font.style === 'S:Font/Heading/XXXL') throw new Error('no such font'); };
  assert.deepEqual((await f.run(LINK.script)).fontsNotLoaded, ['Font of S:Font/Heading/XXXL']);
  assert.ok(loaded.includes('S:Font/Heading/XXXL'));
});
