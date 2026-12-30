import { Switch } from '../../../src/index.ts';
import { FRAME_ONLY, SAMPLE_WIDTH, SIZE, nested, support } from './shared.js';

// The width comes from `flex-basis`: with the stand-in values, the padding is wider than `width`.
const TRACK = { '': { at: '', line: '::before', tokens: { 幅の変数: { at: '', css: 'flexBasis' } } }, Thumb: { at: '.Switch-thumb' }, 'Focus Ring': { at: '', ring: true } };
const states = { Hovered: { '.Switch-label': 'hover' }, Pressed: { '.Switch-label': 'hover active' }, Focused: { '.Switch-track': 'focus focus-visible' } };
const render = ({ v, on, text }) => (
  <Switch
    label={text('Text/Label') ?? '例'} size={SIZE[v.Size]} checked={v.Checked === 'On'} readOnly={v.State === 'Read Only'} disabled={v.State === 'Disabled'}
    description={on('Show Support Text') && text('Text/Support Text/Message/Support')}
  />
);
const code = { component: 'Switch', states: { Disabled: 'disabled', 'Read Only': 'readOnly' } };

export default {
  Switch: {
    root: '.Switch-root', around: { alignItems: 'stretch' }, states, render,
    configs: [{}, { switches: { 'Show Support Text': true } }],
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH }, tokens: { 間隔の変数: { at: '.Switch-label', css: 'columnGap' } } },
      Text: { skip: FRAME_ONLY },
      'Text/Label': { at: '.Switch-text' },
      ...support('Text/Support Text', false),
      ...nested('Control', '.Switch-track', TRACK),
    },
    code: { ...code, props: { Size: 'size', Checked: 'checked', Label: 'label', 'Show Support Text': 'description' } },
  },
  'Switch Control': { root: '.Switch-track', states, render, layers: TRACK, code: { ...code, props: { Size: 'size', Checked: 'checked' } } },
};
