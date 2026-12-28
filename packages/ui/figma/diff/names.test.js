import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readCode } from './code-props.js';
import { judge } from './judge.js';
import { compareNames } from './names.js';
import { compareVariables } from './variables.js';

const code = readCode(fileURLToPath(new URL('../../src/components', import.meta.url)));
const axis = (options, def = options[0]) => ({ type: 'VARIANT', default: def, options });
const rule = { props: { Size: 'size', Shape: 'shape', 'Icon Before': 'iconBefore', Label: 'children' }, states: { Disabled: 'disabled' } };
const set = (over) => ({ props: { 'Label#1': { type: 'TEXT' }, 'Icon Before#2': { type: 'BOOLEAN', default: false }, Size: axis(['Medium', 'Small', 'Large']), Shape: axis(['Rounded', 'Pill']), State: axis(['Default', 'Hovered', 'Disabled']), ...over } });
const wrong = (s, r = rule) => compareNames({ set: s, rule: r, props: code.propsOf('Button') }).rows.filter((x) => x.ok === false).map((x) => x.what);

test('the props of the code: values and defaults, through Omit, unions and other files', () => {
  assert.deepEqual(code.propsOf('Button').size, { values: ['sm', 'md', 'lg'], default: 'md' });
  assert.deepEqual(code.propsOf('IconButton').shape.values, ['rounded', 'circle']);
  assert.deepEqual(code.propsOf('Select').multiple.values.toSorted(), ['false', 'true']);
  assert.deepEqual(code.propsOf('AvatarGroup').size.values, ['xs', 'sm', 'md', 'lg']);
});

test('names that agree', () => assert.deepEqual(wrong(set()), []));

test('another name, value, default, order or state is found', () => {
  assert.deepEqual(wrong(set({ Size: axis(['Medium', 'Small', 'Big']) })), ['Size: 値']);
  assert.deepEqual(wrong(set({ Size: axis(['Small', 'Medium', 'Large']) })), ['Size: 既定']);
  assert.deepEqual(wrong(set({ State: axis(['Default', 'Busy']) })), ['State: Busy']);
  assert.deepEqual(wrong(set({ Form: axis(['Rounded', 'Pill']) }), { ...rule, props: { ...rule.props, Form: 'shape' } }), ['Form: 名前']);
  assert.deepEqual(wrong(set({ Tone: axis(['Quiet']) })), ['Tone']);
  const { Size, ...rest } = set().props;
  assert.deepEqual(wrong({ props: { ...rest, Size } }), ['軸の順番']);
});

test('a judgement covers only what it says; the rest stays open, and an unused one is reported', () => {
  const diff = (over) => ({ set: 'Tag', layer: 'Label', key: 'w', variant: 'Size=Small', figma: 10, code: 11, ...over });
  const { judged, open, stale } = judge([diff(), diff({ code: 13 }), diff({ set: 'Badge' })], [{ title: 'a', where: { set: 'Tag', key: 'w', within: 1 } }, { title: 'b', where: { set: 'Link' } }]);
  assert.deepEqual([judged[0].diffs.length, open.length, stale.map((s) => s.title)], [1, 2, ['b']]);
});

test('variables: another value and a missing one are found', () => {
  const variable = (name, Light, Dark) => ({ name, values: { Light, Dark } });
  const tokens = { collections: [{ variables: [variable('A', '#FFFFFF', { alias: 'B' }), variable('B', '#12100D0E', '#12100D0E'), variable('C', 1, 1)] }], textStyles: [], effectStyles: { light: [] } };
  const wrongIn = (variables) => compareVariables({ variables, aliases: { A: '|B' }, styles: {}, effects: {}, bindings: {} }, tokens).filter((c) => !c.ok).map((c) => c.layer);
  assert.deepEqual(wrongIn({ A: '#ffffff|#12100d/0.05', B: '#12100d/0.05', C: '1' }), []);
  assert.deepEqual(wrongIn({ A: '#ffffff', B: '#12100d/0.05' }), ['A', 'C']);
});
