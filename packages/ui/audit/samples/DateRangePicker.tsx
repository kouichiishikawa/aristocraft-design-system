import { DateRangePicker } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const INPUT = '[class*="_date_"]:first-child input', LAST = '[class*="_date_"]:last-child input';
const FIELD = ':has(> [class*="_dates_"])', BUTTON = `${FIELD} button`;
const POPUP = '[data-open][role="dialog"]';
const TODAY = '2027-01-06', CLOSED = '2027-01-26';
const STAY = { start: '2027-01-13', end: '2027-01-21' };
const isClosed = (day: string) => day === CLOSED;
const nights = ({ nights }: { nights: number }) => `${nights}泊`;

// The days, the months and the heading are those of DatePicker and are measured there. Here: what a range adds.
const fields = (['default', 'filled', 'hovered', 'focused', 'open', 'invalid', 'disabled', 'readOnly'] as const).map((state): Sample => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state);
  const off = state === 'disabled' ? DISABLED : {};
  return {
    look: '欄', state,
    act: state === 'hovered' ? { do: 'hover', at: INPUT } : state === 'focused' ? { do: 'focus', at: INPUT } : state === 'open' ? { do: 'keys', at: BUTTON, keys: ['Enter'] } : undefined,
    node: <DateRangePicker label="宿泊する日" required description="水曜は休みです。" defaultValue={full ? STAY : undefined} today={TODAY}
      error={state === 'invalid' ? '宿泊する日を入力してください。' : undefined} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
    targets: [
      ...around(state),
      ...([['始まり', INPUT], ['終わり', LAST]] as const).map(([side, at]) => (full ? text(`${side}の日付`, at, off) : text(`${side}の入力例`, at, { fg: { at, prop: 'color', pseudo: '::placeholder' } }))),
      text('間の「〜」', '[class*="_dates_"] > [aria-hidden]', off),
      ...box(state, FIELD),
      ...(state === 'readOnly' ? [] : [icon('カレンダーのアイコン', `${BUTTON} svg`, off)]),
    ],
  };
});

const BAND = '[class*="_band_"]', EDGE = '[role="gridcell"][data-chosen]', INSIDE = '[role="gridcell"][aria-selected="true"]:not([data-chosen])';
const FOOTER = '[class*="_footer_"]', AT = '[role="gridcell"][tabindex="0"]';
const number = (at: string, more?: Partial<Target>) => text('数字', `${at} [class*="_number_"]`, more);
/** The open calendar. `keys` go there from the first day, or from today. */
const calendar = (state: string, value: typeof STAY | undefined, targets: Target[], keys: string[] = []): Sample => ({
  look: 'カレンダー', state, own: 'dialog', act: { do: 'keys', at: BUTTON, keys: ['Enter', ...keys] }, targets,
  node: <DateRangePicker label="宿泊する日" defaultValue={value} today={TODAY} isDateUnavailable={isClosed} countLabel={nights} presets={[{ label: '最初の週末', value: { start: '2027-01-09', end: '2027-01-10' } }]} />,
});
const calendars: Sample[] = [
  calendar('default', STAY, [
    text('下の文', `${FOOTER} p`), text('近道の文字', '[class*="_presets_"] button'), text('「消す」の文字', `${FOOTER} button:nth-last-child(2)`), text('「決定」の文字', `${FOOTER} button:last-child`),
  ]),
  calendar('selected', STAY, [number(EDGE), ground('両端の日の丸', EDGE), ground('帯', BAND), text('期間の中の数字', `${INSIDE} [class*="_number_"]`, { surface: BAND })]),
  calendar('focused', STAY, [ring(AT)]),
  calendar('selected（候補）', undefined, [number(EDGE), line('候補の線', `${BAND}[data-preview]`)], ['Enter', 'ArrowRight', 'ArrowRight']),
  calendar('disabled', undefined, [number('[aria-disabled="true"][role="gridcell"]', DISABLED), text('「消す」の文字', `${FOOTER} button:nth-last-child(2)`, DISABLED), text('「決定」の文字', `${FOOTER} button:last-child`, DISABLED)]),
];

const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'DateRangePicker',
  samples: [...fields, ...calendars],
  keyboard: [
    { id: '打つ', node: (log) => <DateRangePicker label="宿泊する日" onValueChange={({ start, end }) => log(`${start}/${end}`)} />, steps: [
      { keys: ['Tab'], focus: INPUT }, { type: '2027-1-12' }, { keys: ['Tab'], focus: LAST, log: '' }, { type: '2027-1-15' },
      { keys: ['Enter'], focus: LAST, log: '2027-01-12/2027-01-15', has: [INPUT, 'value', '2027/01/12'] }, { keys: ['Tab'], focus: BUTTON },
    ] },
    { id: 'カレンダーで選ぶ', node: (log) => <DateRangePicker label="宿泊する日" today={TODAY} isDateUnavailable={isClosed} onValueChange={({ start, end }) => log(`${start}/${end}`)} />, steps: [
      { keys: ['Tab', 'Tab', 'Tab'], focus: BUTTON }, { keys: ['Enter'], shown: POPUP, focus: AT },
      { keys: ['Enter', 'ArrowDown', 'Enter'], log: '', shown: POPUP, focus: EDGE },
      { keys: ['Tab'], focus: `${FOOTER} button:nth-last-child(2)` }, { keys: ['Tab'], focus: `${FOOTER} button:last-child` },
      { keys: ['Enter'], log: '2027-01-06/2027-01-13', gone: POPUP, focus: BUTTON },
      { keys: ['Space'], shown: POPUP }, { keys: ['Enter', 'Escape'], gone: POPUP, focus: BUTTON, log: '2027-01-06/2027-01-13' },
    ] },
    { id: '読み取り専用', node: () => <DateRangePicker label="宿泊する日" readOnly defaultValue={STAY} />, steps: [{ keys: ['Tab'], focus: INPUT }, { keys: ['Tab'], focus: LAST }] },
  ],
  layout: {
    opens: { at: BUTTON, what: 'dialog' },
    normal: sizes.map((size) => <DateRangePicker key={size} size={size} label="宿泊する日" description="水曜は休みです。" defaultValue={STAY} today={TODAY} countLabel={nights} />),
    long: sizes.map((size) => <DateRangePicker key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} defaultValue={STAY} today={TODAY} countLabel={({ nights, days }) => `${days}日間、${nights}泊の予定`}
      presets={[{ label: '過去7日', value: STAY }, { label: '過去30日', value: STAY }, { label: '今年の初めから今日まで', value: STAY }]} />),
  },
};
export default entry;
