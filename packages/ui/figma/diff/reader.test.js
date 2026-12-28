import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { openPage, splitPages, unpack } from './snapshot.js';

/** Runs reader.js as use_figma does, on a page with one component that holds one text. */
async function readText(name, characters) {
  const text = { id: '1:3', name, type: 'TEXT', width: 40, height: 20, x: 0, y: 0, visible: true, opacity: 1, fills: [], strokes: [], characters, fontName: { family: 'Inter', style: 'Regular' }, fontSize: 14, lineHeight: { unit: 'AUTO' }, letterSpacing: { unit: 'PERCENT', value: 0 }, textDecoration: 'NONE', textTruncation: 'DISABLED' };
  const part = { id: '1:2', name: 'Part', type: 'COMPONENT', width: 40, height: 20, x: 0, y: 0, visible: true, opacity: 1, fills: [], strokes: [], children: [text], componentPropertyDefinitions: {} };
  const page = { id: '1:1', name: 'Part', children: [part], loadAsync: async () => {}, findAllWithCriteria: () => [part] };
  text.parent = part;
  part.parent = page;
  const run = new (async () => {}).constructor('figma', 'PAGES', 'DATA', readFileSync(new URL('./reader.js', import.meta.url), 'utf8'));
  const { packed } = await run({ mixed: Symbol('mixed'), getNodeByIdAsync: async () => page }, ['1:1'], true);
  const [saved] = splitPages(unpack(packed));
  return openPage({ page: {}, ...saved }).sets[0].variants.Part.c[0];
}

test('text and names come back as they are in Figma, also the characters that the packing uses', async () => {
  for (const s of ['Use `value`', `"quoted" ^ and 'single'`, 'back\\slash \\u0060', '日本語\n2行目', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'.repeat(4)]) {
    const node = await readText(s, s);
    assert.deepEqual([node.n, node.text], [s, s]);
  }
});
