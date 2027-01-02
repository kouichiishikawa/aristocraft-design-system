import { ArrowRight } from 'lucide-react';
import { Button, IconButton } from '../../../src/index.ts';
import { FRAME_ONLY, SIZE, lower, statesOf } from './shared.js';

const before = { at: 'svg:first-child:not(:last-child)' }, after = { at: 'svg:last-child' }, spinner = { at: '.Spinner-spinner' };
// In a pill the icons sit in slots (lib/slot.js), in the other shape directly in the button.
export const BUTTON = {
  '': { at: '' },
  'Icon Before': before,
  'Icon Before Slot': { skip: FRAME_ONLY },
  'Icon Before Slot/Icon Before': before,
  Label: { at: '.Button-label' },
  'Icon After': after,
  'Icon After Slot': { skip: FRAME_ONLY },
  'Icon After Slot/Icon After': after,
  Spinner: spinner,
  'Spinner Slot': { skip: FRAME_ONLY },
  'Spinner Slot/Spinner': spinner,
  'Focus Ring': { at: '', ring: true },
};
export const ICON_BUTTON = { '': { at: '' }, Icon: { at: 'svg' }, Spinner: BUTTON.Spinner, 'Focus Ring': BUTTON['Focus Ring'] };

export const lookOf = (v) => ({ variant: lower(v.Variant), size: SIZE[v.Size], shape: lower(v.Shape), pressed: v.Selected === 'True' || undefined, disabled: v.State === 'Disabled', loading: v.State === 'Loading' });

export default {
  Button: {
    root: '.Button-button',
    states: statesOf('.Button-button'),
    configs: [{}, { switches: { 'Icon Before': true, 'Icon After': true } }, { switches: { 'Icon After': true } }], // Loading has no Icon Before
    layers: BUTTON,
    render: ({ v, on, text }) => <Button {...lookOf(v)} iconBefore={on('Icon Before') ? ArrowRight : undefined} iconAfter={on('Icon After') ? ArrowRight : undefined}>{text('Label')}</Button>,
    code: {
      component: 'Button',
      props: { Variant: 'variant', Size: 'size', Shape: 'shape', Selected: 'pressed', 'Icon Before': 'iconBefore', 'Icon After': 'iconAfter', Label: 'children' },
      states: { Disabled: 'disabled', Loading: 'loading' },
    },
  },
  'Icon Button': {
    root: '.Button-button',
    states: statesOf('.Button-button'),
    layers: ICON_BUTTON,
    render: ({ v }) => <IconButton label="例" icon={ArrowRight} {...lookOf(v)} />,
    code: {
      component: 'IconButton', html: ['disabled'],
      props: { Variant: 'variant', Size: 'size', Shape: 'shape', Selected: 'pressed' },
      states: { Disabled: 'disabled', Loading: 'loading' },
      
    },
  },
  'Focus Ring': {
    root: '.Button-button',
    states: { undefined: { '.Button-button': 'focus focus-visible' } },
    layers: { '': { at: '', ring: true, omit: { w: '大きさは付ける相手で決まる', h: '大きさは付ける相手で決まる', 角丸: '角丸は付ける相手で決まる' } } },
    render: () => <Button>例</Button>,
  },
};
