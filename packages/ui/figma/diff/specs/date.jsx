import { useLayoutEffect, useRef } from 'react';
import { DatePicker } from '../../../src/index.ts';
import { Calendar } from '../../../src/components/DatePicker/Calendar.tsx';
import { wordsOf } from '../../../src/components/DatePicker/words.ts';
import { ICON_BUTTON } from './button.jsx';
import { FILLS, FRAME_ONLY, SAMPLE_WIDTH, SIZE, label, nested, support } from './shared.js';

const nothing = () => {};
const FRAME = { skip: FRAME_ONLY };
export const CENTER = '文字は真ん中にそろう。コードは枠の幅いっぱいで測る。真ん中は `docs/components/date-picker.md` の画像を目で見て比べた';
const LINE = 'コードは、数字に取り消し線（`text-decoration`）を引く。有無と色は `DatePicker.stories.tsx` のUnavailableで検査する';
const STRUCK = { 'ほかの見た目': LINE };
const DOT = '点は `::after` で描く。場所と色は `DatePicker.stories.tsx` のDotsで検査する';
const ROUND = 'コードの高さは `aspect-ratio` で幅に合わせる。高さの値は比べている';
const NARROW = 'コードの日は、列がマスより狭いとき列に合わせて小さくなる（`max-width: 100%`）。値を置き換えて測るとここが効く。幅の値は比べている';
export const HALO = { at: '', ring: true };
export const day = {
  '': { at: '', omit: { 高さの変数: ROUND, 幅の変数: NARROW } }, Content: FRAME, 'Content/Number Box': FRAME,
  'Content/Number Box/Number': { at: '.Calendar-number', omit: STRUCK }, 'Content/Number Box/Line': { skip: LINE },
  'Content/Mark': { at: '.Calendar-mark' }, Dot: { skip: DOT }, 'Focus Ring': HALO,
};
const month = { '': { at: '', omit: { w: SAMPLE_WIDTH } }, 'Month Box': FRAME, 'Month Box/Month': { at: '.Calendar-number', omit: { ...STRUCK, x: SAMPLE_WIDTH } }, 'Month Box/Line': { skip: LINE }, 'Focus Ring': { ...HALO, omit: { w: SAMPLE_WIDTH } } };
const heading = { '': { at: '' }, Label: { at: '' }, Chevron: { at: '.Calendar-chevron svg' }, 'Focus Ring': HALO };

const EMPTY_CELL = 'コードの空いたマスは、何も描かない';
const blank = { h: EMPTY_CELL, y: EMPTY_CELL, 角丸: EMPTY_CELL, 角丸の変数: EMPTY_CELL, 高さの変数: EMPTY_CELL, 幅の変数: EMPTY_CELL };
/** The days of January 2027: the 1st is in the sixth column. */
const place = (week, i, date = (week - 1) * 7 + i - 5) => date;
/** `layers`: of one day. `inner`: the layers in it that are as large as it. */
const week = (layers, inner = []) => (n) => Object.assign({ [`Body/Weeks/Week ${n}`]: { at: `.Calendar-weeks > :nth-child(${n})` } }, ...Array.from({ length: 7 }, (_, i) => {
  const date = place(n, i + 1), isDay = date >= 1 && date <= 31;
  const before = Array.from({ length: i }, (_, j) => place(n, j + 1)).filter((d) => (d >= 1 && d <= 31) === isDay).length;
  const alone = n > 1 && n < 6; // a layer has a number only next to others of the same name
  const same = alone || Array.from({ length: 7 }, (_, j) => place(n, j + 1)).filter((d) => (d >= 1 && d <= 31) === isDay).length > 1;
  const path = `Body/Weeks/Week ${n}/${isDay ? 'Day' : 'Blank'}${same ? `#${before + 1}` : ''}`;
  const at = `.Calendar-weeks > :nth-child(${n}) > :nth-child(${i + 1} of [role="gridcell"])`;
  if (!isDay) return Object.fromEntries([path, ...inner.map((layer) => `${path}/${layer}`)].map((layer) => [layer, { at, omit: blank }]));
  return nested(path, at, layers);
}));
const names = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [
  [`Body/Weekdays/Weekday#${i + 1}`, { at: `.Calendar-weekday:nth-child(${i + 1})` }],
  [`Body/Weekdays/Weekday#${i + 1}/Name`, { at: `.Calendar-weekday:nth-child(${i + 1})`, omit: { x: CENTER, w: CENTER, ほかの見た目: CENTER } }],
]).flat());
const header = {
  Header: { at: '.Calendar-header' }, 'Header/Heading Area': { at: '.Calendar-headingArea' }, ...nested('Header/Heading Area/Heading', '.Calendar-heading', heading),
  ...nested('Header/Previous', '.Calendar-step:nth-last-child(2)', ICON_BUTTON), ...nested('Header/Next', '.Calendar-step:last-child', ICON_BUTTON),
};
/** `layers`, `inner`: as in `week`. */
export const calendarOf = (layers, inner) => ({
  '': { at: '' }, ...header,
  Body: { at: '.Calendar-days' }, 'Body/Weekdays': { at: '.Calendar-days > .Calendar-week' }, ...names,
  'Body/Weeks': { at: '.Calendar-weeks' }, ...Object.assign({}, ...[1, 2, 3, 4, 5, 6].map(week(layers, inner))),
});
export const calendar = {
  ...calendarOf(day),
  Months: { at: '.Calendar-months' },
  ...Object.assign({}, ...[1, 2, 3, 4].map((row) => ({
    [`Months/Row ${row}`]: { at: `.Calendar-quarter:nth-child(${row})` },
    ...Object.assign({}, ...[1, 2, 3].map((i) => nested(`Months/Row ${row}/Month ${(row - 1) * 3 + i}`, `.Calendar-quarter:nth-child(${row}) > :nth-child(${i})`, month))),
  }))),
};

/** Without the field around it. `today` is the 6th, as in Figma. `months`: the list of months is open. */
export function Alone({ size = 'md', value = '', months = false, ...props }) {
  const current = useRef(null), root = useRef(null);
  useLayoutEffect(() => { if (months) root.current.querySelector('.Calendar-heading').click(); }, [months]);
  return <div ref={root} style={{ width: '100%' }}><Calendar locale="ja-JP" firstDayOfWeek={0} today="2027-01-06" words={wordsOf('ja-JP')} onChoose={nothing} {...{ size, value, current, ...props }} /></div>;
}
const code = (props = {}, states = {}) => ({ component: 'DatePicker', props, states });
const pointed = (at) => ({ Hovered: { [at]: 'hover' }, Focused: { [at]: 'focus focus-visible' } });
const DAY = '.Calendar-week:nth-child(3) > .Calendar-day:nth-child(6)';

export default {
  'Date Picker': {
    root: '.Field-root',
    states: { Hovered: { '.Field-box': 'hover' }, Focused: { input: 'focus' } },
    steps: { Open: [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    layers: {
      '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } },
      ...nested('Text Field', '', {
        '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, ...label,
        Field: { at: '.Field-box', line: '::before' },
        'Field/Placeholder': { at: 'input:not([type=hidden])', text: 'control', from: '::placeholder' }, 'Field/Value': { at: 'input:not([type=hidden])', text: 'control' },
        'Field/After': { at: '.TextField-after' }, ...nested('Field/After/Calendar Button', '.TextField-after button', ICON_BUTTON),
        ...support(),
      }),
    },
    render: ({ v, text }) => {
      const at = (layer) => text(`Text Field/${layer}`), invalid = v.State === 'Invalid', help = at('Support Text/Message/Support');
      return (
        <DatePicker
          label={at('Field Label/Label')} size={SIZE[v.Size]} disabled={v.State === 'Disabled'} readOnly={v.State === 'Read Only'}
          description={invalid ? undefined : help} error={invalid ? help : undefined}
          // The field shows no day that does not exist: here it is the text that counts, so the example takes a real one.
          value={v.Filled === 'True' ? at('Field/Value').replaceAll('/', '-').replace('02-30', '02-28') : ''}
        />
      );
    },
    code: code({ Size: 'size', Filled: null }, { Hovered: null, Focused: null, Open: null, Invalid: 'error', Disabled: 'disabled', 'Read Only': 'readOnly' }),
  },
  Calendar: {
    root: '.Calendar-calendar', width: 311, layers: calendar,
    render: ({ v }) => <Alone size={SIZE[v.Size]} value="2027-01-15" months={v.View === 'Months'} />,
    code: code({ Size: null, View: null }),
  },
  'Date Picker Popup': {
    scope: 'page', root: '.DatePicker-popup', steps: { '*': [['click', '{case} button'], ['hover', '.Calendar-weekday:visible']] },
    layers: { '': { at: '', line: '::before', tokens: Object.fromEntries(['Top', 'Right', 'Bottom', 'Left'].map((s, i) => [`${'上右下左'[i]}の余白の変数`, { at: '.DatePicker-scroll', css: `padding${s}` }])) }, ...nested('Calendar', '.Calendar-calendar', calendar) },
    render: () => <DatePicker label="例" value="2027-01-15" today="2027-01-06" />,
    code: code(),
  },
  'Calendar Day': {
    root: DAY, width: 320, states: pointed(DAY), layers: day,
    render: ({ v, on, text }) => (
      <Alone
        size={SIZE[v.Size]} value={v.Selected === 'True' ? '2027-01-15' : ''} today={on('Today') ? '2027-01-15' : '2027-01-06'}
        renderDay={v.Mark === 'Text' ? () => text('Content/Mark') : undefined} isDateUnavailable={() => v.State === 'Unavailable'}
      />
    ),
    code: code({ Size: null, Mark: 'renderDay', Selected: 'value', 'Show Number': null, Today: 'today', 'Mark Text': 'renderDay', Number: null }, { Unavailable: 'isDateUnavailable' }),
  },
  'Calendar Month': {
    root: '.Calendar-month', states: pointed('.Calendar-month'), layers: month,
    render: ({ v }) => <Alone months value={v.Selected === 'True' ? '2027-01-15' : ''} min={v.State === 'Unavailable' ? '2027-02-01' : undefined} />,
    code: code({ Selected: 'value', Month: null }, { Unavailable: 'min' }),
  },
  'Calendar Heading': {
    root: '.Calendar-heading', states: pointed('.Calendar-heading'), layers: heading,
    render: ({ v }) => <Alone months={v.Open === 'True'} />,
    code: code({ Open: null, Label: null }),
  },
};
