import { DatePicker } from '../../src/index';
import { DISABLED, ground, icon, ring, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const INPUT = 'input:not([type="hidden"])', FIELD = `:has(> ${INPUT})`, BUTTON = `${FIELD} button`;
const POPUP = '[data-open][role="dialog"]';
const TODAY = '2027-01-06', CLOSED = '2027-01-13';
const isClosed = (day: string) => day === CLOSED;

const fields = (['default', 'filled', 'hovered', 'focused', 'open', 'invalid', 'disabled', 'readOnly'] as const).map((state): Sample => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state);
  const off = state === 'disabled' ? DISABLED : {};
  return {
    look: '欄', state,
    act: state === 'hovered' ? { do: 'hover', at: INPUT } : state === 'focused' ? { do: 'focus', at: INPUT } : state === 'open' ? { do: 'keys', at: BUTTON, keys: ['Enter'] } : undefined,
    node: <DatePicker label="公開日" required description="月曜は選べません。" defaultValue={full ? '2027-01-15' : ''} today={TODAY}
      error={state === 'invalid' ? '公開日を入力してください。' : undefined} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
    targets: [
      ...around(state),
      full ? text('入力した日付', INPUT, off) : text('入力例', INPUT, { fg: { at: INPUT, prop: 'color', pseudo: '::placeholder' } }),
      ...box(state, FIELD),
      ...(state === 'readOnly' ? [] : [icon('カレンダーのアイコン', `${BUTTON} svg`, off)]),
    ],
  };
});

const number = (at: string, more?: Partial<Target>) => text('数字', `${at} [class*="_number_"]`, more);
const mark = (at: string, more?: Partial<Target>) => text('印', `${at} [class*="_mark_"]`, more);
const dot = (at: string, more: Partial<Target> = {}): Target => ({ ...icon('今日の点', at, { ...more }), fg: { at, prop: 'backgroundColor', pseudo: '::after' } });

/** One day of the open calendar. `keys` go there from the chosen one, or from today. */
const day = (state: string, value: string, targets: Target[], keys: string[] = []): Sample => ({
  look: 'カレンダーの日', state, own: 'dialog', act: { do: 'keys', at: BUTTON, keys: ['Enter', ...keys] }, targets,
  node: <DatePicker label="公開日" defaultValue={value} today={TODAY} isDateUnavailable={isClosed} renderDay={() => '○'} />,
});
const CHOSEN = '[role="gridcell"][aria-selected="true"]', NOW = '[aria-current="date"]', OFF = '[aria-disabled="true"][role="gridcell"]', AT = '[role="gridcell"][tabindex="0"]';
const PLAIN = '[role="gridcell"][tabindex="-1"]:not([aria-disabled], [aria-selected="true"])';
const days: Sample[] = [
  day('default', '2027-01-15', [number(PLAIN), mark(PLAIN), dot(NOW), text('曜日', '[role="columnheader"]')]),
  day('focused', '2027-01-15', [ring(AT)]),
  day('selected', '2027-01-15', [number(CHOSEN), mark(CHOSEN), ground('選んだ日の丸', CHOSEN)]),
  day('selected（今日）', TODAY, [number(CHOSEN), dot(CHOSEN)]),
  day('disabled', '2027-01-15', [number(OFF, DISABLED), mark(OFF, DISABLED)]),
];
const HEADING = '[class*="_heading_"]';
const months = (['default', 'selected', 'focused', 'disabled'] as const).map((state): Sample => ({
  look: '月の一覧', state, own: 'dialog',
  act: { do: 'keys', at: BUTTON, keys: ['Enter', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Enter', ...(state === 'focused' ? ['Tab', 'Tab', 'Tab'] : [])] },
  node: <DatePicker label="公開日" defaultValue="2027-02-15" min="2027-02-01" today={TODAY} />,
  targets: {
    default: [text('見出し', HEADING), icon('見出しの矢印', `${HEADING} svg`), icon('次の年の矢印', '[class*="_step_"]:last-child svg'), number(PLAIN)],
    selected: [number(CHOSEN), ground('選んだ月の面', CHOSEN)],
    focused: [ring(AT)],
    disabled: [number(OFF, DISABLED)],
  }[state],
}));

const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'DatePicker',
  samples: [...fields, ...days, ...months],
  keyboard: [
    { id: '打つ', node: (log) => <DatePicker label="公開日" onValueChange={log} />, steps: [
      { keys: ['Tab'], focus: INPUT }, { type: '2027-1-5' }, { keys: ['Tab'], focus: BUTTON, log: '2027-01-05', has: [INPUT, 'value', '2027/01/05'] },
    ] },
    { id: 'カレンダーで選ぶ', node: (log) => <DatePicker label="公開日" defaultValue="2027-01-12" isDateUnavailable={isClosed} onValueChange={log} />, steps: [
      { keys: ['Tab', 'Tab'], focus: BUTTON }, { keys: ['Enter'], shown: POPUP, focus: AT },
      { keys: ['ArrowRight', 'Enter'], log: '', shown: POPUP, focus: OFF },
      { keys: ['ArrowRight', 'Enter'], log: '2027-01-14', gone: POPUP, focus: BUTTON },
      { keys: ['Space'], shown: POPUP }, { keys: ['Escape'], gone: POPUP, focus: BUTTON, log: '2027-01-14' },
    ] },
    { id: '読み取り専用', node: () => <DatePicker label="公開日" readOnly defaultValue="2027-01-12" />, steps: [{ keys: ['Tab'], focus: INPUT }] },
  ],
  layout: {
    opens: { at: BUTTON, what: 'dialog' },
    normal: sizes.map((size) => <DatePicker key={size} size={size} label="公開日" description="月曜は選べません。" defaultValue="2027-01-15" today={TODAY} />),
    long: sizes.map((size) => <DatePicker key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} defaultValue="2027-01-15" today={TODAY} renderDay={() => '残3'} />),
  },
};
export default entry;
