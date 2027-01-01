import { AppointmentPicker, type AppointmentTime } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const FIELD = '[role="combobox"]', POPUP = '[data-open][role="dialog"]', FOOTER = '[class*="_footer_"]';
const AT = '[role="gridcell"][tabindex="0"]', TIME = '[role="radio"]';
const TODAY = '2027-01-06', CLOSED = '2027-01-12', VISIT = '2027-01-15T13:00';
const TIMES: AppointmentTime[] = [{ time: '10:00', disabled: true }, { time: '10:30' }, { time: '11:00' }, { time: '13:00' }, { time: '13:30' }];
const timesOf = (date: string) => (date === '2027-01-16' ? [] : date === '2027-01-18' ? null : TIMES);
const isClosed = (day: string) => day === CLOSED;
const open = { today: TODAY, times: timesOf, isDateUnavailable: isClosed };

const fields = (['default', 'filled', 'hovered', 'focused', 'open', 'invalid', 'disabled', 'readOnly'] as const).map((state): Sample => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state);
  const off = state === 'disabled' ? DISABLED : {};
  return {
    look: '欄', state,
    act: state === 'hovered' ? { do: 'hover', at: FIELD } : state === 'focused' ? { do: 'focus', at: FIELD } : state === 'open' ? { do: 'keys', at: FIELD, keys: ['Enter'] } : undefined,
    node: <AppointmentPicker {...open} label="来店の日時" required description="日曜はお休みです。" defaultValue={full ? VISIT : ''}
      error={state === 'invalid' ? '来店の日時を選んでください。' : undefined} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
    targets: [
      ...around(state), text(full ? '選んだ日時' : '選ぶ前の文字', `${FIELD} [class*="_value_"]`, off), ...box(state, FIELD),
      ...(state === 'readOnly' ? [] : [icon('カレンダーのアイコン', `${FIELD} > span:last-child svg`, off)]),
    ],
  };
});

// The days, the months and the heading are those of DatePicker and are measured there. Here: the times below.
const FREE = `${TIME}:not([data-disabled], [data-checked])`, CHOSEN = `${TIME}[data-checked]`, TAKEN = `${TIME}[data-disabled]`;
const TITLE = '[class*="_title_"]:not(h2)', NOTE = '[class*="_note_"]';
const edge = (at: string, more: Partial<Target> = {}) => line('時間の枠', at, undefined, { rule: 'reference', why: '時間が文字で書いてあるので、枠は無くても押す所が分かる', ...more });
const times: Record<string, Target[]> = {
  default: [text('時間の題名', TITLE), text('時間', FREE), edge(FREE)],
  selected: [text('時間', CHOSEN), ground('選んだ時間の面', CHOSEN)],
  disabled: [text('時間', TAKEN, DISABLED), edge(TAKEN, DISABLED)],
};
/** The open calendar. `keys` go there from the chosen day, or from today. */
const calendar = (state: string, value: string, targets: Target[], keys: string[] = []): Sample => ({
  look: '時間の並び', state, own: 'dialog', act: { do: 'keys', at: FIELD, keys: ['Enter', ...keys] }, targets,
  node: <AppointmentPicker {...open} label="来店の日時" defaultValue={value} />,
});
const calendars: Sample[] = [
  calendar('default', VISIT, [...times.default!, text('下の文', `${FOOTER} p`), text('「消す」の文字', `${FOOTER} button:nth-last-child(2)`), text('「決定」の文字', `${FOOTER} button:last-child`)]),
  calendar('selected', VISIT, times.selected!),
  calendar('disabled', VISIT, times.disabled!),
  calendar('focused', VISIT, [ring(CHOSEN)], ['Tab']),
  calendar('default（日を選ぶ前）', '', [text('時間の代わりの文', NOTE)]),
  calendar('default（空きが無い日）', VISIT, [text('時間の代わりの文', NOTE)], ['ArrowRight', 'Enter']),
  calendar('loading', VISIT, [text('時間の代わりの文', NOTE), { ...icon('確認中の印', '[class*="_spinner_"]'), rule: 'reference', why: '同じことが隣に文で書いてある' }], ['ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'Enter']),
];

// On the page it has no surface of its own: also the days are measured, on every surface.
const DAY = '[role="gridcell"]', number = (at: string, more?: Partial<Target>) => text('日の数字', `${at} [class*="_number_"]`, more);
const inline = (['default', 'selected', 'focused', 'invalid', 'disabled'] as const).map((state): Sample => ({
  look: 'ページに置く形', state,
  act: state === 'focused' ? { do: 'focus', at: CHOSEN } : undefined,
  node: <AppointmentPicker inline {...open} label="来店の日時" required description="日曜はお休みです。" defaultValue={VISIT} error={state === 'invalid' ? 'この時間は埋まりました。' : undefined} disabled={state === 'disabled'} />,
  targets: {
    default: [...around(state), ...times.default!, number(`${DAY}[tabindex="-1"]:not([aria-disabled])`), text('曜日', '[role="columnheader"]')],
    selected: [...times.selected!, number(`${DAY}[aria-selected="true"]`), ground('選んだ日の丸', `${DAY}[aria-selected="true"]`)],
    focused: [ring(CHOSEN)],
    invalid: around(state),
    disabled: [...times.disabled!, number(`${DAY}[tabindex="-1"]:not([aria-disabled])`, DISABLED)],
  }[state],
}));

const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'AppointmentPicker',
  samples: [...fields, ...calendars, ...inline],
  keyboard: [
    { id: '日と時間を選ぶ', node: (log) => <AppointmentPicker {...open} label="来店の日時" onValueChange={log} />, steps: [
      { keys: ['Tab'], focus: FIELD }, { keys: ['Enter'], shown: POPUP, focus: AT },
      { keys: ['ArrowRight', 'Enter'], shown: TIME, focus: `${AT}[aria-selected="true"]`, log: '' },
      { keys: ['Tab'], focus: FREE }, { keys: ['ArrowRight'], focus: CHOSEN, log: '' },
      { keys: ['Tab'], focus: `${FOOTER} button:nth-last-child(2)` }, { keys: ['Tab'], focus: `${FOOTER} button:last-child` },
      { keys: ['Enter'], log: '2027-01-07T11:00', gone: POPUP, focus: FIELD },
      { keys: ['Space'], shown: POPUP }, { keys: ['ArrowRight', 'Enter', 'Escape'], gone: POPUP, focus: FIELD, log: '2027-01-07T11:00' },
    ] },
    { id: 'ページに置く形', node: (log) => <AppointmentPicker inline {...open} label="来店の日時" onValueChange={log} />, steps: [
      { keys: ['Tab', 'Tab', 'Tab', 'Tab'], focus: AT }, { keys: ['Enter'], shown: TIME, focus: AT, log: '' },
      { keys: ['Tab'], focus: FREE }, { keys: ['Space'], focus: CHOSEN, log: '2027-01-06T10:30' },
    ] },
    { id: '読み取り専用', node: () => <AppointmentPicker {...open} label="来店の日時" readOnly defaultValue={VISIT} />, steps: [{ keys: ['Tab'], focus: FIELD }, { keys: ['Enter'], gone: POPUP }] },
  ],
  layout: {
    opens: { at: FIELD, what: 'dialog' },
    normal: [
      ...sizes.map((size) => <AppointmentPicker {...open} key={size} size={size} label="来店の日時" description="日曜はお休みです。" defaultValue={VISIT} />),
      <AppointmentPicker {...open} key="inline" inline label="来店の日時" description="日曜はお休みです。" defaultValue={VISIT} />,
    ],
    long: [
      ...sizes.map((size) => <AppointmentPicker {...open} key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} locale="en-US" defaultValue={VISIT} />),
      <AppointmentPicker {...open} key="inline" inline label={LONG_LABEL} required description={LONG_HELP} locale="en-US" defaultValue={VISIT} />,
    ],
  },
};
export default entry;
