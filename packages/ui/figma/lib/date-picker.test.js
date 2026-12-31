// Re-running the script of Date Picker must update the existing components in place (AGENTS.md, Code Review Rules).
// Runs its real output against fake-figma.js:  node --test packages/ui/figma/lib/*.test.js
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createFakeFigma } from './fake-figma.js';

const print = (file, ...args) => execFileSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { encoding: 'utf8' });
const SCRIPT = print('date-picker-stage.js', 'all'), CHECK = print('date-picker-stage.js', 'all', '--check');
const FIELD = [print('field-parts-stage.js'), print('text-field-stage.js')];
const COUNTS = { 'Calendar Day': 32, 'Calendar Month': 8, 'Calendar Heading': 6, Calendar: 4, 'Date Picker Popup': 1, 'Date Picker': 42 };
const NAMES = Object.keys(COUNTS);

const owners = (f, name) => f.figma.root.findAll((n) => ['COMPONENT_SET', 'COMPONENT'].includes(n.type) && n.parent.type !== 'COMPONENT_SET' && n.name.replace(/( \(old\))+$/, '') === name);
const own = (n) => [n, ...(n.type === 'INSTANCE' ? [] : n.children.flatMap(own))];
// The key of a text property may change, so links are compared by name.
const refs = (n) => Object.entries(n.refs ?? {}).map(([k, x]) => [k, x.split('#')[0]]).sort();
const look = (f) => NAMES.map((name) => { const [owner] = owners(f, name); return own(owner).map((n) => [n.id, n === owner || n.name, n.boundVariables, n.fills, n.strokes, n.style, n.characters, refs(n), n !== owner && [n.x, n.y]]); });
const nodes = (f) => f.figma.all.filter((n) => n.type !== 'INSTANCE').length;
const at = (n, path) => path.split('/').reduce((x, name) => x?.children.find((c) => c.name === name), n);
const variantOf = (f, set, name) => owners(f, set)[0].children.find((c) => c.name === name);
const DAY = 'Size=Medium, Mark=Text, Selected=False, State=Default';

async function built() {
  const f = createFakeFigma();
  await f.seed(['Search', 'Info', 'X', 'Circle Alert', 'Calendar', 'Chevron Left', 'Chevron Right', 'Chevron Down', 'Chevron Up'].map((n) => `Icon/${n}`), ['Extra Small', 'Small', 'Medium', 'Large']);
  await f.seedSet('Button', ['Variant=Default, Size=Medium, Shape=Rounded, Selected=False, State=Default'], { Label: ['TEXT', ''] });
  const buttons = await f.seedSet('Icon Button', ['Small', 'Medium'].flatMap((size) => ['Default', 'Hovered', 'Disabled'].map((state) => `Variant=Tertiary, Size=${size}, Shape=Rounded, Selected=False, State=${state}`)));
  const [icon] = owners(f, 'Icon');
  for (const c of buttons.children) c.appendChild(Object.assign(icon.children[0].createInstance(), { name: 'Icon' }));
  f.figma.getLocalEffectStylesAsync = async () => [{ id: 'S:Floating', name: 'Elevation/Shadow/Floating' }];
  await f.page('Text Field');
  for (const script of FIELD) await f.run(script);
  await f.page('Date Picker');
  await f.run(SCRIPT);
  return f;
}
/** Two days on a page: one with its own texts, one with those of the component. */
async function used(f) {
  const page = await f.page('Usage'), main = variantOf(f, 'Calendar Day', DAY), days = [main.createInstance(), main.createInstance()];
  for (const day of days) page.appendChild(day);
  const key = (name) => f.propKey(owners(f, 'Calendar Day')[0], name);
  days[0].setProperties({ [key('Number')]: '8', [key('Mark Text')]: '△', [key('Today')]: true });
  return () => days.map((day) => ['Number', 'Mark Text', 'Today'].map((n) => day.componentProperties[key(n)].value));
}
const TEXTS = [['8', '△', true], ['15', '○', false]];

test('created once, and a second run changes nothing', async () => {
  const f = await built(), before = look(f), count = nodes(f);
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => (o.type === 'COMPONENT' ? 1 : o.children.length))), Object.values(COUNTS).map((n) => [n]));
  assert.deepEqual((await f.run(CHECK)).changes, []);
  assert.deepEqual((await f.run(SCRIPT)).changes, []);
  assert.deepEqual([look(f), nodes(f)], [before, count]);
});

test('January 2027: the 1st is a Friday, the 15th is chosen, the 6th is today', async () => {
  const f = await built(), weeks = at(variantOf(f, 'Calendar', 'Size=Medium, View=Days'), 'Body/Weeks').children;
  const value = (day, name) => day.componentProperties[f.propKey(owners(f, 'Calendar Day')[0], name)].value;
  const days = weeks.flatMap((week) => week.children);
  assert.deepEqual([weeks.length, days.length, days.findIndex((d) => d.name === 'Day'), days.filter((d) => d.name === 'Day').length], [6, 42, 5, 31]);
  assert.deepEqual(days.filter((d) => value(d, 'Today')).map((d) => value(d, 'Number')), ['6']);
  assert.deepEqual(days.filter((d) => d.main.name.includes('Selected=True')).map((d) => value(d, 'Number')), ['15']);
});

test('the colors and sizes are those of the approved page', async () => {
  const f = await built(), names = new Map((await f.figma.variables.getLocalVariablesAsync()).map((x) => [x.id, x.name]));
  // --check compares with the same script, so a value the script forgets would pass it.
  const paint = (n, what = 'fills') => n[what].map((p) => names.get(p.boundVariables.color.id)).join(), bound = (n, ...keys) => keys.map((k) => names.get(n.boundVariables[k]?.id));
  for (const c of owners(f, 'Calendar Day')[0].children) {
    const isChosen = c.name.includes('Selected=True'), isOff = c.name.includes('Unavailable'), isHovered = c.name.includes('Hovered');
    const ink = isChosen ? 'Inverse' : isOff ? 'Disabled' : 'Default';
    const ground = isChosen ? `Color/Background/Brand/Bold${isHovered ? '/Hovered' : ''}` : isHovered ? 'Color/Background/Neutral/Subtle/Hovered' : '';
    assert.deepEqual([paint(at(c, 'Content/Number Box/Number')), paint(at(c, 'Dot')), paint(c), ...bound(c, 'topLeftRadius')], [`Color/Text/${ink}`, `Color/Icon/${ink}`, ground, 'Dimension/Radius/Full'], c.name);
    assert.deepEqual([c.width, c.height], c.name.includes('Large') ? [44, 44] : [40, 40], c.name);
    assert.deepEqual([!!at(c, 'Focus Ring'), !!at(c, 'Content/Number Box/Line'), !!at(c, 'Content/Mark')], [c.name.includes('Focused'), isOff, c.name.includes('Mark=Text')], c.name);
  }
  const [popup] = owners(f, 'Date Picker Popup');
  assert.deepEqual([paint(popup), paint(popup, 'strokes'), ...bound(popup, 'topLeftRadius', 'paddingTop')], ['Elevation/Surface/Overlay', 'Color/Border/Subtle', 'Dimension/Radius/400', 'Dimension/Space/400']);
});

for (const [place, move] of Object.entries({
  'inside the document frame': (f, owner) => { const frame = f.figma.createFrame(); owner.parent.appendChild(frame); frame.appendChild(owner); },
  'renamed "(old)"': (f, owner) => { owner.name += ' (old)'; },
})) test(`updated in place when all are ${place}`, async () => {
  const f = await built(), texts = await used(f), before = look(f), all = NAMES.map((n) => owners(f, n)[0]);
  for (const owner of all) { move(f, owner); owner.description = 'Older'; }
  all[0].children[0].setBoundVariable('topLeftRadius', null); all[4].strokes = [];
  const count = nodes(f);
  await f.run(SCRIPT);
  assert.equal(nodes(f), count, 'no node was created');
  assert.deepEqual(NAMES.map((n) => owners(f, n).map((o) => [o.id, o.name])), all.map((o, i) => [[o.id, NAMES[i]]]));
  assert.deepEqual(look(f), before);
  assert.deepEqual(texts(), TEXTS);
});

for (const [what, edit] of Object.entries({
  'the style of a text': (f) => { at(variantOf(f, 'Calendar Day', DAY), 'Content/Mark').style = 'S:Font/Label/MD'; },
  'the color of a text': (f) => { at(variantOf(f, 'Calendar Day', DAY), 'Content/Number Box/Number').fills = []; },
  'the link of a text': (f) => { at(variantOf(f, 'Calendar Day', DAY), 'Content/Mark').componentPropertyReferences = {}; },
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

test('two candidates stop the script before anything is written', async () => {
  const f = await built(), before = look(f);
  await f.seedSet('Calendar Day (old)', ['A=1'], {});
  owners(f, 'Calendar Day')[0].name = 'Calendar Day (old)';
  await assert.rejects(f.run(SCRIPT), /more than one candidate/);
  assert.deepEqual(look(f), before);
});
