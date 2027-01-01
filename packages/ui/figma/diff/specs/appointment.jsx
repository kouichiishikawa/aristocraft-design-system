import { useRef } from 'react';
import { AppointmentPicker } from '../../../src/index.ts';
import { AppointmentCalendar } from '../../../src/components/AppointmentPicker/AppointmentCalendar.tsx';
import { TimeSlots } from '../../../src/components/AppointmentPicker/TimeSlots.tsx';
import { appointmentWordsOf } from '../../../src/components/AppointmentPicker/words.ts';
import { footer } from './date-range.jsx';
import { CENTER, HALO, calendar } from './date.jsx';
import { FRAME_ONLY, SAMPLE_WIDTH, SIZE, label, nested, support } from './shared.js';

const nothing = () => {};
const FRAME = { skip: FRAME_ONLY };
const words = appointmentWordsOf('ja-JP');
const LINE = 'コードは、時間に取り消し線（`text-decoration`）を引く。有無は `AppointmentPicker.stories.tsx` で検査する';
const TIMES = ['10:00', '10:30', '11:00', '13:00', '13:30', '14:00'].map((time) => ({ time, disabled: time === '10:00' || time === '14:00' }));

const slot = {
  '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, 'Time Box': FRAME,
  'Time Box/Time': { at: '' }, 'Time Box/Line': { skip: LINE }, 'Focus Ring': HALO,
};
const slots = {
  '': { at: '' }, Title: { at: '.TimeSlots-title' },
  Times: { at: '.TimeSlots-times' },
  ...Object.assign({}, ...[1, 2].map((row) => ({
    [`Times/Row ${row}`]: FRAME,
    ...Object.assign({}, ...[1, 2, 3].map((i) => nested(`Times/Row ${row}/Time Slot#${i}`, `.TimeSlots-slot:nth-of-type(${(row - 1) * 3 + i})`, slot))),
  }))),
  Message: { at: '.TimeSlots-message' }, 'Message/Spinner': { at: '[class*=Spinner-]' }, 'Message/Note': { at: '.TimeSlots-note', omit: { x: CENTER, w: CENTER, ほかの見た目: CENTER } },
};
const panel = { '': { at: '' }, ...nested('Calendar', '.Calendar-calendar', calendar), ...nested('Time Slots', '.TimeSlots-root', slots) };

function Alone(props) {
  const current = useRef(null);
  return <div style={{ width: '100%' }}><AppointmentCalendar locale="ja-JP" firstDayOfWeek={0} today="2027-01-06" times={() => TIMES} onChange={nothing} {...{ words, current, ...props }} /></div>;
}
const code = (props = {}, states = {}) => ({ component: 'AppointmentPicker', props, states });

export default {
  'Appointment Picker': {
    root: '.Field-root',
    states: { Hovered: { '.Select-trigger': 'hover' }, Focused: { '.Select-trigger': 'focus focus-visible' } },
    steps: { Open: [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
      Field: { at: '.Select-trigger', line: '::before' },
      'Field/Placeholder': { at: '.Select-value' }, 'Field/Value': { at: '.Select-value' },
      'Field/Icon Slot': { at: '.AppointmentPicker-icon' }, 'Field/Icon Slot/Icon': { at: '.AppointmentPicker-icon svg' },
      ...support(),
    },
    render: ({ v, text }) => {
      const invalid = v.State === 'Invalid', help = text('Support Text/Message/Support');
      return (
        <AppointmentPicker
          label={text('Field Label/Label')} size={SIZE[v.Size]} disabled={v.State === 'Disabled'} readOnly={v.State === 'Read Only'}
          description={invalid ? undefined : help} error={invalid ? help : undefined}
          value={v.Filled === 'True' ? '2027-01-15T13:00' : ''} times={() => TIMES}
        />
      );
    },
    code: code({ Size: 'size', Filled: null, Placeholder: 'words', Value: 'value', 'Show Label': 'hideLabel', 'Show Support Text': 'description' }, { Hovered: null, Focused: null, Open: null, Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' }),
  },
  'Appointment Calendar': {
    root: '.AppointmentPicker-panel', width: 311, layers: panel,
    render: ({ v }) => <Alone size={SIZE[v.Size]} value={{ date: '2027-01-15', time: '13:00' }} />,
    code: code({ Size: null }),
  },
  'Appointment Popup': {
    scope: 'page', root: '.DatePicker-popup', steps: { '*': [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    layers: {
      '': { at: '', line: '::before' }, Body: { at: '.DatePicker-scroll' },
      ...nested('Body/Appointment Calendar', '.AppointmentPicker-panel', panel),
      ...nested('Footer', '.PickerFooter-footer', footer),
    },
    render: () => <AppointmentPicker label="例" value="2027-01-15T13:00" today="2027-01-06" times={() => TIMES} />,
    code: code(),
  },
  'Time Slots': {
    root: '.TimeSlots-root', width: 280, layers: slots,
    render: ({ v }) => (
      <div style={{ width: '100%' }}>
        <TimeSlots
          locale="ja-JP" words={words} onChoose={nothing} time="13:00"
          date={v.Status === 'No Day' ? '' : '2027-01-15'} times={{ Empty: [], Loading: null }[v.Status] === undefined ? TIMES : { Empty: [], Loading: null }[v.Status]}
        />
      </div>
    ),
    code: code({ Title: null, Status: null }),
  },
  'Time Slot': {
    root: '.TimeSlots-slot', width: 280, layers: slot,
    states: { Hovered: { '.TimeSlots-slot': 'hover' }, Focused: { '.TimeSlots-slot': 'focus focus-visible' } },
    render: ({ v, text }) => (
      <div style={{ width: '100%' }}>
        <TimeSlots
          locale="ja-JP" words={words} onChoose={nothing} date="2027-01-15" time={v.Selected === 'True' ? '13:00' : ''}
          times={[{ time: text('Time Box/Time'), disabled: v.State === 'Unavailable' }, { time: '14:00' }]}
        />
      </div>
    ),
    code: code({ Selected: 'value', Time: 'times' }, { Hovered: null, Focused: null, Unavailable: 'times' }),
  },
};
