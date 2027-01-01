import { DateField } from '../../src/index';
import { DISABLED, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const at = (part: string) => `[data-part="${part}"] input`, YEAR = at('year'), BOX = '[data-part="year"] :has(> input)';
const BIRTHDAY = '1990-04-12';

// The three boxes look the same, so the first one is measured. In American English that is not the year: the box is the same.
const samples = (['default', 'filled', 'hovered', 'focused', 'invalid', 'disabled', 'readOnly'] as const).flatMap((state): Sample[] => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state), off = state === 'disabled' ? DISABLED : {};
  const props = {
    required: true, defaultValue: full ? BIRTHDAY : '', error: state === 'invalid' ? '生年月日を入力してください。' : undefined, disabled: state === 'disabled', readOnly: state === 'readOnly',
  };
  const act: Sample['act'] = state === 'hovered' ? { do: 'hover', at: YEAR } : state === 'focused' ? { do: 'focus', at: YEAR } : undefined;
  const common: Target[] = [...around(state), ...(full ? [text('入力した数字', YEAR, off)] : []), ...box(state, BOX)];
  return [
    { look: '名前が中', state, act, node: <DateField label="生年月日" description="例: 1990年4月12日" {...props} />, targets: [...common, text('欄の中の名前', '[data-part="year"] [class*="_after_"]', off)] },
    { look: '名前が上', state, act, node: <DateField label="Date of birth" locale="en-US" description="Example: April 12, 1990" {...props} />, targets: [...common, text('欄の上の名前', '[data-part="year"] [class*="_name_"]')] },
  ];
});

const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'DateField',
  samples,
  keyboard: [
    { id: '打つ', node: (log) => <DateField label="生年月日" onValueChange={log} />, steps: [
      { keys: ['Tab'], focus: YEAR }, { type: '1990' }, { keys: ['Tab'], focus: at('month') }, { type: '4' }, { keys: ['Tab'], focus: at('day'), log: '' },
      // 「1」の時点で4月1日になる。値は打つたびに変わる
      { type: '12' }, { keys: ['Enter'], focus: at('day'), log: `1990-04-01,${BIRTHDAY}` }, { keys: ['Shift+Tab'], focus: at('month') }, { keys: ['Tab'], focus: at('day') },
    ] },
    { id: '読み取り専用', node: () => <DateField label="生年月日" readOnly defaultValue={BIRTHDAY} />, steps: [{ keys: ['Tab'], focus: YEAR }, { keys: ['Tab'], focus: at('month') }, { keys: ['Tab'], focus: at('day') }] },
  ],
  layout: {
    normal: sizes.map((size) => <DateField key={size} size={size} label="生年月日" description="例: 1990年4月12日" defaultValue={BIRTHDAY} />),
    long: sizes.map((size) => <DateField key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} locale="en-US" defaultValue={BIRTHDAY} />),
  },
};
export default entry;
