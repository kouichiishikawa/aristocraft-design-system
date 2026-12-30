import { ArrowRight } from 'lucide-react';
import { Select } from '../../../src/index.ts';
import { FILLS, FRAME_ONLY, SAMPLE_WIDTH, SIZE, label, lower, nested, support } from './shared.js';

const BOX = { '': { at: '' }, Mark: { at: 'svg' } };
const ITEM = {
  '': { at: '', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH } }, // the ring
  Row: { at: '.SelectList-row' },
  'Row/Icon Box': { skip: FRAME_ONLY }, 'Row/Icon Box/Icon': { at: '.SelectList-icon svg' },
  'Row/Text': { at: '.SelectList-text' },
  'Row/Text/Label': { at: '[id$=label]' },
  'Row/Text/Description': { at: '.SelectList-description' },
  'Row/Check Slot': { skip: FRAME_ONLY }, 'Row/Check Slot/Check': { at: '.SelectList-check svg' },
  'Row/Control Box': { skip: FRAME_ONLY }, ...nested('Row/Control Box/Control', '.Choice-control', BOX),
};
const ARROW = { at: '.SelectList-down' };
const POINTED = '測るときにマウスを乗せている。Select Itemで比べる';
const OPEN = [['click', '{case} button'], ['hover', '.SelectList-popup:visible .SelectList-item:last-child']];

/** The option to look at is the first; the last one takes the highlight away from it. */
const itemSelect = ({ v, on, text }) => {
  const multiple = v.Multiple === 'True', selected = v.Selected === 'True';
  const option = { value: 'a', label: text('Row/Text/Label'), disabled: v.State === 'Disabled', icon: on('Show Icon') ? ArrowRight : undefined, description: on('Show Description') ? text('Row/Text/Description') : undefined };
  return <Select label="例" size={SIZE[v.Size]} multiple={multiple} value={multiple ? (selected ? ['a'] : []) : selected ? 'a' : ''} options={[option, { value: 'b', label: 'ほか' }]} />;
};

export default {
  Select: {
    root: '.Field-root',
    states: { Hovered: { '.Select-trigger': 'hover' }, Focused: { '.Select-trigger': 'focus focus-visible' } },
    steps: { Open: OPEN },
    configs: [{}, { switches: { Required: true, 'Show Icon': true } }],
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
      Field: { at: '.Select-trigger', line: '::before' },
      'Field/Icon': { at: '.Select-line svg' },
      'Field/Placeholder': { at: '.Select-value' }, 'Field/Value': { at: '.Select-value' },
      'Field/Chevron Slot': { at: '.Select-chevron' }, 'Field/Chevron Slot/Chevron': { at: '.Select-chevron svg' },
      ...support(),
    },
    render: ({ v, on, text }) => (
      <Select
        label={text('Field Label/Label')} required={on('Required')} description={v.State !== 'Invalid' && text('Support Text/Message/Support')} error={v.State === 'Invalid' && text('Support Text/Message/Support')}
        size={SIZE[v.Size]} shape={lower(v.Shape)} disabled={v.State === 'Disabled'} readOnly={v.State === 'Read Only'}
        placeholder={text('Field/Placeholder')} value={v.Filled === 'True' ? 'a' : ''} options={[{ value: 'a', label: text('Field/Value') ?? '例', icon: on('Show Icon') ? ArrowRight : undefined }]}
      />
    ),
    code: {
      component: 'Select',
      props: { Size: 'size', Shape: 'shape', Filled: null, Placeholder: 'placeholder', Value: 'value', 'Show Label': 'hideLabel', 'Show Icon': 'options', 'Show Support Text': 'description' },
      states: { Open: null, Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' },
    },
  },
  'Select Item': {
    scope: 'page', root: '.SelectList-item', width: 248, // the list has 4px on each side
    steps: { '*': OPEN, Highlighted: [OPEN[0], OPEN[1], ['hover', '.SelectList-popup:visible .SelectList-item']], Focused: [...OPEN, ['press', '.SelectList-popup:visible .SelectList-item:last-child', 'ArrowUp']] },
    configs: [{}, { switches: { 'Show Icon': true, 'Show Description': true } }],
    layers: ITEM, render: itemSelect,
    code: { component: 'Select', also: 'SelectOption', props: { Size: 'size', Multiple: 'multiple', Selected: 'value', Label: 'label', Description: 'description', 'Show Description': 'description', 'Show Icon': 'icon' }, states: { Highlighted: null, Focused: null, Disabled: 'disabled' } },
  },
  'Select Group Label': {
    scope: 'page', root: '.SelectList-heading', width: 248, steps: { '*': OPEN },
    layers: { '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, Label: { at: '', omit: { w: FILLS } } },
    render: ({ v, text }) => <Select label="例" size={SIZE[v.Size]} options={[{ label: text('Label'), options: [{ value: 'a', label: '例' }] }]} />,
    code: { component: 'Select', also: 'SelectOptionGroup', props: { Size: 'size', Label: 'label' } },
  },
  'Select Popup': {
    scope: 'page', root: '.SelectList-popup', steps: { '*': [OPEN[0], ['hover', '.SelectList-popup:visible .SelectList-item:first-child']] },
    configs: [{}, { switches: { 'Show Scroll Down': true }, only: ['Scroll Down', 'Scroll Down/Chevron'] }],
    layers: {
      '': { at: '', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH, 最大の高さの変数: 'コードは画面の空きとの小さいほうを取る `min()`。名前を引けないので、SelectList.module.cssで見る' }, tokens: Object.fromEntries(['Top', 'Right', 'Bottom', 'Left'].map((s, i) => [`${'上右下左'[i]}の余白の変数`, { at: '.SelectList-list', css: `padding${s}` }])) },
      Items: { at: '.SelectList-list', omit: Object.fromEntries('xywh'.split('').map((k) => [k, FRAME_ONLY])) },
      ...Object.assign({}, ...[1, 2, 3, 4].map((n) => nested(`Items/Select Item#${n}`, `.SelectList-item:nth-child(${n})`, ITEM))),
      'Items/Select Item#1': { at: '.SelectList-item:first-child', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH, 塗り: POINTED, 塗りの変数: POINTED } },
      'Scroll Up': { skip: '下の矢印と同じCSS。下だけを比べる' },
      'Scroll Down': { ...ARROW, omit: { x: '枠線の内側か外側かの違い。面の色が同じで見えない', y: '一覧の高さで変わる', w: '枠線の内側か外側かの違い。面の色が同じで見えない', 角丸: 'コードは外側の面が角を切り取る', 角のなめらかさ: 'コードは外側の面が角を切り取る', 角丸の変数: 'コードは外側の面が角を切り取る' } },
      'Scroll Down/Chevron': { at: '.SelectList-down svg', omit: { x: FRAME_ONLY, y: '一覧の高さで変わる' } },
    },
    render: ({ on, text, main }) => {
      const list = [1, 2, 3, 4].map((n) => ({ value: String(n), label: text(`Items/Select Item#${n}/Row/Text/Label`) }));
      const more = on('Show Scroll Down') ? Array.from({ length: 12 }, (_, i) => ({ value: `m${i}`, label: '例' })) : [];
      const chosen = [1, 2, 3, 4].find((n) => main(`Items/Select Item#${n}`).Selected === 'True');
      return <Select label="例" value={String(chosen ?? '')} options={[...list, ...more]} />;
    },
  },
};
