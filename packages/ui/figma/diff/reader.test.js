import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { openPage, splitPages, unpack } from './snapshot.js';

const MIXED = Symbol('mixed');
/** Runs reader.js as use_figma does, on a page with one component that holds one text, and returns what is saved of the text. */
async function readText(name, characters, over = {}, styles = {}) {
  const text = { id: '1:3', name, type: 'TEXT', width: 40, height: 20, x: 0, y: 0, visible: true, opacity: 1, fills: [], strokes: [], characters, fontName: { family: 'Inter', style: 'Regular' }, fontSize: 14, lineHeight: { unit: 'AUTO' }, letterSpacing: { unit: 'PERCENT', value: 0 }, textDecoration: 'NONE', textTruncation: 'DISABLED', ...over };
  const part = { id: '1:2', name: 'Part', type: 'COMPONENT', width: 40, height: 20, x: 0, y: 0, visible: true, opacity: 1, fills: [], strokes: [], children: [text], componentPropertyDefinitions: {} };
  const page = { id: '1:1', name: 'Part', children: [part], loadAsync: async () => {}, findAllWithCriteria: () => [part] };
  text.parent = part;
  part.parent = page;
  const run = new (async () => {}).constructor('figma', 'PAGES', 'DATA', readFileSync(new URL('./reader.js', import.meta.url), 'utf8'));
  const { packed } = await run({ mixed: MIXED, getNodeByIdAsync: async () => page, getStyleByIdAsync: async (id) => styles[id], variables: { getVariableByIdAsync: async (id) => ({ name: `Variable ${id}` }) } }, ['1:1'], true);
  const [saved] = splitPages(unpack(packed));
  return openPage({ page: {}, ...saved }).sets[0].variants.Part.c[0];
}

test('text and names come back as they are in Figma, also the characters that the packing uses', async () => {
  for (const s of ['Use `value`', `"quoted" ^ and 'single'`, 'back\\slash \\u0060', '日本語\n2行目', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'.repeat(4)]) {
    const node = await readText(s, s);
    assert.deepEqual([node.n, node.text], [s, s]);
  }
});

test('an underline that is not a plain line is an odd look', async () => {
  assert.equal((await readText('Label', 'Save', { textDecoration: 'NONE', textDecorationStyle: null })).odd, undefined);
  assert.equal((await readText('Label', 'Save', { textDecoration: 'UNDERLINE', textDecorationStyle: 'SOLID' })).odd, undefined);
  assert.deepEqual((await readText('Label', 'Save', { textDecoration: 'UNDERLINE', textDecorationStyle: 'WAVY' })).odd, ['textDecorationStyle WAVY']);
});

const FONT = { fontName: { family: 'Inter', style: 'Medium' }, fontSize: 14, lineHeight: { unit: 'PIXELS', value: 20 }, letterSpacing: { unit: 'PERCENT', value: 0 }, boundVariables: { fontSize: { id: 'a' } } };
const STYLES = { S: { name: 'Font/Label/MD', ...FONT } };
const styled = (over) => readText('Label', 'Save', { textStyleId: 'S', ...FONT, boundVariables: { fontSize: [{ id: 'a' }] }, ...over }, STYLES);

test('a text with a style is saved with the style alone, unless it has a font of its own', async () => {
  const plain = await styled({});
  assert.deepEqual([plain.style, plain.font, plain.bound], ['Font/Label/MD', undefined, undefined]);
  assert.equal((await styled({ fontName: { family: 'Inter', style: 'Bold' } })).font, 'Inter|Bold|14|20px|0%');
  assert.equal((await styled({ fontSize: 15 })).font, 'Inter|Medium|15|20px|0%');
  assert.equal((await styled({ letterSpacing: { unit: 'PERCENT', value: 2 } })).font, 'Inter|Medium|14|20px|2%');
  assert.equal((await styled({ fontName: MIXED })).font, 'mixed|mixed|14|20px|0%');
  assert.deepEqual((await styled({ boundVariables: { fontSize: [{ id: 'b' }] } })).bound, { fontSize: 'Variable b' });
});

test('mixed paints, effects without a style and unusual looks are kept', async () => {
  const saved = await readText('Label', 'Save', {
    fills: MIXED, rotation: 90, textCase: 'UPPER', blendMode: 'MULTIPLY',
    effects: [{ type: 'DROP_SHADOW', visible: true, offset: { x: 0, y: 4 }, radius: 8, spread: 0, blendMode: 'NORMAL', color: { r: 0, g: 0, b: 0, a: 0.08 } }],
  });
  assert.deepEqual(saved.fill, ['mixed']);
  assert.deepEqual(saved.odd, ['blendMode MULTIPLY', 'rotation 90', 'textCase UPPER']);
  assert.deepEqual(saved.fx, [['DROP_SHADOW 0 4 8 0', [null, '#000000', 0.08]]]);
});
