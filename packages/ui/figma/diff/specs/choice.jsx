import { Checkbox, CheckboxGroup, Radio, RadioGroup } from '../../../src/index.ts';
import { FILLS, FRAME_ONLY, SAMPLE_WIDTH, SIZE, label, lower, nested, support } from './shared.js';

const CONTROL = { '': { at: '' }, 'Focus Ring': { at: '', ring: true }, 'Error Ring': { at: '', ring: '::after' } };
const BOX = { ...CONTROL, Mark: { at: 'svg' } };
const CIRCLE = { ...CONTROL, Mark: { at: '.Choice-dot' } };
const gap = { 間隔の変数: { at: '.Choice-label', css: 'columnGap' } };
const option = (control) => ({
  '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH }, tokens: gap },
  'Control Box': { skip: FRAME_ONLY },
  ...nested('Control Box/Control', '.Choice-control', control),
  Text: { skip: FRAME_ONLY }, 'Text/Label Row': { skip: FRAME_ONLY },
  'Text/Label Row/Label': { at: '.Choice-text', omit: { w: FILLS } },
  'Text/Label Row/Required': { at: '.Field-required' },
  ...support('Text/Support Text', false),
});
const group = (name, control) => ({
  '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH }, tokens: { 間隔の変数: { at: '.Choice-group', css: 'rowGap' } } },
  ...label, Options: { at: '.Choice-options' },
  ...Object.assign({}, ...[1, 2, 3].map((n) => nested(`Options/${name}#${n}`, `.Choice-option:nth-child(${n})`, option(control)))),
  ...support(),
});
const states = { Hovered: { '.Choice-label': 'hover' }, Pressed: { '.Choice-label': 'hover active' }, Focused: { '.Choice-control': 'focus focus-visible' } };
const stateProps = (v) => ({ size: SIZE[v.Size], readOnly: v.State === 'Read Only', disabled: v.State === 'Disabled' });

const checkbox = ({ v, on, text }) => (
  <Checkbox
    label={text('Text/Label Row/Label') ?? '例'} {...stateProps(v)} required={on('Required')}
    checked={v.Checked === 'On'} indeterminate={v.Checked === 'Mixed'}
    description={v.State !== 'Invalid' && on('Show Support Text') && text('Text/Support Text/Message/Support')}
    error={v.State === 'Invalid' && (text('Text/Support Text/Message/Support') ?? '例')}
  />
);
const radio = ({ v, on, text }) => (
  <RadioGroup label="例" hideLabel {...stateProps(v)} value={v.Checked === 'On' ? 'a' : null} error={v.State === 'Invalid' && '例'}>
    <Radio value="a" label={text('Text/Label Row/Label') ?? '例'} description={on('Show Support Text') && text('Text/Support Text/Message/Support')} />
  </RadioGroup>
);
const groupProps = ({ v, on, text }) => ({
  label: text('Field Label/Label'), required: on('Field Label/Required'), orientation: lower(v.Orientation), size: SIZE[v.Size],
  description: v.State !== 'Invalid' && text('Support Text/Message/Support'), error: v.State === 'Invalid' && text('Support Text/Message/Support'),
});
const isOn = (c, path) => c.main(path).Checked === 'On';
const VALUES = ['1', '2', '3'];

const code = (component, extra) => ({ component, defaultsFrom: 'ChoiceGroup', props: { Size: 'size', ...extra }, states: { Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' } });

export default {
  Checkbox: {
    // The error text of the code is always there, so both cases show the support text.
    root: '.Choice-option', around: { alignItems: 'stretch' }, states, layers: option(BOX), render: checkbox,
    configs: [{ switches: { 'Show Support Text': true } }, { switches: { 'Show Support Text': true, Required: true } }],
    code: { ...code('Checkbox', { Checked: 'checked', Label: 'label', Required: 'required', 'Show Support Text': 'description' }) },
  },
  'Checkbox Control': { root: '.Choice-control', states, layers: BOX, render: checkbox, code: { ...code('Checkbox', { Checked: 'checked' }) } },
  'Checkbox Group': {
    root: '.Field-root', layers: group('Checkbox', BOX),
    configs: [{}, { switches: { 'Field Label/Required': true } }],
    render: (c) => (
      <CheckboxGroup {...groupProps(c)} value={VALUES.filter((n) => isOn(c, `Options/Checkbox#${n}`))}>
        {VALUES.map((n) => <Checkbox key={n} value={n} label={c.text(`Options/Checkbox#${n}/Text/Label Row/Label`)} />)}
      </CheckboxGroup>
    ),
    code: code('CheckboxGroup', { Orientation: 'orientation', Options: 'children', 'Show Support Text': 'description' }),
  },
  Radio: {
    root: '.Choice-option', states, layers: option(CIRCLE), render: radio,
    configs: [{}, { switches: { 'Show Support Text': true } }],
    code: { ...code('RadioGroup', { Label: 'label', 'Show Support Text': 'description' }), inGroup: { Checked: 'RadioGroupの `value` で決まる' } },
  },
  'Radio Control': { root: '.Choice-control', states, layers: CIRCLE, render: radio, code: { ...code('RadioGroup'), inGroup: { Checked: 'RadioGroupの `value` で決まる' } } },
  'Radio Group': {
    root: '.Field-root', layers: group('Radio', CIRCLE),
    configs: [{}, { switches: { 'Field Label/Required': true } }],
    render: (c) => (
      <RadioGroup {...groupProps(c)} value={VALUES.find((n) => isOn(c, `Options/Radio#${n}`)) ?? null}>
        {VALUES.map((n) => <Radio key={n} value={n} label={c.text(`Options/Radio#${n}/Text/Label Row/Label`)} />)}
      </RadioGroup>
    ),
    code: code('RadioGroup', { Orientation: 'orientation', Options: 'children', 'Show Support Text': 'description' }),
  },
};
