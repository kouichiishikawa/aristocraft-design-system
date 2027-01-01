import { DateTimePicker } from '../../src/index';
import { DISABLED, icon, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const INPUT = '[class*="_date_"] input', DATE = ':has(> input:not([type="hidden"], [role]):not([tabindex="-1"]))', BUTTON = `${DATE} button`, TIME = '[role="combobox"]';
const POPUP = '[data-open][role="dialog"]', LIST = '[role="listbox"]', AT = '[role="gridcell"][tabindex="0"]';
const TODAY = '2027-01-06', POST = '2027-01-15T13:00';
const ofTime = (targets: Target[]) => targets.map((target) => ({ ...target, id: `時刻の${target.id}` }));

// The open calendar is that of DatePicker, the open list that of Select: both are measured there.
const samples = (['default', 'filled', 'hovered', 'focused', 'open', 'invalid', 'disabled', 'readOnly'] as const).map((state): Sample => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state);
  const off = state === 'disabled' ? DISABLED : {};
  return {
    look: '欄', state,
    act: state === 'hovered' ? { do: 'hover', at: INPUT } : state === 'focused' ? { do: 'focus', at: INPUT } : state === 'open' ? { do: 'keys', at: BUTTON, keys: ['Enter'] } : undefined,
    node: <DateTimePicker label="公開する日時" required description="日本時間で公開します。" defaultValue={full ? POST : ''} today={TODAY}
      error={state === 'invalid' ? '今より後の日時にしてください。' : undefined} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
    targets: [
      ...around(state),
      full ? text('入力した日付', INPUT, off) : text('入力例', INPUT, { fg: { at: INPUT, prop: 'color', pseudo: '::placeholder' } }),
      text(full ? '選んだ時刻' : '選ぶ前の文字', `${TIME} [class*="_value_"]`, off),
      ...box(state, DATE), ...ofTime(box(['hovered', 'focused', 'open'].includes(state) ? 'default' : state, TIME)),
      ...(state === 'readOnly' ? [] : [icon('カレンダーのアイコン', `${BUTTON} svg`, off), icon('時刻の矢印', `${TIME} > span:last-child svg`, off)]),
    ],
  };
});

const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'DateTimePicker',
  samples,
  keyboard: [
    { id: '打って選ぶ', node: (log) => <DateTimePicker label="公開する日時" onValueChange={log} />, steps: [
      { keys: ['Tab'], focus: INPUT }, { type: '2027-1-5' }, { keys: ['Tab'], focus: BUTTON, log: '', has: [INPUT, 'value', '2027/01/05'] },
      { keys: ['Tab'], focus: TIME }, { keys: ['Enter'], shown: LIST, focus: '[role="option"]' },
      { keys: ['ArrowDown', 'Enter'], log: '2027-01-05T00:30', gone: LIST, focus: TIME },
    ] },
    { id: 'カレンダーで選ぶ', node: (log) => <DateTimePicker label="公開する日時" defaultValue="2027-01-12T13:00" onValueChange={log} />, steps: [
      { keys: ['Tab', 'Tab'], focus: BUTTON }, { keys: ['Enter'], shown: POPUP, focus: AT },
      { keys: ['ArrowRight', 'Enter'], log: '2027-01-13T13:00', gone: POPUP, focus: BUTTON },
      { keys: ['Space'], shown: POPUP }, { keys: ['Escape'], gone: POPUP, focus: BUTTON, log: '2027-01-13T13:00' }, { keys: ['Tab'], focus: TIME },
    ] },
    { id: '読み取り専用', node: () => <DateTimePicker label="公開する日時" readOnly defaultValue={POST} />, steps: [{ keys: ['Tab'], focus: INPUT }, { keys: ['Tab'], focus: TIME }, { keys: ['Enter'], gone: LIST }] },
  ],
  layout: {
    opens: { at: BUTTON, what: 'dialog' },
    normal: sizes.map((size) => <DateTimePicker key={size} size={size} label="公開する日時" description="日本時間で公開します。" defaultValue={POST} today={TODAY} />),
    long: sizes.map((size) => <DateTimePicker key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} locale="en-US" defaultValue={POST} today={TODAY} />),
  },
};
export default entry;
