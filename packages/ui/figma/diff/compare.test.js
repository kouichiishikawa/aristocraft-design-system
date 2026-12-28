import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareVariant } from './compare.js';

// A button of 32px with 12px on each side, as reader.js saves it and as measure.js reads it.
const INK = 'Color/Text/Default', GROUND = 'Color/Background/Neutral/Default';
const figma = () => ({
  n: 'Size=Small', t: 'COMPONENT', w: 60, h: 32, dir: 'H', pad: '0 12 0 12', gap: 4, align: 'CENTER CENTER', sizing: 'HF', rad: '8 8 8 8', smooth: 0.6,
  fill: [[GROUND, '#12100d', 0.05]], bound: { paddingLeft: 'Dimension/Space/300', radius: 'Dimension/Radius/200' },
  c: [{ n: 'Label', t: 'TEXT', w: 36, h: 20, sizing: 'HH', fill: [[INK, '#12100d', 1]], style: 'Font/Label/MD', c: [] }],
});
const text = { fontFamily: 'f', fontSize: '14px', fontWeight: '500', lineHeight: '20px', letterSpacing: 'normal', underline: false };
const box = { shown: true, fill: 'rgba(18, 16, 13, 0.055)', stroke: null, strokeWidth: 0, radius: 12.8, smooth: true, shadow: 'none', opacity: '1', color: 'rgb(18, 16, 13)', tokens: {}, ...text };
const read = (over) => ({ light: { ...box, ...over }, dark: { ...box, ...over, fill: 'rgba(248, 246, 244, 0.03)', color: 'rgb(248, 246, 244)' }, names: { ...box, fill: 'GROUND', color: 'INK', paddingLeft: 11, borderLeft: 1, radius: 1.6 } });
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
