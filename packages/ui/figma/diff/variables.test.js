import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareVariables } from './variables.js';

// The same small set of tokens, as variables-reader.js saves it and as @aristocraft/tokens builds it.
const figma = () => ({
  variables: { 'Color/Red': '#ff0000', 'Color/Text': '#ff0000|#ffffff' }, aliases: { 'Color/Text': 'Color/Red|Color/White' },
  styles: { Body: '14|20px|0%|Regular|NONE' }, effects: { Rest: 'DROP_SHADOW 0 1 2 0 #000000/0.04' }, bindings: { Body: 'Family|Size|', Rest: 'Rest/Layer 1' },
});
const tokens = {
  collections: [{ variables: [{ name: 'Color/Red', values: { Value: '#FF0000' } }, { name: 'Color/Text', values: { Light: { alias: 'Color/Red' }, Dark: { alias: 'Color/White' } } }] }],
  textStyles: [{ name: 'Body', bindings: { fontFamily: 'Family', fontSize: 'Size' }, fontSize: 14, lineHeight: { unit: 'PIXELS', value: 20 }, letterSpacing: { unit: 'PERCENT', value: 0 }, figmaFont: { style: 'Regular' } }],
  effectStyles: { light: [{ name: 'Rest', effects: [{ type: 'DROP_SHADOW', color: '#0000000A', colorVariable: 'Rest/Layer 1', offset: { x: 0, y: 1 }, radius: 2, spread: 0 }] }] },
};
tokens.collections[0].variables.push({ name: 'Color/White', values: { Value: '#FFFFFF' } });
const wrong = (edit = () => {}) => { const f = figma(); f.variables['Color/White'] = '#ffffff'; edit(f); return compareVariables(f, tokens).filter((c) => !c.ok).map((c) => `${c.layer}|${c.key}`); };

test('the same tokens have no difference', () => assert.deepEqual(wrong(), []));

test('another variable with the same value is found in an alias, a Text Style and an Effect Style', () => {
  assert.deepEqual(wrong((f) => { f.aliases['Color/Text'] = 'Color/Rose|Color/White'; }), ['Color/Text|変数の参照先']);
  assert.deepEqual(wrong((f) => { delete f.aliases['Color/Text']; }), ['Color/Text|変数の参照先']);
  assert.deepEqual(wrong((f) => { f.bindings.Body = 'Family||'; }), ['Body|Text Styleの変数']);
  assert.deepEqual(wrong((f) => { f.bindings.Rest = ''; }), ['Rest|Effect Styleの変数']);
});
