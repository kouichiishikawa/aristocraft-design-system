import { DateTimePicker } from '../../../src/index.ts';
import { ICON_BUTTON } from './button.jsx';
import { SAMPLE_WIDTH, SIZE, label, nested, support } from './shared.js';

const INPUT = { at: 'input:not([type=hidden])', text: 'control' };
const date = {
  '': { at: '' }, 'Text Field': { at: '' },
  'Text Field/Field': { at: '.Field-box', line: '::before' },
  'Text Field/Field/Placeholder': { ...INPUT, from: '::placeholder' }, 'Text Field/Field/Value': INPUT,
  'Text Field/Field/After': { at: '.TextField-after' }, ...nested('Text Field/Field/After/Calendar Button', '.TextField-after button', ICON_BUTTON),
};
const time = {
  '': { at: '' }, Field: { at: '.Select-trigger', line: '::before' },
  'Field/Placeholder': { at: '.Select-value' }, 'Field/Value': { at: '.Select-value' },
  'Field/Chevron Slot': { at: '.Select-chevron' }, 'Field/Chevron Slot/Chevron': { at: '.Select-chevron svg' },
};

export default {
  'Date Time Picker': {
    root: '.Field-root',
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
      Fields: { at: '.DateTimePicker-fields' },
      ...nested('Fields/Date', '.DateTimePicker-date', date), ...nested('Fields/Time', '.DateTimePicker-time', time),
      ...support(),
    },
    render: ({ v, text }) => {
      const invalid = v.State === 'Invalid', help = text('Support Text/Message/Support');
      return (
        <DateTimePicker
          label={text('Field Label/Label')} size={SIZE[v.Size]} disabled={v.State === 'Disabled'} readOnly={v.State === 'Read Only'}
          description={invalid ? undefined : help} error={invalid ? help : undefined} value={v.Filled === 'True' ? '2027-01-15T13:00' : ''}
        />
      );
    },
    code: { component: 'DateTimePicker', props: { Size: 'size', Filled: null, 'Show Label': 'hideLabel', 'Show Support Text': 'description' }, states: { Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' } },
  },
};
