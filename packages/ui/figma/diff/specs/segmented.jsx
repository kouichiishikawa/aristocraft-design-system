import { ArrowRight } from 'lucide-react';
import { SegmentedControl } from '../../../src/index.ts';
import { SIZE, lower, nested } from './shared.js';

const ITEM = {
  '': { at: '', face: '[data-surface]' },
  Icon: { at: 'svg' },
  Label: { at: '.SegmentedControl-label' },
  'Focus Ring': { at: '', ring: true },
};
const ITEMS = [1, 2, 3, 4];
const look = (v) => ({ label: '例', size: SIZE[v.Size], shape: lower(v.Shape), iconOnly: v.Content === 'Icon Only', disabled: v.State === 'Disabled' });

export default {
  'Segmented Control': {
    root: '.SegmentedControl-root',
    configs: [{}, { switches: { 'Show Item 4': true } }, { switches: { 'Show Item 3': false } }],
    layers: { '': { at: '' }, ...Object.assign({}, ...ITEMS.map((n) => nested(`Item ${n}`, `.SegmentedControl-item:nth-of-type(${n})`, ITEM))) },
    render: ({ v, on, text, main, shown }) => {
      const there = ITEMS.filter((n) => n < 3 || on(`Show Item ${n}`));
      const options = there.map((n) => ({ value: String(n), label: text(`Item ${n}/Label`) ?? '例', icon: shown(`Item ${n}/Icon`) ? ArrowRight : undefined }));
      return <SegmentedControl {...look(v)} options={options} value={String(there.find((n) => main(`Item ${n}`).Selected === 'True'))} />;
    },
    code: { component: 'SegmentedControl', props: { Size: 'size', Shape: 'shape', Content: 'iconOnly', 'Show Item 3': 'options', 'Show Item 4': 'options' }, states: { Disabled: 'disabled' } },
  },
  'Segmented Control Item': {
    root: '.SegmentedControl-item', // the first of two
    states: { Hovered: { '.SegmentedControl-item': 'hover' }, Focused: { '.SegmentedControl-item': 'focus focus-visible' } },
    configs: [{}, { switches: { 'Show Icon': false } }],
    layers: ITEM,
    render: ({ v, on, text }) => {
      const icon = v.Content === 'Icon Only' || on('Show Icon') ? ArrowRight : undefined;
      return <SegmentedControl {...look(v)} options={[{ value: 'a', label: text('Label') ?? '例', icon }, { value: 'b', label: '例', icon }]} value={v.Selected === 'True' ? 'a' : 'b'} />;
    },
    code: { component: 'SegmentedControl', props: { Size: 'size', Shape: 'shape', Content: 'iconOnly', Selected: 'value', 'Show Icon': 'options', Label: 'options' }, states: { Disabled: 'disabled' } },
  },
};
