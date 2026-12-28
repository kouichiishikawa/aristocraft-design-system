import assert from 'node:assert/strict';
import { test } from 'node:test';
import { casesOf, uncovered } from './cases.js';
import { compareVariant } from './compare.js';

// A button of 32px with 12px on each side, as reader.js saves it and as measure.js reads it.
const INK = 'Color/Text/Default', GROUND = 'Color/Background/Neutral/Default';
const figma = () => ({
  n: 'Size=Small', t: 'COMPONENT', w: 60, h: 32, dir: 'H', pad: '0 12 0 12', gap: 4, align: 'CENTER CENTER', sizing: 'HF', rad: '8 8 8 8', smooth: 0.6,
  fill: [[GROUND, '#12100d', 0.05]], bound: { paddingLeft: 'Dimension/Space/300', radius: 'Dimension/Radius/200' },
  c: [{ n: 'Label', t: 'TEXT', w: 36, h: 20, sizing: 'HH', fill: [[INK, '#12100d', 1]], style: 'Font/Label/MD', text: 'Save', c: [] }],
});
const text = { fontFamily: 'f', fontSize: '14px', fontWeight: '500', lineHeight: '20px', letterSpacing: 'normal', underline: false };
const box = { shown: true, fill: 'rgba(18, 16, 13, 0.055)', stroke: null, strokeWidths: [0, 0, 0, 0], radii: [12.8, 12.8, 12.8, 12.8], smooth: true, shadow: 'none', opacity: '1', color: 'rgb(18, 16, 13)', tokens: {}, string: 'Save', others: [], total: 1, ...text };
const read = (over) => ({ light: { ...box, ...over }, dark: { ...box, ...over, fill: 'rgba(248, 246, 244, 0.03)', color: 'rgb(248, 246, 244)' }, names: { ...box, fill: 'GROUND', color: 'INK', paddingLeft: 11, borderLeft: 1, radii: [1.6, 1.6, 1.6, 1.6] } });
const code = () => ({ '': read({ x: 0, y: 0, w: 62, h: 32 }), Label: read({ x: 12, y: 6, w: 38, h: 20, isText: true, textWidth: 38 }) });
const names = { color: { GROUND, INK }, px: { 12: 'Dimension/Space/300', 1: 'Dimension/Radius/200', '14px': 'Font/Label/MD', '20px': 'Font/Label/MD', normal: 'Font/Label/MD' }, weight: { 500: 'Font/Label/MD' }, family: { f: 'Font/Label/MD' } };
const nameOf = (kind, value) => names[kind]?.[value] ?? null;
const variables = { variables: { [INK]: '#12100d|#f8f6f4', [GROUND]: '#12100d/0.05|#f8f6f4/0.03' }, styles: { 'Font/Label/MD': '14|20px|0%|Medium|NONE' } };
const wrong = (f, c = code(), layers = { '': { at: '' }, Label: { at: '' } }) =>
  compareVariant({ figma: f, code: c, spec: { layers }, switches: {}, variables, nameOf }).checks.filter((x) => !x.ok).map((x) => `${x.layer}|${x.key}`);
const change = (edit) => { const f = figma(); edit(f); return f; };

test('the same button has no difference, although its text is 2px wider in the browser', () => assert.deepEqual(wrong(figma()), []));

test('a size that is off by 1px is found', () => {
  assert.deepEqual(wrong(change((f) => { f.h = 33; })), ['|h', 'Label|y']);
  assert.deepEqual(wrong(change((f) => { f.pad = '0 13 0 13'; })), ['|w', 'Label|x']);
  assert.deepEqual(wrong(change((f) => { f.rad = '12 12 12 12'; })), ['|角丸']);
});

test('one corner or one side is enough', () => {
  assert.deepEqual(wrong(change((f) => { f.rad = '8 8 20 8'; })), ['|角丸']);
  const c = code();
  c[''].light.strokeWidths = c[''].dark.strokeWidths = [0, 0, 1, 0];
  c[''].light.stroke = c[''].dark.stroke = 'rgb(18, 16, 13)';
  assert.deepEqual(wrong(figma(), c), ['|線', '|線の太さ']);
});

test('what only the code has is found: opacity, a shadow, a variable, a size in dark mode', () => {
  const only = (edit) => { const c = code(); edit(c['']); return wrong(figma(), c); };
  assert.deepEqual(only((l) => { l.light.opacity = l.dark.opacity = '0.2'; }), ['|不透明度']);
  assert.deepEqual(only((l) => { l.dark.opacity = '0.2'; }), ['|不透明度']);
  assert.deepEqual(only((l) => { l.light.shadow = l.dark.shadow = 'rgb(255, 0, 0) 0px 1px 2px 0px'; }), ['|影', '|影の値']);
  assert.deepEqual(only((l) => { l.dark.h = 40; }), ['|h']);
  assert.deepEqual(only((l) => { l.dark.stroke = 'rgb(255, 0, 0)'; l.dark.strokeWidths = [1, 1, 1, 1]; }), ['|線', '|線の太さ']);
  assert.deepEqual(wrong(change((f) => { delete f.fill; }), { ...code(), '': { ...code()[''], light: { ...code()[''].light, fill: 'rgba(0, 0, 0, 0)' }, names: { ...code()[''].names, fill: null } } }), ['|塗り']);
  assert.deepEqual(wrong(change((f) => { delete f.bound.paddingLeft; })), ['|左の余白の変数']);
});

test('what only dark mode changes in a text, or hides, is found', () => {
  const only = (edit) => { const c = code(); edit(c.Label.dark, c); return wrong(figma(), c); };
  assert.deepEqual(only((d) => { d.fontWeight = '900'; }), ['Label|太さ']);
  assert.deepEqual(only((d) => { d.letterSpacing = '1.4px'; }), ['Label|字間']);
  assert.deepEqual(only((d) => { d.underline = true; }), ['Label|下線']);
  assert.deepEqual(only((d) => { d.shown = false; }), ['Label|layer']);
  assert.deepEqual(only((d, c) => { delete c.Label.dark; }), ['Label|layer']);
});

test('a shadow is compared by its name and by its value in both modes', () => {
  const shadow = 'rgba(0, 0, 0, 0.08) 0px 4px 8px 0px, rgba(0, 0, 0, 0.16) 0px 12px 24px -4px', dark = shadow.replaceAll(/0\.08|0\.16/g, '0.45');
  const f = change((x) => { x.effect = 'Floating'; });
  const all = { ...variables, variables: { ...variables.variables, 'Floating/Layer 1': '#000000/0.08|#000000/0.45', 'Floating/Layer 2': '#000000/0.16|#000000/0.45' }, effects: { Floating: 'DROP_SHADOW 0 4 8 0 #000000/0.08, DROP_SHADOW 0 12 24 -4 #000000/0.16' } };
  const of = (light, inDark) => {
    const c = code();
    c[''] = { light: { ...c[''].light, shadow: light }, dark: { ...c[''].dark, shadow: inDark }, names: { ...c[''].names, shadow: 'F' } };
    return compareVariant({ figma: f, code: c, spec: { layers: { '': { at: '' }, Label: { at: '' } } }, switches: {}, variables: all, nameOf: (kind, v) => (kind === 'shadow' && v === 'F' ? 'Floating' : nameOf(kind, v)) }).checks.filter((x) => !x.ok).map((x) => x.key);
  };
  assert.deepEqual(of(shadow, dark), []);
  assert.deepEqual(of(shadow, 'rgb(255, 0, 0) 100px 100px 200px 0px'), ['影の値']);
  assert.deepEqual(of(shadow, 'none'), ['影の値']);
});

test('the characters of a text are compared', () => {
  assert.deepEqual(wrong(change((f) => { f.c[0].text = 'Delete'; })), ['Label|文字']);
  const c = code();
  c.Label.dark.string = 'Send';
  assert.deepEqual(wrong(figma(), c), ['Label|文字']);
});

test('the line color of every drawn side is compared', () => {
  const lined = (stroke) => { const c = code(); for (const m of ['light', 'dark', 'names']) Object.assign(c[''][m], { stroke, strokeWidths: [1, 1, 1, 1] }); return c; };
  const f = change((x) => { x.stroke = [[null, '#ff0000', 1]]; x.sw = '1 1 1 1'; x.bound.stroke = 'Dimension/Radius/200'; });
  const RED = 'rgb(255, 0, 0)';
  assert.deepEqual(wrong(f, lined([RED, RED, RED, RED])), []);
  assert.deepEqual(wrong(f, lined([RED, RED, 'rgb(0, 0, 255)', RED])), ['|線']);
});

test('a text that keeps its style but has other values is compared by those values', () => {
  assert.deepEqual(wrong(change((f) => { f.c[0].font = 'Inter|Bold|14|20px|0%'; })), ['Label|書体', 'Label|太さ']);
  assert.deepEqual(wrong(change((f) => { f.c[0].font = 'f|Medium|15|20px|0%'; })), ['Label|文字の大きさ']);
  assert.deepEqual(wrong(change((f) => { f.c[0].bound = { fontSize: 'Typography/Size/300' }; })), ['Label|fontSizeの変数']);
});

test('a second paint, a second corner and a look that only one side has are found', () => {
  assert.deepEqual(wrong(change((f) => { f.fill.push(['X', '#ff0000', 1]); })), ['|塗り', '|塗りの変数']);
  assert.deepEqual(wrong(change((f) => { f.fill = ['GRADIENT_LINEAR']; })), ['|塗り', '|塗りの変数']);
  assert.deepEqual(wrong(change((f) => { f.odd = ['blend MULTIPLY']; })), ['|ほかの見た目']);
  const only = (edit) => { const c = code(); edit(c['']); return wrong(figma(), c); };
  assert.deepEqual(only((l) => { l.names.radii = [1.6, 1.6, 99, 1.6]; }), ['|角丸の変数']);
  assert.deepEqual(only((l) => { l.dark.others = ['filter blur(2px)']; }), ['|ほかの見た目']);
  assert.deepEqual(only((l) => { l.light.smooth = l.dark.smooth = [1.8, 1.8, 1.8, 0]; }), ['|角丸', '|角のなめらかさ']);
});

test('an opacity may not differ by 0.02, also when a parent has it', () => {
  const only = (key, value) => { const c = code(); c[''].light[key] = c[''].dark[key] = value; return wrong(change((f) => { f.op = 0.8; f.c[0].op = 1; }), c); };
  assert.ok(only('opacity', '0.82').includes('|不透明度'));
  assert.ok(!only('opacity', '0.8').includes('|不透明度'));
  assert.deepEqual(wrong(change((f) => { f.op = 0.8; }), (() => { const c = code(); for (const m of ['light', 'dark']) { c[''][m].opacity = '0.8'; c[''][m].total = c.Label[m].total = 0.8; } return c; })()), []);
});

test('a ring that the browser draws around a layer without one is found', () => {
  const layers = { '': { at: '' }, Label: { at: '' }, 'Focus Ring': { at: '', ring: true } };
  assert.deepEqual(wrong(figma(), { ...code(), 'Focus Ring': read({ x: -2, y: -2, w: 66, h: 36 }) }, layers), ['Focus Ring|layer']);
});

test('an icon is compared by what is painted', () => {
  const f = change((x) => { x.c = [{ n: 'Icon', t: 'INSTANCE', w: 16, h: 16, sizing: 'FF', ink: [[INK, '#12100d', 1]], c: [] }]; });
  const of = (...inks) => {
    const at = { x: 12, y: 8, w: 16, h: 16 }, one = read({ ...at, inks }), c = { '': read({ x: 0, y: 0, w: 40, h: 32 }), Icon: one };
    one.dark.inks = inks.map(() => 'rgb(248, 246, 244)');
    one.names.inks = inks.length ? ['INK'] : [];
    return wrong(f, c, { '': { at: '' }, Icon: { at: '' } });
  };
  assert.deepEqual(of('rgb(18, 16, 13)'), []);
  assert.deepEqual(of('rgb(255, 0, 0)'), ['Icon|アイコンの色']);
  assert.deepEqual(of(), ['Icon|アイコンの色', 'Icon|アイコンの色の変数']);
  assert.deepEqual(of('rgb(18, 16, 13)', 'rgb(255, 0, 0)'), ['Icon|アイコンの色']);
});

test('a variant that no configuration draws, and a layer that none shows, are reported', () => {
  const tree = change((f) => { f.c.push({ n: 'Icon', t: 'FRAME', w: 16, h: 16, hidden: 1, refs: { visible: 'Show Icon' }, c: [] }); });
  const set = { name: 'Button', variants: { 'Size=Small': tree } };
  const missing = (configs) => uncovered(set, casesOf(set, { configs }), { layers: {} }).map((m) => `${m.variant}|${m.layer}`);
  assert.deepEqual(missing([{ switches: { 'Show Icon': true } }]), []);
  assert.deepEqual(missing([{ switches: {} }]), ['Size=Small|Icon']);
  assert.deepEqual(missing([{ switches: { 'Show Other': true } }]), ['Size=Small|']);
});

test('a color is found by its value and by its variable', () => {
  assert.deepEqual(wrong(change((f) => { f.c[0].fill = [[INK, '#1c55e0', 1]]; })), ['Label|文字の色']);
  assert.deepEqual(wrong(change((f) => { f.fill = [['Color/Background/Disabled', '#12100d', 0.05]]; })), ['|塗り', '|塗りの変数']);
});

test('the dark color is compared too', () => {
  const c = code();
  c.Label.dark.color = 'rgb(255, 255, 255)';
  assert.deepEqual(wrong(figma(), c), ['Label|文字の色']);
});

test('another variable with the same value is found', () => {
  assert.deepEqual(wrong(change((f) => { f.bound.paddingLeft = 'Dimension/Size/300'; })), ['|左の余白の変数']);
  assert.deepEqual(wrong(change((f) => { f.c[0].style = 'Font/Label/LG'; })), ['Label|文字の大きさ', 'Label|行の高さ', 'Label|字間', 'Label|太さ', 'Label|Text Style']);
});

test('a layer that only one side draws is found, and one without an entry is reported', () => {
  const c = code();
  delete c.Label;
  assert.deepEqual(wrong(figma(), c), ['|w', 'Label|layer']); // without the measured width, the button is 2px narrower
  const { left } = compareVariant({ figma: figma(), code: code(), spec: { layers: { '': { at: '' } } }, switches: {}, variables, nameOf });
  assert.deepEqual(left.filter((l) => !l.why).map((l) => l.layer), ['Label']);
});
