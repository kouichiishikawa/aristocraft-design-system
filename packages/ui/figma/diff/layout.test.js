import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layout } from './layout.js';

const box = (over, c = []) => ({ n: 'a', t: 'FRAME', w: 100, h: 20, c, ...over });
const label = (over) => box({ n: 'Label', t: 'TEXT', w: 40, sizing: 'HH', ...over });
const at = (map, path) => { const { x, y, w, h } = map.get(path); return [x, y, w, h]; };

test('the width of the browser replaces the one of a text, and the rest moves with it', () => {
  const tree = box({ dir: 'H', pad: '0 10 0 10', gap: 4, sizing: 'HF', w: 80 }, [label(), box({ n: 'Icon', w: 16, sizing: 'FF', bound: { width: 'x' } })]);
  const map = layout(tree, { text: (p) => (p === 'Label' ? { width: 50, height: 20 } : undefined) });
  assert.deepEqual([at(map, ''), at(map, 'Icon')], [[0, 0, 90, 20], [64, 0, 16, 20]]);
});

test('a switch shows a hidden layer, by its property or by its path', () => {
  const icon = box({ n: 'Icon', w: 16, hidden: 1, sizing: 'FF', bound: { width: 'x' }, refs: { visible: 'Show Icon' } });
  const tree = box({ dir: 'H', gap: 4, sizing: 'HF', w: 40 }, [icon, label()]);
  assert.equal(layout(tree).has('Icon'), false);
  assert.deepEqual(at(layout(tree, { switches: { 'Show Icon': true } }), 'Label'), [20, 0, 40, 20]);
  assert.equal(layout(tree, { switches: { Icon: true } }).has('Icon'), true);
});

test('a row that wraps goes on in the next line', () => {
  const item = (n) => box({ n, t: 'INSTANCE', w: 45, sizing: 'FF' });
  const tree = box({ dir: 'V', sizing: 'FH' }, [box({ n: 'Options', dir: 'H', gap: 8, sizing: 'FH', bound: { counterAxisSpacing: 'gap' } }, [item('1'), item('2'), item('3')])]);
  const map = layout(tree, { valueOf: () => 12 });
  assert.deepEqual([at(map, 'Options/2'), at(map, 'Options/3'), at(map, '')], [[53, 0, 45, 20], [0, 32, 45, 20], [0, 0, 100, 52]]);
});

test('a layer that is pushed out of a frame that clips is not drawn', () => {
  const icon = (n) => box({ n, t: 'INSTANCE', w: 16, sizing: 'FF', bound: { width: 'x' } });
  const slot = box({ w: 16, dir: 'H', align: 'MAX MIN', sizing: 'FH', clip: 1, bound: { width: 'x' } }, [icon('Arrow'), icon('External')]);
  assert.deepEqual([...layout(slot).keys()], ['', 'External']);
});
