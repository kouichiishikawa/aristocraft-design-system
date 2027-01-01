import { useEffect, useRef } from 'react';
import { DateField } from '../../../src/index.ts';
import { FRAME_ONLY, SAMPLE_WIDTH, SIZE, label, nested, support } from './shared.js';

const INPUT = { at: 'input', text: 'control' };
const box = {
  '': { at: '', omit: { y: FRAME_ONLY, h: FRAME_ONLY, 幅の変数: '幅は枠の側（.DateField-part）が決める' } },
  Field: { at: '.Field-box', line: '::before' },
  'Field/Placeholder': { skip: '入力例は無い。Figmaでは空の文字' }, 'Field/Value': { ...INPUT, at: 'input:not([value=""])' },
  'Field/After': { at: '.TextField-after' }, 'Field/After/Unit': { at: '.TextField-after' },
};
const part = (k) => nested(`Fields/Part ${k}`, `.DateField-part:nth-child(${k})`, { '': { at: '' }, Name: { at: '.DateField-name' }, ...nested('Text Field', '', box) });

/** `2月30日` cannot be given as a value, so it is typed, and the boxes are left. */
function Typed({ texts, ...props }) {
  const root = useRef(null);
  useEffect(() => {
    const inputs = [...root.current.querySelectorAll('input:not([type=hidden])')];
    inputs.forEach((input, i) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, texts[i]);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    inputs.at(-1).dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  }, []);
  return <div ref={root} style={{ display: 'contents' }}><DateField {...props} /></div>;
}

export default {
  'Date Field': {
    root: '.Field-root',
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
      Fields: { at: '.DateField-fields', omit: { w: FRAME_ONLY } }, ...part(1), ...part(2), ...part(3),
      ...support(),
    },
    render: ({ v, text }) => {
      const invalid = v.State === 'Invalid', help = text('Support Text/Message/Support'), isAbove = v.Names === 'Above';
      const props = {
        label: text('Field Label/Label'), size: SIZE[v.Size], disabled: v.State === 'Disabled', readOnly: v.State === 'Read Only', locale: isAbove ? 'en-US' : 'ja-JP',
        words: isAbove ? { month: text('Fields/Part 1/Name'), day: text('Fields/Part 2/Name'), year: text('Fields/Part 3/Name') } : undefined,
      };
      if (invalid && v.Filled === 'True') return <Typed {...props} texts={[1, 2, 3].map((k) => text(`Fields/Part ${k}/Text Field/Field/Value`))} />;
      return <DateField {...props} description={invalid ? undefined : help} error={invalid ? help : undefined} defaultValue={v.Filled === 'True' ? '1990-04-12' : ''} />;
    },
    code: { component: 'DateField', props: { Names: 'words', Size: 'size', Filled: null, 'Name 1': 'words', 'Name 2': 'words', 'Name 3': 'words', 'Show Label': 'hideLabel', 'Show Support Text': 'description' }, states: { Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' } },
  },
};
