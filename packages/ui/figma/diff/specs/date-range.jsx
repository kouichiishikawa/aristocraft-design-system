import { CalendarDate } from '@internationalized/date';
import { useLayoutEffect, useRef } from 'react';
import { DateRangePicker } from '../../../src/index.ts';
import { PickerFooter } from '../../../src/components/DateRangePicker/PickerFooter.tsx';
import { rangeWordsOf } from '../../../src/components/DateRangePicker/words.ts';
import { BUTTON, ICON_BUTTON } from './button.jsx';
import { Alone, calendarOf, day } from './date.jsx';
import { FILLS, SAMPLE_WIDTH, SIZE, label, nested, support } from './shared.js';

const nothing = () => {};
const words = rangeWordsOf('ja-JP');
const january = (date) => new CalendarDate(2027, 1, date);
const BAND = 'Figmaは日ごとに帯の一部を置く。コードは週ごとに1本の帯（`.band`）を日の下に敷く。場所・色・線・角丸は `DateRangePicker.stories.tsx` で検査する';
const GAP = 'コードは、間隔4に、打つ場所の終わりのすき間2（カーソルの分）を足して6にする';
const OUTER = '日と帯をまとめる枠。見た目は中のDayで比べる';
const PRESS = 'コードは、欄の高さいっぱいを押せるようにする。文字の位置で比べる';
const rangeDay = { '': { at: '', omit: { ...day[''].omit, 塗り: OUTER, 塗りの変数: OUTER, 角丸: OUTER, 角丸の変数: OUTER } }, ...nested('Day', '', day), Band: { skip: BAND } };
const calendarRange = calendarOf(rangeDay, ['Day']);
export const footer = {
  '': { at: '' },
  Summary: { at: '.PickerFooter-summary' }, 'Summary/Value': { at: '.PickerFooter-summary > span', omit: { w: FILLS } },
  ...nested('Clear', '.Button-button:nth-last-child(2)', BUTTON), ...nested('Confirm', '.Button-button:last-child', BUTTON),
};
const DATE = { text: 'control', empty: '::placeholder' };

/** The 15th in the part of the range that `v` asks for: the first day of the week is chosen so that it is in the right column. */
function OneDay({ v }) {
  const root = useRef(null);
  const [start, end] = { None: [null, null], Start: [15, 21], End: [11, 15] }[v.Range] ?? [13, 17];
  const isPreview = v.Preview === 'True';
  useLayoutEffect(() => {
    if (!isPreview) return;
    const last = [...root.current.querySelectorAll('.Calendar-day')].find((e) => e.querySelector('.Calendar-number').textContent === String(end));
    last.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  }, [isPreview, end]);
  return (
    <div ref={root} style={{ width: '100%' }}>
      <Alone
        size={SIZE[v.Size]} value="2027-01-15" words={words} firstDayOfWeek={{ 'Week Start': 5, 'Week End': 6 }[v.Range] ?? 0}
        range={{ start: start && january(start), end: end && !isPreview ? january(end) : null, stopsAtUnavailable: true, words }}
      />
    </div>
  );
}
const code = (props = {}, states = {}) => ({ component: 'DateRangePicker', props, states });

export default {
  'Date Range Picker': {
    root: '.Field-root',
    states: { Hovered: { '.Field-box': 'hover' }, Focused: { input: 'focus' } },
    steps: { Open: [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
      Field: { at: '.Field-box', line: '::before' },
      'Field/Dates': { at: '.DateRangePicker-dates', omit: { 間隔の変数: GAP, y: PRESS, h: PRESS } },
      'Field/Dates/Start': { at: '.DateRangePicker-date:first-child input', ...DATE },
      'Field/Dates/To': { at: '.DateRangePicker-dates > [aria-hidden]' },
      'Field/Dates/End': { at: '.DateRangePicker-date:last-child input', ...DATE },
      ...nested('Field/Calendar Button', '.TextField-after button', ICON_BUTTON),
      ...support(),
    },
    render: ({ v, text }) => {
      const invalid = v.State === 'Invalid', help = text('Support Text/Message/Support');
      const day = (side) => text(`Field/Dates/${side}`).replaceAll('/', '-');
      // A range in the wrong order is no value: it is only there while it is typed. The example takes the two days in order.
      const [start, end] = [day('Start'), day('End')].sort();
      return (
        <DateRangePicker
          label={text('Field Label/Label')} size={SIZE[v.Size]} disabled={v.State === 'Disabled'} readOnly={v.State === 'Read Only'}
          description={invalid ? undefined : help} error={invalid ? help : undefined}
          value={v.Filled === 'True' ? { start, end } : { start: '', end: '' }}
        />
      );
    },
    code: code({ Size: 'size', Filled: null, 'Show Label': 'hideLabel', 'Show Support Text': 'description' }, { Hovered: null, Focused: null, Open: null, Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' }),
  },
  'Calendar Range': {
    root: '.Calendar-calendar', width: 311, layers: calendarRange,
    render: ({ v }) => <Alone size={SIZE[v.Size]} value="2027-01-13" words={words} range={{ start: january(13), end: january(21), stopsAtUnavailable: true, words }} />,
    code: code({ Size: null }),
  },
  'Date Range Popup': {
    scope: 'page', root: '.DatePicker-popup', steps: { '*': [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    configs: [{}, { switches: { 'Show Presets': true } }],
    layers: {
      '': { at: '', line: '::before' },
      Body: { at: '.DatePicker-scroll', tokens: { 間隔の変数: { at: '.DateRangePicker-panel', css: 'rowGap' } } },
      'Body/Presets': { at: '.DateRangePicker-presets' },
      ...Object.assign({}, ...[1, 2, 3].map((i) => nested(`Body/Presets/Button#${i}`, `.DateRangePicker-presets > :nth-child(${i})`, BUTTON))),
      ...nested('Body/Calendar', '.Calendar-calendar', calendarRange),
      ...nested('Footer', '.PickerFooter-footer', footer),
      'Footer/Summary/Value': { at: '.PickerFooter-summary > span', omit: { w: FILLS, 文字: 'コードは、折り返す所を決めるために「1月13日〜21日」と「（8泊）」に分ける。文字は `DateRangePicker.stories.tsx` で検査する' } },
    },
    render: ({ on, text }) => (
      <DateRangePicker
        label="例" value={{ start: '2027-01-13', end: '2027-01-21' }} today="2027-01-06" countLabel={({ nights }) => `${nights}泊`}
        presets={on('Show Presets') ? [1, 2, 3].map((i) => ({ label: text(`Body/Presets/Button#${i}/Label`), value: { start: '2027-01-04', end: '2027-01-05' } })) : undefined}
      />
    ),
    code: code({ 'Show Presets': 'presets' }),
  },
  'Picker Footer': {
    root: '.PickerFooter-footer', width: 312, layers: footer,
    render: ({ v, text }) => <div style={{ width: '100%' }}><PickerFooter words={words} canClear canConfirm={v.Ready === 'True'} onClear={nothing} onConfirm={nothing} summary={<span>{text('Summary/Value')}</span>} /></div>,
    code: code({ Ready: null, Summary: null }),
  },
  'Calendar Range Day': {
    root: '.Calendar-day[tabindex="0"]', width: 320, layers: rangeDay,
    render: ({ v }) => <OneDay v={v} />,
    code: code({ Size: null, Range: null, Preview: null }),
  },
};
