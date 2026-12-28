import { ArrowRight } from 'lucide-react';
import { Button, Icon, IconButton, Tag, TextArea, TextField } from '../../../src/index.ts';
import { BUTTON, ICON_BUTTON, lookOf } from './button.jsx';
import { TAG } from './label.jsx';
import { SAMPLE_COUNT, SAMPLE_WIDTH, SIZE, label, lower, nested, support } from './shared.js';

const root = { at: '', omit: { 幅の変数: SAMPLE_WIDTH } };
const noop = () => {};
/** docs/components/text-field.md: 16 in the small and the medium field, 20 in the large one. */
const slotIcon = (v) => <Icon icon={ArrowRight} size={v.Size === 'Large' ? 'md' : 'sm'} />;
const PLACEHOLDER = 'フォームの見本';

/** The value of Figma's `Filled`, and what the two fields share. */
const fieldProps = ({ v, on, text }, box) => ({
  label: text('Field Label/Label') ?? 'ラベル',
  required: on('Required'),
  description: v.State === 'Invalid' ? undefined : text('Support Text/Message/Support'),
  error: v.State === 'Invalid' ? text('Support Text/Message/Support') : undefined,
  disabled: v.State === 'Disabled', readOnly: v.State === 'Read Only', shape: lower(v.Shape),
  placeholder: v.Filled === 'True' ? PLACEHOLDER : text(`${box}/Placeholder`),
  value: v.Filled === 'True' ? text(`${box}/Value`) : '', onValueChange: noop,
  showCount: on('Show Count'), maxLength: 1000,
});
const TOP = '.TextArea-slot:not(.TextArea-bottom)';
const ROWS = { h: 'コードは入力欄の全体。高さはContentで比べる' };
const countIsText = { omit: { x: '文字数の幅は中の数字で変わる', 文字: SAMPLE_COUNT } };

export default {
  'Text Field': {
    root: '.Field-root',
    states: { Hovered: { '.Field-box': 'hover' }, Focused: { input: 'focus' } },
    configs: [{}, { switches: { Required: true, 'Show Before': true, 'Show After': true, 'Show Count': true } }, { switches: { 'Clear Button': true }, only: ['Field', 'Field/Value', 'Field/Clear Button'] }],
    layers: {
      '': root, ...label,
      Field: { at: '.Field-box', line: '::before' },
      'Field/Before': { at: '.TextField-before' }, 'Field/Before/Icon': { at: '.TextField-before svg' },
      'Field/Placeholder': { at: 'input', text: 'control', from: '::placeholder' },
      'Field/Value': { at: 'input', text: 'control' },
      'Field/Clear Button': { at: '.TextField-clear svg' },
      'Field/After': { at: '.TextField-after' }, 'Field/After/Icon': { at: '.TextField-after svg' },
      ...support(), 'Support Text/Count': { at: '.Field-count', ...countIsText },
    },
    render: (c) => <TextField {...fieldProps(c, 'Field')} size={SIZE[c.v.Size]} clearable={c.on('Clear Button')} before={c.on('Show Before') && slotIcon(c.v)} after={c.on('Show After') && slotIcon(c.v)} />,
    code: {
      component: 'TextField', html: ['placeholder'],
      props: { Size: 'size', Shape: 'shape', Filled: null, Placeholder: 'placeholder', Value: 'value', 'Show Label': 'hideLabel', 'Show Before': 'before', 'Show After': 'after', Before: 'before', After: 'after', 'Clear Button': 'clearable', 'Show Support Text': 'description' },
      states: { Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' },
    },
  },
  'Field Label': {
    root: '.Field-label',
    configs: [{}, { switches: { Required: true } }],
    layers: { '': { ...label['Field Label'], at: '' }, Label: { at: '' }, Required: { at: '.Field-required' } },
    render: ({ on, text }) => <TextField label={text('Label')} required={on('Required')} />,
    code: { component: 'TextField', props: { Label: 'label', Required: 'required' } },
  },
  'Support Text': {
    root: '.Field-support',
    configs: [{}, { switches: { 'Show Count': true } }],
    layers: Object.fromEntries(Object.entries(support('')).map(([k, r]) => [k.replace(/^\//, ''), k === '' ? root : k === '/Count' ? { ...r, ...countIsText } : r])),
    render: ({ v, on, text }) => <TextField label="例" description={v.State === 'Invalid' ? undefined : text('Message/Support')} error={v.State === 'Invalid' ? text('Message/Support') : undefined} showCount={on('Show Count')} maxLength={1000} />,
    code: { component: 'TextField', props: { Text: 'description', 'Show Count': 'showCount', Count: 'maxLength' }, states: { Invalid: 'error' } },
  },
  'Text Area': {
    root: '.Field-root',
    states: { Hovered: { '.Field-box': 'hover' }, Focused: { textarea: 'focus' } },
    configs: [{}, { switches: { Required: true, 'Show Top': true, 'Show Bottom': true, 'Show Count': true } }, { switches: { 'Min 3 Rows': false } }],
    layers: {
      '': root, ...label,
      Field: { at: '.Field-box', line: '::before' },
      'Field/Top': { at: TOP }, ...nested('Field/Top/Tag', `${TOP} .Tag-tag`, TAG),
      'Field/Content': { at: 'textarea' },
      'Field/Content/Placeholder': { at: 'textarea', text: 'block', from: '::placeholder', omit: ROWS },
      'Field/Content/Value': { at: 'textarea', text: 'block', omit: ROWS },
      'Field/Content/3 Rows': { skip: '高さを3行に保つための、見えない文字。コードはmin-height。高さはContentで比べる' },
      'Field/Bottom': { at: '.TextArea-bottom' },
      ...nested('Field/Bottom/Icon Button', '.TextArea-bottom .IconButton-iconButton', ICON_BUTTON),
      ...nested('Field/Bottom/Button', '.TextArea-bottom .Button-button:not(.IconButton-iconButton)', BUTTON),
      ...support(), 'Support Text/Count': { at: '.Field-count', ...countIsText },
    },
    render: (c) => (
      <TextArea
        {...fieldProps(c, 'Field/Content')}
        minRows={c.on('Min 3 Rows') ? 3 : 1}
        top={c.on('Show Top') && <Tag onRemove={noop}>{c.text('Field/Top/Tag/Label')}</Tag>}
        bottom={c.on('Show Bottom') && <><IconButton label="例" icon={ArrowRight} {...lookOf(c.main('Field/Bottom/Icon Button'))} /><Button {...lookOf(c.main('Field/Bottom/Button'))}>{c.text('Field/Bottom/Button/Label')}</Button></>}
      />
    ),
    code: {
      component: 'TextArea', html: ['placeholder'],
      props: { Shape: 'shape', Filled: null, Placeholder: 'placeholder', Value: 'value', 'Show Label': 'hideLabel', 'Show Top': 'top', 'Show Bottom': 'bottom', Top: 'top', Bottom: 'bottom', 'Min 3 Rows': 'minRows', 'Show Support Text': 'description' },
      states: { Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' },
    },
  },
};
